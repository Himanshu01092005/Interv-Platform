import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

// ===== Configuration options =====
const ROLES = [
    { id: 'frontend', label: 'Frontend Dev', icon: '🖥️', desc: 'React, CSS, JS, DOM, Web APIs' },
    { id: 'backend', label: 'Backend Dev', icon: '⚙️', desc: 'Node, APIs, DBs, Auth, Caching' },
    { id: 'fullstack', label: 'Full Stack', icon: '🔄', desc: 'End-to-end web development' },
    { id: 'dsa', label: 'DSA / Algorithms', icon: '🧩', desc: 'Arrays, Trees, DP, Graphs' },
    { id: 'system_design', label: 'System Design', icon: '🏗️', desc: 'Scalability, HLD, LLD' },
    { id: 'data_science', label: 'Data Science', icon: '📊', desc: 'ML, Python, Stats, Models' },
    { id: 'devops', label: 'DevOps / Cloud', icon: '☁️', desc: 'Docker, CI/CD, AWS, GCP' },
    { id: 'hr', label: 'HR / Behavioral', icon: '🤝', desc: 'Soft skills, culture fit, STAR' },
];

const LEVELS = [
    { id: 'intern', label: 'Intern', icon: '🌱', desc: '0 years exp · college projects' },
    { id: 'junior', label: 'Junior', icon: '🚀', desc: '0–2 years · first job ready' },
    { id: 'mid', label: 'Mid-Level', icon: '⭐', desc: '2–4 years · independent contributor' },
    { id: 'senior', label: 'Senior', icon: '🏆', desc: '4+ years · leads & mentors' },
];

const DIFFICULTIES = [
    { id: 'easy', label: 'Easy', color: 'border-green-500 bg-green-500/10 text-green-400', desc: 'Basic concepts, common patterns' },
    { id: 'medium', label: 'Medium', color: 'border-yellow-500 bg-yellow-500/10 text-yellow-400', desc: 'Real interview standard' },
    { id: 'hard', label: 'Hard', color: 'border-red-500 bg-red-500/10 text-red-400', desc: 'FAANG-level, edge cases' },
];

const DURATIONS = [
    { id: '5', label: '5 min', desc: 'Quick practice' },
    { id: '15', label: '15 min', desc: 'Standard' },
    { id: '30', label: '30 min', desc: 'Full round' },
];

const QuickInterview = () => {
    const navigate = useNavigate();
    const { user } = useAuth();

    const [role, setRole] = useState('');
    const [level, setLevel] = useState('');
    const [difficulty, setDifficulty] = useState('medium');
    const [duration, setDuration] = useState('15');
    const [useResume, setUseResume] = useState(true);
    const [aiEnabled, setAiEnabled] = useState(true);

    useEffect(() => {
        const checkAIStatus = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/settings/public`);
                if (res.data.ai_enabled === false) {
                    navigate('/coming-soon');
                }
                setAiEnabled(res.data.ai_enabled !== false);
            } catch (err) {
                console.error('Failed to check AI status:', err);
            }
        };
        checkAIStatus();
    }, [navigate]);

    const hasCredits = user?.credits > 0;
    const canStart = role && level && difficulty && hasCredits;

    const handleStart = () => {
        // Encode the config as URL search params so InterviewRoom can read it
        const params = new URLSearchParams({
            role,
            level,
            difficulty,
            duration,
            useResume: useResume.toString(),
        });
        navigate(`/interview/quick?${params.toString()}`);
    };

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-white px-4 py-10">
            <div className="max-w-[1200px] mx-auto">

                {/* Header */}
                <div className="mb-10">
                    <Link to="/" className="text-sm text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)] transition-colors">
                        ← Back to Home
                    </Link>
                    <h1 className="text-3xl font-bold mt-4">🎯 Quick Interview</h1>
                    <p className="text-[var(--theme-text-secondary)] mt-1">Configure your interview and jump straight in</p>
                </div>

                {/* ===== Step 1: Role ===== */}
                <section className="mb-10">
                    <h2 className="text-sm font-semibold text-[var(--theme-text-secondary)] uppercase tracking-wider mb-4">
                        1. Choose your role
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {ROLES.map((r) => (
                            <button
                                key={r.id}
                                onClick={() => setRole(r.id)}
                                className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all cursor-pointer ${role === r.id
                                    ? 'border-blue-500 bg-blue-500/10'
                                    : 'border-[var(--theme-border-strong)] bg-[var(--theme-surface-2)]/50 hover:border-gray-500'
                                    }`}
                            >
                                <span className="text-2xl mb-2">{r.icon}</span>
                                <span className="font-semibold text-sm">{r.label}</span>
                                <span className="text-xs text-[var(--theme-text-muted)] mt-0.5">{r.desc}</span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* ===== Step 2: Experience Level ===== */}
                <section className="mb-10">
                    <h2 className="text-sm font-semibold text-[var(--theme-text-secondary)] uppercase tracking-wider mb-4">
                        2. Your experience level
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {LEVELS.map((l) => (
                            <button
                                key={l.id}
                                onClick={() => setLevel(l.id)}
                                className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all cursor-pointer ${level === l.id
                                    ? 'border-purple-500 bg-purple-500/10'
                                    : 'border-[var(--theme-border-strong)] bg-[var(--theme-surface-2)]/50 hover:border-gray-500'
                                    }`}
                            >
                                <span className="text-2xl mb-2">{l.icon}</span>
                                <span className="font-semibold text-sm">{l.label}</span>
                                <span className="text-xs text-[var(--theme-text-muted)] mt-0.5">{l.desc}</span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* ===== Step 3: Difficulty ===== */}
                <section className="mb-10">
                    <h2 className="text-sm font-semibold text-[var(--theme-text-secondary)] uppercase tracking-wider mb-4">
                        3. Difficulty
                    </h2>
                    <div className="flex gap-3">
                        {DIFFICULTIES.map((d) => (
                            <button
                                key={d.id}
                                onClick={() => setDifficulty(d.id)}
                                className={`flex-1 p-4 rounded-xl border text-left transition-all cursor-pointer ${difficulty === d.id ? d.color : 'border-[var(--theme-border-strong)] bg-[var(--theme-surface-2)]/50 hover:border-gray-500 text-[var(--theme-text-secondary)]'
                                    }`}
                            >
                                <p className="font-bold">{d.label}</p>
                                <p className="text-xs mt-0.5 opacity-70">{d.desc}</p>
                            </button>
                        ))}
                    </div>
                </section>

                {/* ===== Step 4: Duration ===== */}
                <section className="mb-10">
                    <h2 className="text-sm font-semibold text-[var(--theme-text-secondary)] uppercase tracking-wider mb-4">
                        4. Duration
                    </h2>
                    <div className="flex gap-3">
                        {DURATIONS.map((d) => (
                            <button
                                key={d.id}
                                onClick={() => setDuration(d.id)}
                                className={`px-6 py-3 rounded-xl border font-semibold text-sm transition-all cursor-pointer ${duration === d.id
                                    ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                                    : 'border-[var(--theme-border-strong)] bg-[var(--theme-surface-2)]/50 hover:border-gray-500 text-[var(--theme-text-secondary)]'
                                    }`}
                            >
                                ⏱️ {d.label}
                                <span className="block text-xs font-normal mt-0.5 opacity-70">{d.desc}</span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* ===== Step 5: Resume toggle ===== */}
                <section className="mb-10">
                    <label className="flex items-center gap-3 cursor-pointer p-4 rounded-xl border border-[var(--theme-border-strong)] bg-[var(--theme-surface-2)]/50 hover:border-gray-500 transition-all w-fit">
                        <input
                            type="checkbox"
                            checked={useResume}
                            onChange={(e) => setUseResume(e.target.checked)}
                            className="w-4 h-4 accent-blue-500"
                        />
                        <div>
                            <p className="font-medium text-sm">Use my resume for personalized questions</p>
                            <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">AI will ask about YOUR actual projects & skills</p>
                        </div>
                    </label>
                </section>

                {/* ===== Start Button ===== */}
                <div className="flex flex-col items-start gap-4">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={handleStart}
                            disabled={!canStart}
                            className={`px-8 py-4 rounded-2xl font-bold text-lg transition-all cursor-pointer ${canStart
                                ? 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 scale-100 hover:scale-105'
                                : 'bg-[var(--theme-surface-2)] text-gray-600 cursor-not-allowed'
                                }`}
                        >
                            🚀 Start Interview
                        </button>
                        {(!role || !level) && (
                            <p className="text-sm text-[var(--theme-text-muted)]">Pick a role and level to continue</p>
                        )}
                    </div>

                    {!hasCredits && (
                        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm max-w-xl">
                            <strong className="font-semibold block mb-1">Out of Credits</strong>
                            You have 0 interview credits remaining. Please go back to your Dashboard to recharge your account before starting a new interview.
                            <br />
                            <Link to="/dashboard" className="inline-block mt-2 underline hover:text-red-300">
                                Go to Dashboard →
                            </Link>
                        </div>
                    )}
                </div>

                {/* Config summary */}
                {canStart && (
                    <div className="mt-6 p-4 rounded-xl bg-[var(--theme-surface-2)]/50 border border-[var(--theme-border-strong)] text-sm text-[var(--theme-text-secondary)]">
                        <span className="text-white font-medium">Your interview: </span>
                        {ROLES.find(r => r.id === role)?.label} ·{' '}
                        {LEVELS.find(l => l.id === level)?.label} ·{' '}
                        {difficulty.charAt(0).toUpperCase() + difficulty.slice(1)} ·{' '}
                        {duration} min
                        {useResume && ' · 📄 Resume-personalized'}
                    </div>
                )}
            </div>
        </div>
    );
};

export default QuickInterview;
