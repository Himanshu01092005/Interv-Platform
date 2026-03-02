import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const SCORE_KEYS = [
    { key: 'overall', label: 'Overall', color: 'bg-blue-500' },
    { key: 'communication', label: 'Communication', color: 'bg-green-500' },
    { key: 'technical_knowledge', label: 'Technical', color: 'bg-purple-500' },
    { key: 'problem_solving', label: 'Problem Solving', color: 'bg-orange-500' },
    { key: 'confidence', label: 'Confidence', color: 'bg-pink-500' },
];

const verdictStyle = {
    'Strong Hire': 'bg-green-500/20 text-green-400 border-green-500/30',
    'Hire': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    'No Hire': 'bg-red-500/20 text-red-400 border-red-500/30',
    'Maybe': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
};

const InterviewHistory = () => {
    const { token } = useAuth();
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState(null);

    useEffect(() => {
        const fetch = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/results/my`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                setResults(res.data);
            } catch (err) {
                console.error('Failed to load history:', err);
            }
            setLoading(false);
        };
        fetch();
    }, [token]);

    // Overall score trend — last 10 interviews
    const trendData = [...results].reverse().slice(-10);
    const maxScore = 10;

    const formatDate = (iso) => new Date(iso).toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric',
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--theme-bg)] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                    <p className="text-[var(--theme-text-secondary)] text-sm">Loading your history...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-white px-4 py-10">
            <div className="max-w-[1200px] mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <Link to="/dashboard" className="text-sm text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)] transition-colors">
                        ← Back to Dashboard
                    </Link>
                    <h1 className="text-3xl font-bold mt-3">📈 Interview History</h1>
                    <p className="text-[var(--theme-text-secondary)] mt-1">{results.length} interview{results.length !== 1 ? 's' : ''} completed</p>
                </div>

                {results.length === 0 ? (
                    <div className="text-center py-24 border border-dashed border-[var(--theme-border-strong)] rounded-2xl">
                        <p className="text-5xl mb-4">🎤</p>
                        <p className="text-[var(--theme-text-secondary)] font-medium">No interviews yet</p>
                        <p className="text-gray-600 text-sm mt-1">Complete an interview to see your history here</p>
                        <Link
                            to="/quick-interview"
                            className="mt-6 inline-block px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-xl text-sm font-semibold transition-colors"
                        >
                            🎯 Start a Quick Interview
                        </Link>
                    </div>
                ) : (
                    <>
                        {/* ===== Score Trend Chart ===== */}
                        {trendData.length >= 2 && (
                            <div className="bg-[var(--theme-surface-2)]/50 border border-[var(--theme-border-strong)] rounded-2xl p-6 mb-8">
                                <h2 className="text-sm font-semibold text-[var(--theme-text-secondary)] mb-4">📊 Overall Score Trend (last {trendData.length})</h2>
                                <div className="flex items-end gap-2 h-24">
                                    {trendData.map((r, i) => {
                                        const score = r.scores?.overall ?? 0;
                                        const heightPct = (score / maxScore) * 100;
                                        const isLast = i === trendData.length - 1;
                                        return (
                                            <div key={r._id} className="flex-1 flex flex-col items-center gap-1">
                                                <span className="text-xs text-[var(--theme-text-muted)]">{score}</span>
                                                <div
                                                    className={`w-full rounded-t-md transition-all ${isLast ? 'bg-blue-500' : 'bg-gray-600'}`}
                                                    style={{ height: `${Math.max(heightPct, 6)}%` }}
                                                />
                                                <span className="text-xs text-gray-600 truncate w-full text-center">
                                                    {new Date(r.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                                {/* Trend direction */}
                                {trendData.length >= 2 && (() => {
                                    const first = trendData[0].scores?.overall ?? 0;
                                    const last = trendData[trendData.length - 1].scores?.overall ?? 0;
                                    const diff = last - first;
                                    return (
                                        <p className={`text-sm mt-3 font-medium ${diff >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                                            {diff >= 0 ? '📈' : '📉'} {diff >= 0 ? '+' : ''}{diff.toFixed(1)} points from your first interview
                                        </p>
                                    );
                                })()}
                            </div>
                        )}

                        {/* ===== Interview List ===== */}
                        <div className="space-y-4">
                            {results.map((result) => {
                                const isOpen = expanded === result._id;
                                const verdict = result.verdict || 'Maybe';
                                return (
                                    <div
                                        key={result._id}
                                        className="bg-[var(--theme-surface-2)]/40 border border-[var(--theme-border-strong)] rounded-2xl overflow-hidden"
                                    >
                                        {/* Card header — always visible */}
                                        <button
                                            onClick={() => setExpanded(isOpen ? null : result._id)}
                                            className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 py-4 text-left cursor-pointer hover:bg-gray-700/30 transition-colors"
                                        >
                                            <div>
                                                <p className="font-semibold capitalize">{result.label || 'Practice Interview'}</p>
                                                <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">{formatDate(result.created_at)}</p>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                {/* Overall score pill */}
                                                <span className="text-2xl font-bold text-blue-400">
                                                    {result.scores?.overall ?? '?'}<span className="text-sm text-[var(--theme-text-muted)]">/10</span>
                                                </span>
                                                {/* Verdict badge */}
                                                <span className={`text-xs font-semibold px-3 py-1 rounded-full border ${verdictStyle[verdict] || verdictStyle['Maybe']}`}>
                                                    {verdict}
                                                </span>
                                                <span className="text-[var(--theme-text-muted)] text-sm">{isOpen ? '▲' : '▼'}</span>
                                            </div>
                                        </button>

                                        {/* Expanded detail */}
                                        {isOpen && (
                                            <div className="border-t border-[var(--theme-border-strong)] px-6 py-5 space-y-5">
                                                {/* Score bars */}
                                                <div className="space-y-2">
                                                    {SCORE_KEYS.map(({ key, label, color }) => (
                                                        <div key={key}>
                                                            <div className="flex justify-between text-xs text-[var(--theme-text-secondary)] mb-1">
                                                                <span>{label}</span>
                                                                <span className="font-mono">{result.scores?.[key] ?? 0}/10</span>
                                                            </div>
                                                            <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                                                                <div
                                                                    className={`h-full rounded-full ${color} transition-all duration-700`}
                                                                    style={{ width: `${(result.scores?.[key] ?? 0) * 10}%` }}
                                                                />
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Summary */}
                                                {result.summary && (
                                                    <div className="bg-gray-700/40 rounded-xl p-4 text-sm text-[var(--theme-text-secondary)] leading-relaxed">
                                                        {result.summary}
                                                    </div>
                                                )}

                                                {/* Strengths & Weaknesses */}
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <p className="text-xs font-semibold text-green-400 mb-2">✅ Strengths</p>
                                                        <ul className="space-y-1">
                                                            {result.strengths?.map((s, i) => (
                                                                <li key={i} className="text-xs text-[var(--theme-text-secondary)] bg-green-500/10 border border-green-500/20 rounded-lg px-3 py-1.5">{s}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-semibold text-red-400 mb-2">⚠️ Improve</p>
                                                        <ul className="space-y-1">
                                                            {result.weaknesses?.map((w, i) => (
                                                                <li key={i} className="text-xs text-[var(--theme-text-secondary)] bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-1.5">{w}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default InterviewHistory;
