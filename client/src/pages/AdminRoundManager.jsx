import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const PLATFORMS = ['LeetCode', 'GeeksForGeeks', 'HackerRank', 'Codeforces', 'YouTube', 'Article', 'Other'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'N/A'];
const DIFF_COLORS = {
    Easy: 'text-green-400', Medium: 'text-yellow-400', Hard: 'text-red-400', 'N/A': 'text-[var(--theme-text-secondary)]',
};

const AdminRoundManager = () => {
    const { roundId } = useParams();
    const { token } = useAuth();
    const H = { headers: { Authorization: `Bearer ${token}` } };

    const [round, setRound] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('questions'); // 'questions' or 'quiz'

    // ── DSA question form ──
    const EMPTY_Q = { title: '', difficulty: 'Medium', topic: '', url: '', notes: '', platform: 'LeetCode' };
    const [qForm, setQForm] = useState(EMPTY_Q);
    const [qEditId, setQEditId] = useState(null);
    const [qSaving, setQSaving] = useState(false);

    // ── Quiz question form ──
    const EMPTY_QUIZ = { question: '', options: ['', '', '', ''], correct_answer: 0, explanation: '' };
    const [quizForm, setQuizForm] = useState(EMPTY_QUIZ);
    const [quizEditId, setQuizEditId] = useState(null);
    const [quizSaving, setQuizSaving] = useState(false);

    // ── Round resources ──
    const EMPTY_RES = { title: '', url: '', platform: 'LeetCode', difficulty: 'Medium', topic: '', section: 'General' };
    const [resources, setResources] = useState([]);
    const [resForm, setResForm] = useState(EMPTY_RES);
    const [resSaving, setResSaving] = useState(false);

    const fetchResources = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/admin/resources/round/${roundId}`, H);
            setResources(res.data);
        } catch (err) { console.error(err); }
    };

    const fetchRound = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/admin/rounds/${roundId}`, H);
            setRound(res.data);
        } catch (err) { console.error(err); }
        setLoading(false);
    };

    useEffect(() => { fetchRound(); fetchResources(); }, [roundId]);

    // ──────── DSA Questions ────────
    const handleQSubmit = async (e) => {
        e.preventDefault();
        setQSaving(true);
        try {
            if (qEditId) {
                await axios.put(`${import.meta.env.VITE_API_URL}/admin/rounds/${roundId}/questions/${qEditId}`, qForm, H);
            } else {
                await axios.post(`${import.meta.env.VITE_API_URL}/admin/rounds/${roundId}/questions`, qForm, H);
            }
            setQForm(EMPTY_Q);
            setQEditId(null);
            await fetchRound();
        } catch (err) { alert(err.response?.data?.message || 'Failed to save'); }
        setQSaving(false);
    };

    const handleQEdit = (q) => {
        setQEditId(q._id);
        setQForm({ title: q.title, difficulty: q.difficulty, topic: q.topic, url: q.url, notes: q.notes, platform: q.platform });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleQDelete = async (qId) => {
        if (!window.confirm('Delete this question?')) return;
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/admin/rounds/${roundId}/questions/${qId}`, H);
            await fetchRound();
        } catch (err) { alert('Failed'); }
    };

    // ──────── Quiz Questions ────────
    const handleQuizSubmit = async (e) => {
        e.preventDefault();
        setQuizSaving(true);
        try {
            if (quizEditId) {
                await axios.put(`${import.meta.env.VITE_API_URL}/admin/rounds/${roundId}/quiz/${quizEditId}`, quizForm, H);
            } else {
                await axios.post(`${import.meta.env.VITE_API_URL}/admin/rounds/${roundId}/quiz`, quizForm, H);
            }
            setQuizForm(EMPTY_QUIZ);
            setQuizEditId(null);
            await fetchRound();
        } catch (err) { alert(err.response?.data?.message || 'Failed to save'); }
        setQuizSaving(false);
    };

    const handleQuizEdit = (q) => {
        setQuizEditId(q._id);
        setQuizForm({ question: q.question, options: [...q.options], correct_answer: q.correct_answer, explanation: q.explanation || '' });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleQuizDelete = async (qId) => {
        if (!window.confirm('Delete this quiz question?')) return;
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/admin/rounds/${roundId}/quiz/${qId}`, H);
            await fetchRound();
        } catch (err) { alert('Failed'); }
    };

    // ──────── Resources ────────
    const handleResSubmit = async (e) => {
        e.preventDefault();
        setResSaving(true);
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/admin/resources`, { ...resForm, round_id: roundId, company: '' }, H);
            setResForm(EMPTY_RES);
            fetchResources();
        } catch (err) { alert(err.response?.data?.message || 'Failed'); }
        setResSaving(false);
    };
    const handleResDelete = async (id) => {
        if (!window.confirm('Delete this resource?')) return;
        try { await axios.delete(`${import.meta.env.VITE_API_URL}/admin/resources/${id}`, H); fetchResources(); }
        catch (err) { alert('Failed'); }
    };

    if (loading) return <div className="min-h-screen bg-[var(--theme-bg)] text-white flex items-center justify-center">Loading...</div>;
    if (!round) return <div className="min-h-screen bg-[var(--theme-bg)] text-white flex items-center justify-center">Round not found</div>;

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-white px-4 py-10">
            <div className="max-w-4xl mx-auto">

                {/* Breadcrumb */}
                <Link to="/admin" className="text-sm text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)]">← Admin Dashboard</Link>
                <h1 className="text-2xl font-bold mt-2">
                    {round.title || `Round Manager`}
                    <span className="ml-2 text-sm font-normal text-[var(--theme-text-muted)] capitalize">({round.round_type})</span>
                </h1>

                {/* Tabs */}
                <div className="flex gap-2 mt-4 mb-6 flex-wrap">
                    {[
                        { key: 'questions', label: '📋 DSA / Problem Sheet', count: round.questions?.length },
                        { key: 'quiz', label: '🧠 Aptitude / MCQ', count: round.quiz_questions?.length },
                        { key: 'resources', label: '🔗 Round Resources', count: resources.length },
                    ].map(({ key, label, count }) => (
                        <button
                            key={key}
                            onClick={() => setActiveTab(key)}
                            className={`px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-all ${activeTab === key ? 'bg-white text-gray-900' : 'text-[var(--theme-text-secondary)] hover:text-white'
                                }`}
                        >
                            {label} ({count || 0})
                        </button>
                    ))}
                </div>

                {/* ══════════ DSA QUESTIONS TAB ══════════ */}
                {activeTab === 'questions' && (
                    <>
                        {/* Form */}
                        <form onSubmit={handleQSubmit} className="bg-[var(--theme-surface-2)]/50 border border-[var(--theme-border-strong)] rounded-2xl p-6 mb-6">
                            <h2 className="font-bold text-sm text-[var(--theme-text-secondary)] mb-4">
                                {qEditId ? '✏️ Edit Question' : '➕ Add Question'}
                                {qEditId && (
                                    <button type="button" onClick={() => { setQEditId(null); setQForm(EMPTY_Q); }} className="ml-3 text-xs text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)] cursor-pointer">
                                        Cancel
                                    </button>
                                )}
                            </h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="sm:col-span-2">
                                    <input
                                        placeholder="Question title *"
                                        value={qForm.title}
                                        onChange={e => setQForm(f => ({ ...f, title: e.target.value }))}
                                        required
                                        className="w-full bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
                                    />
                                </div>
                                <input
                                    placeholder="External URL (LeetCode/GFG link)"
                                    value={qForm.url}
                                    onChange={e => setQForm(f => ({ ...f, url: e.target.value }))}
                                    className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
                                />
                                <input
                                    placeholder="Topic (e.g. Arrays, DP)"
                                    value={qForm.topic}
                                    onChange={e => setQForm(f => ({ ...f, topic: e.target.value }))}
                                    className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
                                />
                                <select
                                    value={qForm.platform}
                                    onChange={e => setQForm(f => ({ ...f, platform: e.target.value }))}
                                    className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500 cursor-pointer"
                                >
                                    {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                                <select
                                    value={qForm.difficulty}
                                    onChange={e => setQForm(f => ({ ...f, difficulty: e.target.value }))}
                                    className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500 cursor-pointer"
                                >
                                    {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                                <div className="sm:col-span-2">
                                    <textarea
                                        placeholder="Hint / Notes (optional — students see this on click)"
                                        value={qForm.notes}
                                        onChange={e => setQForm(f => ({ ...f, notes: e.target.value }))}
                                        rows={2}
                                        className="w-full bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 resize-none"
                                    />
                                </div>
                            </div>
                            <button type="submit" disabled={qSaving} className="mt-4 w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl cursor-pointer disabled:opacity-50">
                                {qSaving ? 'Saving...' : qEditId ? '💾 Save Changes' : '➕ Add Question'}
                            </button>
                        </form>

                        {/* Question list */}
                        <div className="space-y-1">
                            {(!round.questions || round.questions.length === 0) ? (
                                <div className="text-center py-10 text-gray-600 border border-dashed border-[var(--theme-border-strong)] rounded-2xl">No questions yet</div>
                            ) : round.questions.map((q, i) => (
                                <div key={q._id} className="flex items-center gap-3 px-4 py-3 bg-[var(--theme-surface-2)]/40 border border-[var(--theme-border-strong)]/60 rounded-xl">
                                    <span className="text-xs text-gray-600 w-5 text-right">{i + 1}</span>
                                    <span className="flex-1 text-sm text-[var(--theme-text-primary)] truncate">{q.title}</span>
                                    {q.topic && <span className="hidden sm:inline text-xs text-[var(--theme-text-muted)] bg-gray-700 px-2 py-0.5 rounded-full">{q.topic}</span>}
                                    {q.url && <a href={q.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:underline">Link ↗</a>}
                                    <span className={`text-xs font-semibold ${DIFF_COLORS[q.difficulty]}`}>{q.difficulty}</span>
                                    <button onClick={() => handleQEdit(q)} className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer">Edit</button>
                                    <button onClick={() => handleQDelete(q._id)} className="text-xs text-red-400 hover:text-red-300 cursor-pointer">Delete</button>
                                </div>
                            ))}
                        </div>
                    </>
                )}

                {/* ══════════ QUIZ (Aptitude MCQ) TAB ══════════ */}
                {activeTab === 'quiz' && (
                    <>
                        {/* Form */}
                        <form onSubmit={handleQuizSubmit} className="bg-[var(--theme-surface-2)]/50 border border-[var(--theme-border-strong)] rounded-2xl p-6 mb-6">
                            <h2 className="font-bold text-sm text-[var(--theme-text-secondary)] mb-4">
                                {quizEditId ? '✏️ Edit MCQ Question' : '➕ Add MCQ Question'}
                                {quizEditId && (
                                    <button type="button" onClick={() => { setQuizEditId(null); setQuizForm(EMPTY_QUIZ); }} className="ml-3 text-xs text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)] cursor-pointer">Cancel</button>
                                )}
                            </h2>
                            <div className="space-y-3">
                                <textarea
                                    placeholder="Question text *"
                                    value={quizForm.question}
                                    onChange={e => setQuizForm(f => ({ ...f, question: e.target.value }))}
                                    required rows={2}
                                    className="w-full bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 resize-none"
                                />
                                <p className="text-xs text-[var(--theme-text-muted)]">Options (click radio to mark correct answer):</p>
                                {quizForm.options.map((opt, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                        <input
                                            type="radio"
                                            checked={quizForm.correct_answer === i}
                                            onChange={() => setQuizForm(f => ({ ...f, correct_answer: i }))}
                                            className="accent-green-500 w-4 h-4 cursor-pointer"
                                        />
                                        <input
                                            placeholder={`Option ${i + 1}${i === quizForm.correct_answer ? ' ✓ (correct)' : ''}`}
                                            value={opt}
                                            onChange={e => {
                                                const opts = [...quizForm.options];
                                                opts[i] = e.target.value;
                                                setQuizForm(f => ({ ...f, options: opts }));
                                            }}
                                            className="flex-1 bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
                                        />
                                    </div>
                                ))}
                                <textarea
                                    placeholder="Explanation (optional — shown after answering)"
                                    value={quizForm.explanation}
                                    onChange={e => setQuizForm(f => ({ ...f, explanation: e.target.value }))}
                                    rows={2}
                                    className="w-full bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 resize-none"
                                />
                            </div>
                            <button type="submit" disabled={quizSaving} className="mt-4 w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl cursor-pointer disabled:opacity-50">
                                {quizSaving ? 'Saving...' : quizEditId ? '💾 Save Changes' : '➕ Add MCQ Question'}
                            </button>
                        </form>

                        {/* Quiz list */}
                        <div className="space-y-3">
                            {(!round.quiz_questions || round.quiz_questions.length === 0) ? (
                                <div className="text-center py-10 text-gray-600 border border-dashed border-[var(--theme-border-strong)] rounded-2xl">No MCQ questions yet</div>
                            ) : round.quiz_questions.map((q, i) => (
                                <div key={q._id} className="bg-[var(--theme-surface-2)]/40 border border-[var(--theme-border-strong)]/60 rounded-xl p-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-[var(--theme-text-primary)] mb-2">Q{i + 1}. {q.question}</p>
                                            <div className="space-y-1">
                                                {q.options.map((opt, j) => (
                                                    <p key={j} className={`text-xs px-3 py-1.5 rounded-lg ${j === q.correct_answer ? 'bg-green-500/20 text-green-400 font-semibold' : 'text-[var(--theme-text-secondary)]'}`}>
                                                        {String.fromCharCode(65 + j)}. {opt}
                                                    </p>
                                                ))}
                                            </div>
                                            {q.explanation && <p className="text-xs text-[var(--theme-text-muted)] mt-2 italic">💡 {q.explanation}</p>}
                                        </div>
                                        <div className="flex gap-2 flex-shrink-0">
                                            <button onClick={() => handleQuizEdit(q)} className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer">Edit</button>
                                            <button onClick={() => handleQuizDelete(q._id)} className="text-xs text-red-400 hover:text-red-300 cursor-pointer">Delete</button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </>
                )}
                {/* ══════════ ROUND RESOURCES TAB ══════════ */}
                {activeTab === 'resources' && (
                    <>
                        <form onSubmit={handleResSubmit} className="bg-[var(--theme-surface-2)]/50 border border-[var(--theme-border-strong)] rounded-2xl p-6 mb-6">
                            <h2 className="font-bold text-sm text-[var(--theme-text-secondary)] mb-4">➕ Add Resource Link</h2>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="sm:col-span-2">
                                    <input required placeholder="Resource title *" value={resForm.title}
                                        onChange={e => setResForm(f => ({ ...f, title: e.target.value }))}
                                        className="w-full bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <input required placeholder="URL (LeetCode / GFG / YouTube link) *" value={resForm.url}
                                        onChange={e => setResForm(f => ({ ...f, url: e.target.value }))}
                                        className="w-full bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
                                    />
                                </div>
                                <input placeholder="Topic (e.g. Arrays, DP)" value={resForm.topic}
                                    onChange={e => setResForm(f => ({ ...f, topic: e.target.value }))}
                                    className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
                                />
                                <input placeholder="Section (e.g. Week 1, Core DP)" value={resForm.section}
                                    onChange={e => setResForm(f => ({ ...f, section: e.target.value }))}
                                    className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
                                />
                                <select value={resForm.platform} onChange={e => setResForm(f => ({ ...f, platform: e.target.value }))}
                                    className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500 cursor-pointer">
                                    {PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                                <select value={resForm.difficulty} onChange={e => setResForm(f => ({ ...f, difficulty: e.target.value }))}
                                    className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500 cursor-pointer">
                                    {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                            <button type="submit" disabled={resSaving}
                                className="mt-4 w-full bg-green-600 hover:bg-green-500 text-white font-bold py-3 rounded-xl cursor-pointer disabled:opacity-50">
                                {resSaving ? 'Adding...' : '➕ Add Resource'}
                            </button>
                        </form>

                        <div className="space-y-2">
                            {resources.length === 0 ? (
                                <div className="text-center py-10 text-gray-600 border border-dashed border-[var(--theme-border-strong)] rounded-2xl">
                                    No resources yet — add LeetCode/GFG links above
                                </div>
                            ) : resources.map((r, i) => (
                                <div key={r._id} className="flex items-center gap-3 px-4 py-3 bg-[var(--theme-surface-2)]/40 border border-[var(--theme-border-strong)]/60 rounded-xl">
                                    <span className="text-xs text-gray-600 w-5">{i + 1}</span>
                                    <span className="flex-1 text-sm text-[var(--theme-text-primary)] truncate">{r.title}</span>
                                    {r.topic && <span className="hidden sm:inline text-xs text-[var(--theme-text-muted)] bg-gray-700 px-2 py-0.5 rounded-full">{r.topic}</span>}
                                    <span className={`text-xs font-semibold ${DIFF_COLORS[r.difficulty]}`}>{r.difficulty}</span>
                                    <span className="text-xs text-[var(--theme-text-muted)]">{r.platform}</span>
                                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:underline">Open ↗</a>
                                    <button onClick={() => handleResDelete(r._id)} className="text-xs text-red-400 hover:text-red-300 cursor-pointer">Delete</button>
                                </div>
                            ))}
                        </div>
                    </>
                )}

            </div>
        </div>
    );
};

export default AdminRoundManager;
