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

# ===== Load environment variables =====
load_dotenv()

# ===== Initialize the Gemini client (new google.genai SDK) =====
client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

# ===== Initialize FastAPI =====
app = FastAPI()

# Allow our React frontend to call this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],   # Vite dev server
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


# ===== Request/Response schemas =====
class ChatRequest(BaseModel):
    message: str
    session_id: str = "default"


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
def chat_with_gemini(session_id: str, user_message: str) -> str:
    """Send a message to Gemini, maintaining conversation history."""

    # Create history if new session
    if session_id not in chat_sessions:
        chat_sessions[session_id] = []

    history = chat_sessions[session_id]

    # Add the user's message to history
    history.append(types.Content(role="user", parts=[types.Part.from_text(text=user_message)]))

    # Call Gemini with the full conversation history (with retry for rate limits)
    reply_text = None
    for attempt in range(3):
        try:
            response = client.models.generate_content(
                model=MODEL_NAME,
                contents=history,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_INSTRUCTION,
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
        reply_text = chat_with_gemini(request.session_id, request.message)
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
        reply_text = chat_with_gemini(request.session_id, request.message)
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
