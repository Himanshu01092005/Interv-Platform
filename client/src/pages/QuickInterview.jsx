import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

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

    const [role, setRole] = useState('');
    const [level, setLevel] = useState('');
    const [difficulty, setDifficulty] = useState('medium');
    const [duration, setDuration] = useState('15');
    const [useResume, setUseResume] = useState(true);

    const canStart = role && level && difficulty;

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
        <div className="min-h-screen bg-gray-950 text-white px-4 py-10">
            <div className="max-w-3xl mx-auto">

                {/* Header */}
                <div className="mb-10">
                    <Link to="/" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
                        ← Back to Home
                    </Link>
                    <h1 className="text-3xl font-bold mt-4">🎯 Quick Interview</h1>
                    <p className="text-gray-400 mt-1">Configure your interview and jump straight in</p>
                </div>

                {/* ===== Step 1: Role ===== */}
                <section className="mb-10">
                    <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                        1. Choose your role
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {ROLES.map((r) => (
                            <button
                                key={r.id}
                                onClick={() => setRole(r.id)}
                                className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all cursor-pointer ${role === r.id
                                        ? 'border-blue-500 bg-blue-500/10'
                                        : 'border-gray-700 bg-gray-800/50 hover:border-gray-500'
                                    }`}
                            >
                                <span className="text-2xl mb-2">{r.icon}</span>
                                <span className="font-semibold text-sm">{r.label}</span>
                                <span className="text-xs text-gray-500 mt-0.5">{r.desc}</span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* ===== Step 2: Experience Level ===== */}
                <section className="mb-10">
                    <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                        2. Your experience level
                    </h2>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                        {LEVELS.map((l) => (
                            <button
                                key={l.id}
                                onClick={() => setLevel(l.id)}
                                className={`flex flex-col items-start p-4 rounded-xl border text-left transition-all cursor-pointer ${level === l.id
                                        ? 'border-purple-500 bg-purple-500/10'
                                        : 'border-gray-700 bg-gray-800/50 hover:border-gray-500'
                                    }`}
                            >
                                <span className="text-2xl mb-2">{l.icon}</span>
                                <span className="font-semibold text-sm">{l.label}</span>
                                <span className="text-xs text-gray-500 mt-0.5">{l.desc}</span>
                            </button>
                        ))}
                    </div>
                </section>

                {/* ===== Step 3: Difficulty ===== */}
                <section className="mb-10">
                    <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                        3. Difficulty
                    </h2>
                    <div className="flex gap-3">
                        {DIFFICULTIES.map((d) => (
                            <button
                                key={d.id}
                                onClick={() => setDifficulty(d.id)}
                                className={`flex-1 p-4 rounded-xl border text-left transition-all cursor-pointer ${difficulty === d.id ? d.color : 'border-gray-700 bg-gray-800/50 hover:border-gray-500 text-gray-400'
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
                    <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">
                        4. Duration
                    </h2>
                    <div className="flex gap-3">
                        {DURATIONS.map((d) => (
                            <button
                                key={d.id}
                                onClick={() => setDuration(d.id)}
                                className={`px-6 py-3 rounded-xl border font-semibold text-sm transition-all cursor-pointer ${duration === d.id
                                        ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                                        : 'border-gray-700 bg-gray-800/50 hover:border-gray-500 text-gray-400'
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
                    <label className="flex items-center gap-3 cursor-pointer p-4 rounded-xl border border-gray-700 bg-gray-800/50 hover:border-gray-500 transition-all w-fit">
                        <input
                            type="checkbox"
                            checked={useResume}
                            onChange={(e) => setUseResume(e.target.checked)}
                            className="w-4 h-4 accent-blue-500"
                        />
                        <div>
                            <p className="font-medium text-sm">Use my resume for personalized questions</p>
                            <p className="text-xs text-gray-500 mt-0.5">AI will ask about YOUR actual projects & skills</p>
                        </div>
                    </label>
                </section>

                {/* ===== Start Button ===== */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleStart}
                        disabled={!canStart}
                        className={`px-8 py-4 rounded-2xl font-bold text-lg transition-all cursor-pointer ${canStart
                                ? 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-600/30 scale-100 hover:scale-105'
                                : 'bg-gray-800 text-gray-600 cursor-not-allowed'
                            }`}
                    >
                        🚀 Start Interview
                    </button>
                    {!canStart && (
                        <p className="text-sm text-gray-500">Pick a role and level to continue</p>
                    )}
                </div>

                {/* Config summary */}
                {canStart && (
                    <div className="mt-6 p-4 rounded-xl bg-gray-800/50 border border-gray-700 text-sm text-gray-400">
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
