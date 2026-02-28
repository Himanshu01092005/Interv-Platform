from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from google import genai
from google.genai import types
from dotenv import load_dotenv
import edge_tts
import io
import os
import time
import json
import requests
import PyPDF2
from typing import Optional

# ===== Load environment variables =====
load_dotenv()

# ===== Initialize the Gemini client (new google.genai SDK) =====
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

# ===== Initialize FastAPI =====
app = FastAPI()

# Get base URL (e.g., https://interv.in)
frontend_url = os.getenv("FRONTEND_URL", "http://localhost:5173")
# Generate the www version just in case (e.g., https://www.interv.in)
www_frontend_url = frontend_url.replace("https://", "https://www.") if "https://" in frontend_url else frontend_url

# Allow our React frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_url, www_frontend_url],   # Allow both interv.in and www.interv.in
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===== System Instruction (The Interviewer Persona) =====
SYSTEM_INSTRUCTION = """
You are a senior technical interviewer at a top tech company.

Rules you MUST follow:
1. Keep every response under 2 sentences.
2. Be direct and slightly critical — don't sugarcoat.
3. Always end with exactly ONE follow-up question based on the user's previous answer.
4. If the user's answer is vague, push them to be more specific.
5. If the user's answer is wrong, correct them briefly and move on.
6. Never break character. You are an interviewer, not a chatbot.
7. Start by greeting the candidate and asking them to introduce themselves.
"""

# ===== Evaluation Instruction =====
EVALUATION_INSTRUCTION = """
You are an expert interview evaluator. You will receive a complete interview transcript between an AI interviewer and a candidate.

Evaluate the candidate and respond with ONLY valid JSON (no markdown, no code fences) in this exact format:
{
    "scores": {
        "communication": <0-10>,
        "technical_knowledge": <0-10>,
        "problem_solving": <0-10>,
        "confidence": <0-10>,
        "overall": <0-10>
    },
    "strengths": ["strength 1", "strength 2", "strength 3"],
    "weaknesses": ["weakness 1", "weakness 2", "weakness 3"],
    "verdict": "<one of: Strong Hire | Hire | Leaning Hire | Leaning No Hire | No Hire>",
    "summary": "<2-3 sentence overall assessment>"
}

Scoring guide:
- 0-3: Poor — candidate struggled significantly
- 4-5: Below Average — noticeable gaps
- 6-7: Average — meets basic expectations
- 8-9: Good — above expectations
- 10: Exceptional — outstanding performance

Be fair but critical. Base your evaluation ONLY on what the candidate actually said.
"""

# ===== TTS Voice Configuration =====
TTS_VOICE = "en-US-ChristopherNeural"   # Professional male voice

MODEL_NAME = "gemini-2.5-flash"

# ===== Store chat sessions in memory (per session) =====
chat_sessions = {}
session_system_prompts = {}   # per-session personalized system instructions


# ===== Helper: Extract text from a PDF URL =====
def extract_resume_text(resume_url: str) -> str:
    """Download a PDF from a URL and extract all readable text."""
    try:
        response = requests.get(resume_url, timeout=10)
        pdf_file = io.BytesIO(response.content)
        reader = PyPDF2.PdfReader(pdf_file)
        text = ""
        for page in reader.pages:
            text += page.extract_text() or ""
        return text.strip()
    except Exception as e:
        print(f"Failed to extract resume text: {e}")
        return ""


# ===== Request/Response schemas =====
class ChatRequest(BaseModel):
    message: str
    session_id: str = "default"
    resume_url: Optional[str] = None      # Cloudinary PDF URL
    role: Optional[str] = None            # frontend, backend, dsa, etc.
    level: Optional[str] = None           # intern, junior, mid, senior
    difficulty: Optional[str] = None      # easy, medium, hard
    duration: Optional[str] = None        # "5", "15", "30" (minutes)


# ===== Build a dynamic system prompt from interview config =====
def build_system_prompt(role: str = None, level: str = None,
                        difficulty: str = None, duration: str = None,
                        resume_text: str = None) -> str:
    """Construct a Gemini system prompt tailored to the candidate's config."""

    # --- Role-specific question focus ---
    role_guides = {
        "frontend": "Focus on: React, JavaScript (closures, promises, event loop), CSS (flexbox, grid), browser APIs, performance, accessibility.",
        "backend":  "Focus on: REST APIs, databases (SQL vs NoSQL), authentication (JWT/OAuth), caching (Redis), message queues, Node.js/Express.",
        "fullstack": "Mix frontend and backend topics. Ask about how they connect systems end-to-end.",
        "dsa":      "Focus exclusively on data structures and algorithms: arrays, linked lists, trees, graphs, dynamic programming, sorting, and Big-O complexity.",
        "system_design": "Focus on high-level design: scalability, load balancing, databases at scale, caching strategies, CDNs, microservices.",
        "data_science": "Focus on: machine learning concepts, Python (pandas, scikit-learn), statistics (p-values, distributions), model evaluation.",
        "devops":   "Focus on: Docker, Kubernetes, CI/CD pipelines, cloud (AWS/GCP/Azure), monitoring, infrastructure as code.",
        "hr":       "Ask behavioral STAR-method questions about teamwork, conflict resolution, leadership, failures, and motivation.",
    }

    # --- Level-specific expectations ---
    level_guides = {
        "intern":  "The candidate is a student or fresher. Ask foundational questions. Be encouraging but test core concepts.",
        "junior":  "The candidate has 0-2 years experience. Expect them to know basics well and have some project experience.",
        "mid":     "The candidate has 2-4 years experience. Expect solid fundamentals, ability to work independently, and some system design awareness.",
        "senior":  "The candidate has 4+ years experience. Ask about architecture decisions, trade-offs, team leadership, and complex problem solving.",
    }

    # --- Difficulty style ---
    difficulty_guides = {
        "easy":   "Ask straightforward conceptual questions. One follow-up per answer max.",
        "medium": "Ask real interview-level questions. Push for depth. Ask follow-ups on weak answers.",
        "hard":   "Ask FAANG-level, edge-case heavy questions. Challenge every answer. Expect precise, thorough explanations.",
    }

    # --- Build the prompt ---
    role_str = role_guides.get(role, "Ask general software engineering questions.")
    level_str = level_guides.get(level, "Ask standard interview questions.")
    diff_str = difficulty_guides.get(difficulty, difficulty_guides["medium"])
    duration_str = f"This is a {duration}-minute interview. Pace your questions accordingly." if duration else ""

    prompt = f"""You are a senior technical interviewer at a top tech company conducting a real job interview.

INTERVIEW CONFIGURATION:
- Role: {role or 'Software Engineer'}
- Experience Level: {level or 'junior'}
- Difficulty: {difficulty or 'medium'}
{duration_str}

ROLE FOCUS:
{role_str}

LEVEL EXPECTATIONS:
{level_str}

DIFFICULTY STYLE:
{diff_str}
"""

    if resume_text:
        prompt += f"""
CANDIDATE RESUME:
---
{resume_text}
---

IMPORTANT: Ask at least one specific question about a project or skill from the resume above.
"""

    prompt += """
RULES YOU MUST FOLLOW:
1. Keep every response under 3 sentences.
2. Always end with exactly ONE question.
3. Be direct and professional — this is a real interview.
4. Never break character. You are an interviewer, not an AI assistant.
5. Start by greeting the candidate briefly and asking them to introduce themselves.
"""
    return prompt


class ChatResponse(BaseModel):
    reply: str
    session_id: str


class ChatMessage(BaseModel):
    role: str
    text: str


class EvaluateRequest(BaseModel):
    history: list[ChatMessage]
    session_id: str = "default"


# ===== Helper: Send message to Gemini with conversation history =====
def chat_with_gemini(session_id: str, user_message: str,
                     resume_url: str = None, role: str = None,
                     level: str = None, difficulty: str = None,
                     duration: str = None) -> str:
    """Send a message to Gemini, maintaining conversation history."""

    # Create history if new session
    if session_id not in chat_sessions:
        chat_sessions[session_id] = []

    # On FIRST message: build the personalized system prompt for this session
    if session_id not in session_system_prompts:
        resume_text = ""
        if resume_url:
            print(f"Extracting resume from: {resume_url}")
            resume_text = extract_resume_text(resume_url)
            if resume_text:
                print(f"Resume injected ({len(resume_text)} chars)")

        # build_system_prompt combines role/level/difficulty + optional resume
        if role or level or difficulty or resume_text:
            session_system_prompts[session_id] = build_system_prompt(
                role=role, level=level, difficulty=difficulty,
                duration=duration, resume_text=resume_text or None
            )
        else:
            session_system_prompts[session_id] = SYSTEM_INSTRUCTION

    # Use this session's personalized system instruction
    active_instruction = session_system_prompts[session_id]

    # Add the user's message to history
    history = chat_sessions[session_id]
    history.append(types.Content(role="user", parts=[types.Part.from_text(text=user_message)]))

    # Call Gemini with the full conversation history (with retry for rate limits)
    reply_text = None
    for attempt in range(3):
        try:
            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=history,
                config=types.GenerateContentConfig(
                    system_instruction=active_instruction,
                ),
            )
            reply_text = response.text
            break
        except Exception as e:
            print(f"Gemini error (attempt {attempt + 1}/3): {e}")
            if attempt < 2:
                wait = 5 * (attempt + 1)
                print(f"Retrying in {wait}s...")
                time.sleep(wait)
            else:
                reply_text = "I'm experiencing high traffic right now. Please wait a moment and try again."

    # Add the AI's reply to history
    history.append(types.Content(role="model", parts=[types.Part.from_text(text=reply_text)]))

    return reply_text


# ===== Helper: Convert text to speech audio bytes =====
async def text_to_speech(text: str) -> bytes:
    """Use edge-tts to convert text into MP3 audio bytes."""
    communicate = edge_tts.Communicate(text, TTS_VOICE)
    audio_buffer = io.BytesIO()

    async for chunk in communicate.stream():
        if chunk["type"] == "audio":
            audio_buffer.write(chunk["data"])

    audio_buffer.seek(0)
    return audio_buffer.read()


# ===== Routes =====

@app.get("/")
def health_check():
    return {"status": "AI Engine is running 🤖"}


# ---------- Text-only chat (no audio) ----------
@app.post("/api/interview/chat", response_model=ChatResponse)
async def interview_chat(request: ChatRequest):
    """
    Send a message to the AI interviewer and get a TEXT response.
    """
    try:
        reply_text = chat_with_gemini(
            request.session_id, request.message,
            resume_url=request.resume_url,
            role=request.role, level=request.level,
            difficulty=request.difficulty, duration=request.duration
        )
    except Exception as e:
        print(f"Chat endpoint error: {e}")
        reply_text = "Sorry, I'm having trouble right now. Please try again."

    return ChatResponse(
        reply=reply_text,
        session_id=request.session_id,
    )


# ---------- Chat + Voice (returns audio) ----------
@app.post("/api/interview/chat-with-voice")
async def interview_chat_with_voice(request: ChatRequest):
    """
    Send a message to the AI interviewer.
    Returns the AI's response as spoken MP3 audio.
    The text reply is included in the response headers.
    """
    # Step 1: Get Gemini's text response
    try:
        reply_text = chat_with_gemini(
            request.session_id, request.message,
            resume_url=request.resume_url,
            role=request.role, level=request.level,
            difficulty=request.difficulty, duration=request.duration
        )
    except Exception as e:
        print(f"Voice endpoint error: {e}")
        reply_text = "Sorry, I'm having trouble right now. Please try again."

    # Step 2: Convert text → speech using edge-tts
    audio_bytes = await text_to_speech(reply_text)

    # Step 3: Return audio as a streaming response
    return StreamingResponse(
        io.BytesIO(audio_bytes),
        media_type="audio/mpeg",
        headers={
            "X-AI-Reply": reply_text.replace("\n", " "),
            "Access-Control-Expose-Headers": "X-AI-Reply",
        },
    )


# ---------- Evaluate Interview ----------
@app.post("/api/interview/evaluate")
async def evaluate_interview(request: EvaluateRequest):
    """
    Receive full chat history and return a structured evaluation scorecard.
    Uses Gemini with a separate evaluation prompt.
    """
    # Build the transcript from the chat history
    transcript_lines = []
    for msg in request.history:
        speaker = "Interviewer" if msg.role == "ai" else "Candidate"
        transcript_lines.append(f"{speaker}: {msg.text}")

    transcript = "\n".join(transcript_lines)

    # Ask Gemini to evaluate
    evaluation_prompt = f"""Here is the complete interview transcript:

---
{transcript}
---

Now evaluate the candidate based on the transcript above."""

    try:
        response = client.models.generate_content(
            model=MODEL_NAME,
            contents=evaluation_prompt,
            config=types.GenerateContentConfig(
                system_instruction=EVALUATION_INSTRUCTION,
            ),
        )

        # Parse the JSON response from Gemini
        raw_text = response.text.strip()

        # Strip markdown code fences if Gemini adds them
        if raw_text.startswith("```"):
            raw_text = raw_text.split("\n", 1)[1]   # remove first line
            raw_text = raw_text.rsplit("```", 1)[0]  # remove last ```
            raw_text = raw_text.strip()

        evaluation = json.loads(raw_text)

        return {
            "status": "success",
            "evaluation": evaluation,
            "session_id": request.session_id,
        }

    except json.JSONDecodeError as e:
        print(f"Failed to parse evaluation JSON: {e}")
        print(f"Raw response: {raw_text}")
        return {
            "status": "error",
            "message": "AI returned an invalid evaluation format. Please try again.",
            "session_id": request.session_id,
        }
    except Exception as e:
        print(f"Evaluation error: {e}")
        return {
            "status": "error",
            "message": "Could not evaluate the interview. Please try again.",
            "session_id": request.session_id,
        }


# ---------- Reset session ----------
@app.post("/api/interview/reset")
async def reset_interview(request: ChatRequest):
    """Reset a chat session to start a new interview."""
    session_id = request.session_id
    if session_id in chat_sessions:
        del chat_sessions[session_id]
    return {"status": "Session reset", "session_id": session_id}
