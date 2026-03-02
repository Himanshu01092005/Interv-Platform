import { useState, useEffect, useRef } from 'react';
import axios from 'axios';

// Stopwatch: shows elapsed time, starts/pauses on button click
const Stopwatch = () => {
    const [running, setRunning] = useState(false);
    const [elapsed, setElapsed] = useState(0);
    const intervalRef = useRef(null);

    useEffect(() => {
        if (running) {
            intervalRef.current = setInterval(() => setElapsed(e => e + 1), 1000);
        } else {
            clearInterval(intervalRef.current);
        }
        return () => clearInterval(intervalRef.current);
    }, [running]);

    const fmt = (s) => {
        const h = Math.floor(s / 3600);
        const m = Math.floor((s % 3600) / 60);
        const sec = s % 60;
        if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
        return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
    };

    return (
        <div className="flex items-center gap-2 bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2">
            <span className="font-mono font-bold text-lg text-white min-w-[56px]">{fmt(elapsed)}</span>
            <button
                onClick={() => setRunning(r => !r)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-all ${running ? 'bg-yellow-500/20 text-yellow-400' : 'bg-green-500/20 text-green-400'
                    }`}
            >
                {running ? '⏸ Pause' : '▶ Start'}
            </button>
            <button
                onClick={() => { setRunning(false); setElapsed(0); }}
                className="px-2 py-1 rounded-lg text-xs text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)] cursor-pointer"
            >
                ↺
            </button>
        </div>
    );
};

const DIFFICULTY_STYLE = {
    Easy: 'text-green-400 border-green-500/40 bg-green-500/10',
    Medium: 'text-yellow-400 border-yellow-500/40 bg-yellow-500/10',
    Hard: 'text-red-400 border-red-500/40 bg-red-500/10',
    'N/A': 'text-[var(--theme-text-secondary)] border-gray-500/40 bg-gray-500/10',
};

const PLATFORM_ICONS = {
    LeetCode: '🟠', GeeksForGeeks: '🟢', HackerRank: '🟩',
    Codeforces: '🔵', YouTube: '🔴', Article: '📄', Other: '🔗',
};

/**
 * QuestionSheet — Striver-style question list for a round.
 * Used on the Round detail page for DSA + aptitude rounds.
 * No code runner — just curated links + checkboxes + stopwatch.
 */
const QuestionSheet = ({ roundId, roundTitle, roundType }) => {
    const [questions, setQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState(null); // question _id with expanded notes

    const storageKey = `qs_done_${roundId}`;
    const [done, setDone] = useState(() => {
        try { return new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); }
        catch { return new Set(); }
    });

    useEffect(() => {
        const load = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/admin/rounds/${roundId}/public`);
                setQuestions(res.data.questions || []);
            } catch (err) {
                console.error('Failed to load questions:', err);
            }
            setLoading(false);
        };
        load();
    }, [roundId]);

    const toggleDone = (id) => {
        setDone(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            localStorage.setItem(storageKey, JSON.stringify([...next]));
            return next;
        });
    };

    const doneCount = questions.filter(q => done.has(q._id)).length;

    if (loading) return <p className="text-[var(--theme-text-muted)] text-sm py-8 text-center">Loading questions...</p>;

    if (questions.length === 0) {
        return (
            <div className="py-12 text-center border border-dashed border-[var(--theme-border-strong)] rounded-2xl">
                <p className="text-3xl mb-2">📭</p>
                <p className="text-[var(--theme-text-secondary)] text-sm">No questions added yet by admin</p>
                {/* Future Judgeo placeholder */}
                <p className="text-gray-600 text-xs mt-3">
                    🔮 Full code editor (Judge0) — coming soon
                </p>
            </div>
        );
    }

    return (
        <div>
            {/* Header row: progress + stopwatch */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                    <div className="flex items-center gap-2 text-sm text-[var(--theme-text-secondary)] mb-1">
                        <span className="font-bold text-white">{doneCount}</span>
                        <span>/ {questions.length} solved</span>
                    </div>
                    <div className="w-40 h-1.5 bg-gray-700 rounded-full">
                        <div
                            className="h-full bg-green-500 rounded-full transition-all"
                            style={{ width: `${(doneCount / questions.length) * 100}%` }}
                        />
                    </div>
                </div>
                <Stopwatch />
            </div>

            {/* Question list */}
            <div className="space-y-1">
                {questions.map((q, i) => {
                    const isDone = done.has(q._id);
                    const isExpanded = expanded === q._id;
                    const platIcon = PLATFORM_ICONS[q.platform] || '🔗';

                    return (
                        <div key={q._id} className={`rounded-xl border transition-all ${isDone ? 'border-green-500/20 bg-green-500/5' : 'border-[var(--theme-border-strong)]/60 bg-[var(--theme-surface-2)]/30'
                            }`}>
                            <div className="flex items-center gap-3 px-4 py-3">
                                {/* Row number */}
                                <span className="flex-shrink-0 text-xs text-gray-600 w-5 text-right">{i + 1}</span>

                                {/* Checkbox */}
                                <button
                                    onClick={() => toggleDone(q._id)}
                                    className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all cursor-pointer ${isDone ? 'border-green-500 bg-green-500' : 'border-[var(--theme-border)]'
                                        }`}
                                >
                                    {isDone && <span className="text-white text-xs">✓</span>}
                                </button>

                                {/* Platform icon */}
                                {q.url ? (
                                    <a href={q.url} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 text-lg" title={q.platform}>
                                        {platIcon}
                                    </a>
                                ) : (
                                    <span className="flex-shrink-0 text-gray-600 text-lg">📝</span>
                                )}

                                {/* Title */}
                                <span
                                    className={`flex-1 text-sm font-medium cursor-pointer hover:text-blue-300 transition-colors ${isDone ? 'line-through text-[var(--theme-text-muted)]' : 'text-[var(--theme-text-primary)]'
                                        }`}
                                    onClick={() => setExpanded(isExpanded ? null : q._id)}
                                >
                                    {q.title}
                                    {q.url && (
                                        <a href={q.url} target="_blank" rel="noopener noreferrer" className="ml-1 text-[var(--theme-text-muted)] hover:text-blue-400">↗</a>
                                    )}
                                </span>

                                {/* Topic */}
                                {q.topic && (
                                    <span className="hidden sm:inline text-xs text-[var(--theme-text-muted)] bg-gray-700/50 px-2 py-0.5 rounded-full">
                                        {q.topic}
                                    </span>
                                )}

                                {/* Difficulty */}
                                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${DIFFICULTY_STYLE[q.difficulty] || DIFFICULTY_STYLE['N/A']}`}>
                                    {q.difficulty}
                                </span>

                                {/* Expand notes toggle */}
                                {q.notes && (
                                    <button
                                        onClick={() => setExpanded(isExpanded ? null : q._id)}
                                        className="text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)] text-xs cursor-pointer"
                                        title="Show hint/notes"
                                    >
                                        💡
                                    </button>
                                )}
                            </div>

                            {/* Expanded notes */}
                            {isExpanded && q.notes && (
                                <div className="px-12 pb-3">
                                    <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl px-4 py-3 text-sm text-[var(--theme-text-secondary)] whitespace-pre-wrap">
                                        💡 <span className="font-medium text-yellow-400">Hint/Notes:</span> {q.notes}
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* Future Judgeo note */}
            <div className="mt-6 flex items-center gap-3 px-4 py-3 bg-blue-500/5 border border-blue-500/20 rounded-xl">
                <span className="text-2xl">⚡</span>
                <div>
                    <p className="text-sm text-blue-300 font-medium">Code Editor — Coming Soon</p>
                    <p className="text-xs text-[var(--theme-text-muted)]">In-browser coding with Judge0 (auto-graded) will be enabled in a future update.</p>
                </div>
            </div>
        </div>
    );
};

export default QuestionSheet;
