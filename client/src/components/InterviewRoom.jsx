import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useSearchParams, useNavigate } from 'react-router-dom';

const AI_ENGINE_URL = `${import.meta.env.VITE_AI_URL}`;

const InterviewRoom = ({ round }) => {
    const { token, user, refreshUser } = useAuth();
    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };
    const navigate = useNavigate();

    // Check if AI is enabled globally
    useEffect(() => {
        const checkAIStatus = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/settings/public`);
                if (res.data.ai_enabled === false) {
                    navigate('/coming-soon');
                }
            } catch (err) {
                console.error('Failed to check AI status:', err);
            }
        };
        checkAIStatus();
    }, [navigate]);

    // Read quick interview config from URL params (set by QuickInterview setup page)
    const [searchParams] = useSearchParams();
    const quickConfig = {
        role: searchParams.get('role'),
        level: searchParams.get('level'),
        difficulty: searchParams.get('difficulty'),
        duration: searchParams.get('duration'),
        useResume: searchParams.get('useResume') !== 'false',
    };
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isThinking, setIsThinking] = useState(false);
    const [isEvaluating, setIsEvaluating] = useState(false);
    const [interviewEnded, setInterviewEnded] = useState(false);
    const [evaluation, setEvaluation] = useState(null);
    const [userMessage, setUserMessage] = useState('');
    const [transcript, setTranscript] = useState('');
    const [chatHistory, setChatHistory] = useState([
        { role: 'ai', text: 'Hello! I\'m your AI interviewer. Click the microphone and introduce yourself.' },
    ]);
    const [sessionId] = useState(() => `session-${Date.now()}`);

    // Accumulated final transcript across multiple recognition results
    const accumulatedRef = useRef('');
    // Whether to restart recognition after onend (for auto-restart)
    const shouldRestartRef = useRef(false);
    // Silence timer — fires 2s after last speech to auto-submit
    const silenceTimerRef = useRef(null);

    const recognitionRef = useRef(null);
    const audioRef = useRef(null);
    const chatEndRef = useRef(null);

    // ===== Auto-scroll chat to bottom =====
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [chatHistory]);

    // ===== Helper: stop mic and submit transcript =====
    const stopAndSubmit = () => {
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        shouldRestartRef.current = false;
        recognitionRef.current?.stop();
        // onend will fire after stop() and submit accumulatedRef.current
    };

    // ===== Initialize Speech Recognition =====
    useEffect(() => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

        if (!SpeechRecognition) {
            console.error('Speech Recognition not supported in this browser.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.continuous = true;        // keep listening across pauses
        recognition.interimResults = true;     // show live words as you speak
        recognition.lang = 'en-US';
        recognition.maxAlternatives = 1;

        recognition.onresult = (event) => {
            let interimText = '';
            let finalUpdate = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const result = event.results[i];
                if (result.isFinal) {
                    finalUpdate += result[0].transcript + ' ';
                } else {
                    interimText += result[0].transcript;
                }
            }

            // Only append to accumulated if we actually got new final text
            if (finalUpdate) {
                accumulatedRef.current += finalUpdate;
            }

            // Show live transcription
            setTranscript(accumulatedRef.current + interimText);

            // ===== SILENCE TIMER =====
            // Reset the timer every time speech arrives.
            // 3.5s of silence = you're done speaking → auto-submit
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = setTimeout(() => {
                stopAndSubmit();
            }, 3500);
        };

        recognition.onend = () => {
            // shouldRestart=true means it ended unexpectedly → restart
            if (shouldRestartRef.current) {
                if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
                try { recognition.start(); } catch (e) { /* already starting */ }
            } else {
                // Ended cleanly (user stopped or silence timer fired)
                setIsListening(false);
                const finalMessage = accumulatedRef.current.trim();
                // Send immediately if there is a message
                if (finalMessage) {
                    setUserMessage(finalMessage);
                }
                accumulatedRef.current = '';
                setTranscript('');
            }
        };

        recognition.onerror = (event) => {
            if (event.error === 'no-speech') return;
            console.error('Speech recognition error:', event.error);
            // On mobile, sometimes a network error stops the mic. We don't want it to spin forever.
            shouldRestartRef.current = false;
            setIsListening(false);
            accumulatedRef.current = '';
            setTranscript('');
        };

        recognitionRef.current = recognition;
        return () => {
            if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
            recognition.abort();
        };
    }, []);

    // ===== When userMessage is set → send to AI =====
    useEffect(() => {
        if (userMessage) {
            sendToAI(userMessage);
            setTranscript('');
            setUserMessage('');
        }
    }, [userMessage]);

    // ===== Send message to FastAPI → get voice response =====
    const sendToAI = async (message) => {
        setChatHistory((prev) => [
            ...prev,
            { role: 'user', text: message },
        ]);
        setUserMessage('');
        setIsThinking(true);

        try {
            const response = await axios.post(
                `${AI_ENGINE_URL}/api/interview/chat-with-voice`,
                {
                    message: message,
                    session_id: sessionId,
                    resume_url: quickConfig.useResume ? (user?.resume_url || null) : null,
                    // Quick interview config — sent only on first message (Python caches per session)
                    role: quickConfig.role,
                    level: quickConfig.level,
                    difficulty: quickConfig.difficulty,
                    duration: quickConfig.duration,
                },
                {
                    responseType: 'blob',
                }
            );

            const aiReplyText = response.headers['x-ai-reply'] || 'I couldn\'t process that.';

            setChatHistory((prev) => [
                ...prev,
                { role: 'ai', text: aiReplyText },
            ]);

            const audioBlob = response.data;
            const audioUrl = URL.createObjectURL(audioBlob);

            const audio = new Audio(audioUrl);
            audioRef.current = audio;

            audio.onplay = () => setIsSpeaking(true);
            audio.onended = () => {
                setIsSpeaking(false);
                URL.revokeObjectURL(audioUrl);
            };

            await audio.play();

        } catch (error) {
            console.error('Error calling AI:', error);
            setChatHistory((prev) => [
                ...prev,
                { role: 'ai', text: '⚠️ Could not reach the AI engine. Is the FastAPI server running on port 8000?' },
            ]);
        }

        setIsThinking(false);
    };

    // ===== End Interview & Get Evaluation =====
    const endInterview = async () => {
        if (chatHistory.length < 3) {
            alert('Please have at least one exchange before ending the interview.');
            return;
        }

        setIsEvaluating(true);

        try {
            // Step 1: Get evaluation from FastAPI (Gemini)
            const response = await axios.post(
                `${AI_ENGINE_URL}/api/interview/evaluate`,
                {
                    history: chatHistory,
                    session_id: sessionId,
                }
            );

            if (response.data.status === 'success') {
                const evalData = response.data.evaluation;
                setEvaluation(evalData);
                setInterviewEnded(true);

                // Step 2: Save to MongoDB via Express (with auth token)
                try {
                    // Build a human-readable label for the history page
                    const label = quickConfig.role
                        ? `${quickConfig.role} • ${quickConfig.level} • ${quickConfig.difficulty}`
                        : round?.name || 'Practice Interview';

                    await axios.post(`${import.meta.env.VITE_API_URL}/results/save`, {
                        round_id: round?._id || null,
                        session_id: sessionId,
                        evaluation: evalData,
                        chat_history: chatHistory,
                        label,
                    }, authHeaders);
                    console.log('Results saved to database.');
                } catch (saveError) {
                    console.error('Could not save results to DB:', saveError);
                }

                // Step 3: Deduct 1 credit from the user's account
                try {
                    await axios.post(`${import.meta.env.VITE_API_URL}/users/use-credit`, {}, authHeaders);
                    await refreshUser();  // sync credits in AuthContext
                    console.log('Credit deducted.');
                } catch (creditError) {
                    console.error('Could not deduct credit:', creditError);
                }
            } else {
                alert(response.data.message || 'Evaluation failed. Please try again.');
            }
        } catch (error) {
            console.error('Evaluation error:', error);
            alert('Could not reach the AI engine for evaluation.');
        }

        setIsEvaluating(false);
    };

    // ===== Mic Toggle =====
    const toggleMic = () => {
        if (!recognitionRef.current) return;
        if (isThinking || isSpeaking || interviewEnded) return;

        if (isListening) {
            // User clicked STOP manually — cancel the silence timer and submit
            stopAndSubmit();
        } else {
            // User clicked START: reset accumulator, set shouldRestart=true (auto-restart on drops)
            accumulatedRef.current = '';
            setTranscript('');
            shouldRestartRef.current = true;
            try {
                recognitionRef.current.start();
                setIsListening(true);
            } catch (e) {
                console.error('Could not start recognition:', e);
            }
        }
    };

    // ===== Status text =====
    const getStatusText = () => {
        if (isEvaluating) return '📊 Evaluating your performance...';
        if (interviewEnded) return '✅ Interview complete — see your results below';
        if (isThinking) return '🧠 AI is thinking...';
        if (isSpeaking) return '🔊 AI is speaking...';
        if (isListening) return '🎙️ Listening... (speak, then pause to auto-send)';
        return 'Click the mic to speak';
    };

    // ===== Score color helper =====
    const getScoreColor = (score) => {
        if (score >= 8) return 'bg-green-500';
        if (score >= 6) return 'bg-blue-500';
        if (score >= 4) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    const getVerdictColor = (verdict) => {
        if (verdict?.includes('Strong Hire')) return 'text-green-400';
        if (verdict?.includes('Hire')) return 'text-blue-400';
        if (verdict?.includes('Leaning Hire')) return 'text-blue-300';
        if (verdict?.includes('Leaning No')) return 'text-yellow-400';
        return 'text-red-400';
    };

    // ===== RESULTS SCREEN =====
    if (interviewEnded && evaluation) {
        return (
            <div className="flex flex-col h-[calc(100vh-160px)] bg-[var(--theme-surface)] rounded-2xl overflow-hidden shadow-2xl">

                {/* Top Bar */}
                <div className="flex items-center justify-between px-6 py-3 bg-[var(--theme-surface-2)] border-b border-[var(--theme-border-strong)]">
                    <div className="flex items-center gap-3">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        <span className="text-sm text-[var(--theme-text-secondary)] font-mono">Interview Complete — Results</span>
                    </div>
                    <span className="text-xs text-[var(--theme-text-muted)]">Powered by Gemini + Edge TTS</span>
                </div>

                {/* Results Body */}
                <div className="flex-1 overflow-y-auto px-6 py-8">

                    {/* Overall Score */}
                    <div className="text-center mb-8">
                        <div className={`inline-flex items-center justify-center w-28 h-28 rounded-full border-4 ${evaluation.scores.overall >= 7 ? 'border-green-500' : evaluation.scores.overall >= 5 ? 'border-yellow-500' : 'border-red-500'
                            }`}>
                            <span className="text-4xl font-bold text-white">{evaluation.scores.overall}</span>
                            <span className="text-lg text-[var(--theme-text-secondary)]">/10</span>
                        </div>
                        <p className={`text-2xl font-bold mt-4 ${getVerdictColor(evaluation.verdict)}`}>
                            {evaluation.verdict}
                        </p>
                        <p className="text-sm text-[var(--theme-text-secondary)] mt-2 max-w-lg mx-auto">{evaluation.summary}</p>
                    </div>

                    {/* Category Scores */}
                    <div className="max-w-md mx-auto space-y-4 mb-8">
                        {[
                            { key: 'communication', label: '💬 Communication' },
                            { key: 'technical_knowledge', label: '💻 Technical Knowledge' },
                            { key: 'problem_solving', label: '🧩 Problem Solving' },
                            { key: 'confidence', label: '💪 Confidence' },
                        ].map(({ key, label }) => (
                            <div key={key}>
                                <div className="flex justify-between text-sm text-[var(--theme-text-secondary)] mb-1">
                                    <span>{label}</span>
                                    <span className="font-mono">{evaluation.scores[key]}/10</span>
                                </div>
                                <div className="w-full h-2.5 bg-gray-700 rounded-full overflow-hidden">
                                    <div
                                        className={`h-full rounded-full transition-all duration-1000 ${getScoreColor(evaluation.scores[key])}`}
                                        style={{ width: `${evaluation.scores[key] * 10}%` }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Strengths & Weaknesses */}
                    <div className="max-w-md mx-auto grid grid-cols-2 gap-6">
                        <div>
                            <h3 className="text-sm font-semibold text-green-400 mb-3">✅ Strengths</h3>
                            <ul className="space-y-2">
                                {evaluation.strengths?.map((s, i) => (
                                    <li key={i} className="text-sm text-[var(--theme-text-secondary)] bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-2">
                                        {s}
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div>
                            <h3 className="text-sm font-semibold text-red-400 mb-3">⚠️ Areas to Improve</h3>
                            <ul className="space-y-2">
                                {evaluation.weaknesses?.map((w, i) => (
                                    <li key={i} className="text-sm text-[var(--theme-text-secondary)] bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
                                        {w}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="flex items-center justify-center py-4 bg-[var(--theme-surface-2)] border-t border-[var(--theme-border-strong)]">
                    <button
                        onClick={() => window.history.back()}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-500 transition-colors cursor-pointer"
                    >
                        ← Back to Dashboard
                    </button>
                </div>
            </div>
        );
    }

    // ===== INTERVIEW SCREEN (normal) =====
    return (
        <div className="flex flex-col h-[calc(100vh-160px)] bg-[var(--theme-surface)] rounded-2xl overflow-hidden shadow-2xl">

            {/* ===== Top Bar ===== */}
            <div className="flex items-center justify-between px-6 py-3 bg-[var(--theme-surface-2)] border-b border-[var(--theme-border-strong)]">
                <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                    <span className="text-sm text-[var(--theme-text-secondary)] font-mono">AI Interview — Live</span>
                </div>
                <span className="text-xs text-[var(--theme-text-muted)]">Powered by Gemini + Edge TTS</span>
            </div>

            {/* ===== Main Area ===== */}
            <div className="flex-1 flex flex-col items-center justify-center relative overflow-hidden">

                {/* Animated Waveform / Avatar */}
                <div className="relative flex items-center justify-center mb-8">
                    <div className={`absolute w-40 h-40 rounded-full border-2 ${isSpeaking ? 'border-green-500/30 animate-ping'
                        : isListening ? 'border-blue-500/30 animate-ping' : 'border-[var(--theme-border)]/30'
                        }`}></div>
                    <div className={`absolute w-32 h-32 rounded-full border-2 ${isSpeaking ? 'border-green-400/40 animate-pulse'
                        : isListening ? 'border-blue-400/40 animate-pulse' : 'border-[var(--theme-border)]/20'
                        }`}></div>
                    <div className={`absolute w-24 h-24 rounded-full border-2 ${isSpeaking ? 'border-green-300/50 animate-pulse'
                        : isListening ? 'border-blue-300/50 animate-pulse' : 'border-[var(--theme-border)]/10'
                        }`}></div>

                    <div className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl z-10 transition-all duration-300 ${isSpeaking ? 'bg-green-500 shadow-lg shadow-green-500/50 scale-110'
                        : isListening ? 'bg-blue-500 shadow-lg shadow-blue-500/50 scale-110'
                            : isThinking ? 'bg-yellow-500 shadow-lg shadow-yellow-500/50 animate-pulse'
                                : 'bg-gray-700'
                        }`}>
                        🤖
                    </div>
                </div>

                {/* Status Text */}
                <p className={`text-sm font-medium mb-2 transition-colors ${isSpeaking ? 'text-green-400'
                    : isListening ? 'text-blue-400'
                        : isThinking ? 'text-yellow-400'
                            : isEvaluating ? 'text-purple-400'
                                : 'text-[var(--theme-text-muted)]'
                    }`}>
                    {getStatusText()}
                </p>

                {/* Live Transcript */}
                {transcript && (
                    <div className="bg-[var(--theme-surface-2)]/80 backdrop-blur rounded-xl px-6 py-3 max-w-lg mx-4 border border-blue-500/20">
                        <p className="text-xs text-blue-400 mb-1 font-medium">🎤 Hearing you...</p>
                        <p className="text-[var(--theme-text-secondary)] text-sm text-center">{transcript}</p>
                        <p className="text-xs text-gray-600 mt-1 text-center">Pause 3.5s to send automatically</p>
                    </div>
                )}
            </div>

            {/* ===== Chat History (scrollable) ===== */}
            <div className="h-48 border-t border-[var(--theme-border-strong)] overflow-y-auto px-6 py-4 space-y-3 bg-[var(--theme-surface-2)]/50">
                {chatHistory.map((msg, i) => (
                    <div
                        key={i}
                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`max-w-[70%] px-4 py-2 rounded-2xl text-sm ${msg.role === 'user'
                            ? 'bg-blue-600 text-white rounded-br-sm'
                            : 'bg-gray-700 text-[var(--theme-text-primary)] rounded-bl-sm'
                            }`}>
                            {msg.role === 'ai' && <span className="text-xs text-[var(--theme-text-secondary)] block mb-1">🤖 AI Interviewer</span>}
                            {msg.text}
                        </div>
                    </div>
                ))}
                <div ref={chatEndRef}></div>
            </div>

            {/* ===== Bottom Controls ===== */}
            <div className="flex items-center justify-center gap-4 py-4 bg-[var(--theme-surface-2)] border-t border-[var(--theme-border-strong)]">
                <button
                    onClick={toggleMic}
                    disabled={isThinking || isSpeaking || isEvaluating}
                    className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${isListening
                        ? 'bg-red-500 hover:bg-red-600 shadow-lg shadow-red-500/40 scale-110'
                        : 'bg-gray-600 hover:bg-gray-500'
                        }`}
                >
                    {isListening ? '⏹️' : '🎤'}
                </button>

                <button
                    onClick={endInterview}
                    disabled={isThinking || isSpeaking || isListening || isEvaluating || chatHistory.length < 3}
                    className="px-5 py-2.5 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-500 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg shadow-red-600/30"
                >
                    {isEvaluating ? (
                        <>
                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                            </svg>
                            Evaluating...
                        </>
                    ) : (
                        '🏁 End Interview & Get Results'
                    )}
                </button>
            </div>
        </div>
    );
};

export default InterviewRoom;
