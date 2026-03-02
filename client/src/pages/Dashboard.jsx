import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Bell, Copy, CheckCircle } from 'lucide-react';

const Dashboard = () => {
    const { user, token, logout, refreshUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [selectedResult, setSelectedResult] = useState(null);
    const [payingRecharge, setPayingRecharge] = useState(false);
    const [uploadingResume, setUploadingResume] = useState(false);
    const [resumeStatus, setResumeStatus] = useState('');

    // Auth headers helper
    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

    // Fetch full user profile with interview history
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/auth/me`, authHeaders);
                setProfile(res.data);
            } catch (err) {
                console.error('Failed to load profile:', err);
            }
        };
        fetchProfile();
    }, [token]);

    // ===== Razorpay Recharge Flow =====
    const handleRecharge = async () => {
        setPayingRecharge(true);
        try {
            const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/payments/create-order`, {
                amount: 1,
            }, authHeaders);

            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: data.amount,
                currency: data.currency,
                name: 'Interv Platform',
                description: 'Recharge 1 Interview Credit',
                order_id: data.order_id,
                handler: async function (response) {
                    try {
                        const verifyRes = await axios.post(`${import.meta.env.VITE_API_URL}/payments/verify`, {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        }, authHeaders);
                        if (verifyRes.data.verified) {
                            // Use server-returned credits (source of truth)
                            setProfile((prev) => ({
                                ...prev,
                                credits: verifyRes.data.credits,
                            }));
                            await refreshUser();  // sync AuthContext too
                            alert('🎉 Credit added successfully!');
                        }
                    } catch (err) {
                        console.error('Verification failed:', err);
                        alert('Payment verification failed.');
                    }
                },
                prefill: {
                    name: user?.name || '',
                    email: user?.email || '',
                },
                theme: { color: '#6366f1' },
                modal: { ondismiss: () => setPayingRecharge(false) },
            };

            const rzp = new window.Razorpay(options);
            rzp.open();
        } catch (err) {
            console.error('Recharge error:', err);
            alert('Could not initiate payment.');
        }
        setPayingRecharge(false);
    };

    // Format date nicely
    const formatDate = (dateStr) => {
        return new Date(dateStr).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric'
        });
    };

    const formatTime = (dateStr) => {
        return new Date(dateStr).toLocaleTimeString('en-US', {
            hour: 'numeric', minute: '2-digit'
        });
    }

    // Verdict styling helpers for the History list
    const getVerdictBadge = (verdict) => {
        if (!verdict) return { text: 'Pending', classes: 'bg-gray-500/10 text-[var(--theme-text-secondary)] border-gray-500/20' };

        const v = verdict.toLowerCase();
        if (v.includes('strong hire')) return { text: 'Strong Hire', classes: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' };
        if (v.includes('hire') && !v.includes('lean') && !v.includes('no')) return { text: 'Hire', classes: 'bg-blue-500/10 text-blue-400 border-blue-500/20' };
        if (v.includes('lean') || v.includes('maybe')) return { text: 'Lean Hire', classes: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
        return { text: 'No Hire', classes: 'bg-red-500/10 text-red-400 border-red-500/20' };
    };

    // Score Color based on the 0-10 scale
    const getScoreColor = (score) => {
        if (score >= 8) return 'bg-emerald-500';
        if (score >= 6) return 'bg-indigo-500';
        if (score >= 4) return 'bg-amber-500';
        return 'bg-red-500';
    };

    // ===== Resume Upload =====
    const handleResumeUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadingResume(true);
        setResumeStatus('');

        const formData = new FormData();
        formData.append('resume', file);

        try {
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/users/upload-resume`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );
            setProfile((prev) => ({ ...prev, resume_url: res.data.resume_url }));
            setResumeStatus('success');
            setTimeout(() => setResumeStatus(''), 3000); // clear success msg after 3s
            await refreshUser();
        } catch (err) {
            console.error('Resume upload failed:', err);
            setResumeStatus('error');
        }

        setUploadingResume(false);
    };

    if (!profile) {
        return (
            <div className="min-h-screen bg-[var(--theme-bg)] flex items-center justify-center">
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[var(--theme-text-muted)] font-medium">Loading Dashboard...</p>
                </div>
            </div>
        );
    }

    const history = profile.interview_history || [];

    // Calculate Average Score
    const avgScore = history.length > 0
        ? (history.reduce((s, r) => s + (r.scores?.overall || 0), 0) / history.length).toFixed(1)
        : '—';

    // Find highest score interview for the "Latest Insights" card
    let bestResult = null;
    if (history.length > 0) {
        bestResult = [...history].sort((a, b) => (b.scores?.overall || 0) - (a.scores?.overall || 0))[0];
    }

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-primary)] font-sans selection:bg-indigo-500/30">
            {/* BEGIN: MainHeader */}
            <header className="sticky top-0 z-40 w-full glass border-b border-[var(--theme-border)]">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-8">
                        <Link to="/" className="text-xl font-bold tracking-tighter bg-gradient-to-r from-[var(--theme-text-primary)] to-[var(--theme-text-secondary)] bg-clip-text text-transparent">
                            INTERV
                        </Link>
                        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--theme-text-secondary)]">
                            <Link to="/" className="hover:text-[var(--theme-text-primary)] transition-colors">Explore</Link>
                            <Link to="/dashboard" className="text-[var(--theme-text-primary)]">Dashboard</Link>
                            <Link to="/history" className="hover:text-[var(--theme-text-primary)] transition-colors">History</Link>
                        </nav>
                    </div>
                    <div className="flex items-center gap-4">
                        <button className="p-2 text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] transition-colors">
                            <Bell size={20} />
                        </button>
                        <button onClick={logout} className="px-4 py-1.5 rounded-full border border-[var(--theme-border)] bg-[var(--theme-surface)]/50 text-sm font-medium hover:bg-[var(--theme-surface-2)] transition-all cursor-pointer">
                            Logout
                        </button>
                    </div>
                </div>
            </header>
            {/* END: MainHeader */}

            <main className="max-w-7xl mx-auto px-4 py-8">
                {/* BEGIN: UserWelcome */}
                <section className="mb-10 animate-fade-in-up">
                    <h1 className="text-3xl font-bold tracking-tight mb-1">Welcome back, {profile.name.split(' ')[0]}</h1>
                    <p className="text-[var(--theme-text-secondary)] text-sm">{profile.college || 'YMCA'} <span className="mx-2 text-gray-700">|</span> {profile.email}</p>
                </section>
                {/* END: UserWelcome */}

                {/* BEGIN: AnalyticsRow */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
                    {/* Wallet Widget */}
                    <div className="glass p-6 rounded-2xl glow-indigo border border-indigo-500/20 relative overflow-hidden group">
                        <div className="absolute -right-4 -top-4 w-24 h-24 bg-indigo-600/10 blur-3xl rounded-full transition-all group-hover:bg-indigo-600/20"></div>
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[var(--theme-text-secondary)] text-sm font-medium">Wallet Balance</span>
                            <svg className="text-indigo-400" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg"><rect height="14" rx="2" width="20" x="2" y="5"></rect><line x1="2" x2="22" y1="10" y2="10"></line></svg>
                        </div>
                        <div className="flex items-end justify-between relative z-10">
                            <h2 className="text-3xl font-bold tracking-tight">{profile.credits || 0} <span className="text-lg font-medium text-[var(--theme-text-secondary)]">Credits</span></h2>
                            <button onClick={handleRecharge} disabled={payingRecharge} className="bg-indigo-600 hover:bg-indigo-500 text-white text-xs px-4 py-2 rounded-lg font-semibold shadow-[0_0_15px_rgba(79,70,229,0.4)] transition-all cursor-pointer disabled:opacity-50">
                                {payingRecharge ? 'Processing...' : 'Recharge ₹1'}
                            </button>
                        </div>
                    </div>

                    {/* Interviews Done Widget */}
                    <div className="glass p-6 rounded-2xl border border-[var(--theme-border)] group hover:border-[var(--theme-border-strong)] transition-colors">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[var(--theme-text-secondary)] text-sm font-medium">Interviews Done</span>
                            <svg className="text-[var(--theme-text-muted)]" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
                        </div>
                        <h2 className="text-3xl font-bold tracking-tight">{history.length}</h2>
                        <p className="text-xs text-[var(--theme-text-muted)] mt-2">Historical AI Sessions</p>
                    </div>

                    {/* Average Score Widget */}
                    <div className="glass p-6 rounded-2xl border border-[var(--theme-border)] group hover:border-[var(--theme-border-strong)] transition-colors">
                        <div className="flex items-center justify-between mb-4">
                            <span className="text-[var(--theme-text-secondary)] text-sm font-medium">Average Score</span>
                            <svg className="text-[var(--theme-text-muted)]" fill="none" height="18" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="18" xmlns="http://www.w3.org/2000/svg"><path d="M3 3v18h18"></path><path d="m19 9-5 5-4-4-3 3"></path></svg>
                        </div>
                        <div className="flex items-baseline gap-2">
                            <h2 className="text-3xl font-bold tracking-tight">{avgScore}</h2>
                            <span className="text-[var(--theme-text-muted)] text-lg">/10</span>
                        </div>
                        <p className="text-xs text-[var(--theme-text-muted)] mt-2">Across all recorded sessions</p>
                    </div>
                </div>
                {/* END: AnalyticsRow */}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                    {/* BEGIN: PerformanceHistory */}
                    <section className="lg:col-span-2 space-y-4 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">Performance History</h3>
                            <Link to="/history" className="text-sm text-indigo-400 hover:text-indigo-300">View All</Link>
                        </div>

                        {/* List Items */}
                        <div className="space-y-3">
                            {history.length === 0 ? (
                                <div className="glass p-8 rounded-xl text-center border border-[var(--theme-border)]/50">
                                    <p className="text-[var(--theme-text-secondary)] font-medium mb-2">No interviews yet</p>
                                    <p className="text-sm text-[var(--theme-text-muted)] mb-6">Take a mock interview to see detailed insights here.</p>
                                    <Link to="/" className="bg-white text-gray-950 hover:bg-gray-200 text-sm font-semibold px-6 py-2.5 rounded-lg transition-colors">
                                        Browse Roles
                                    </Link>
                                </div>
                            ) : (
                                history.slice(0, 5).map((result) => {
                                    const badge = getVerdictBadge(result.verdict);
                                    return (
                                        <div key={result._id} onClick={() => setSelectedResult(result)} className="glass p-4 rounded-xl flex flex-wrap items-center justify-between gap-4 border border-[var(--theme-border)]/50 hover:bg-[var(--theme-surface-2)]/30 transition-all cursor-pointer group">
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 rounded-lg bg-[var(--theme-surface-2)] flex items-center justify-center text-[var(--theme-text-secondary)] group-hover:text-white transition-colors">
                                                    <svg fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="20" xmlns="http://www.w3.org/2000/svg"><rect height="18" rx="2" ry="2" width="18" x="3" y="4"></rect><line x1="16" x2="16" y1="2" y2="6"></line><line x1="8" x2="8" y1="2" y2="6"></line><line x1="3" x2="21" y1="10" y2="10"></line></svg>
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium">{formatDate(result.created_at)} | {formatTime(result.created_at)}</p>
                                                    <p className="text-xs text-[var(--theme-text-muted)] font-mono mt-0.5">ID: {result.session_id?.slice(0, 10)}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-6">
                                                <div className="text-right">
                                                    <p className="text-sm font-semibold">{result.scores?.overall || '—'}/10</p>
                                                    <p className="text-[10px] uppercase tracking-wider text-[var(--theme-text-muted)]">Score</p>
                                                </div>
                                                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${badge.classes}`}>
                                                    {badge.text}
                                                </span>
                                                <svg className="text-gray-600 group-hover:text-white group-hover:translate-x-1 transition-all" fill="none" height="16" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="16" xmlns="http://www.w3.org/2000/svg"><path d="m9 18 6-6-6-6"></path></svg>
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                        </div>
                    </section>
                    {/* END: PerformanceHistory */}

                    <div className="space-y-8 animate-fade-in-up" style={{ animationDelay: '220ms' }}>
                        {/* BEGIN: ResumeSection */}
                        <section>
                            <h3 className="text-lg font-semibold mb-4">Resume</h3>
                            <div className="glass p-6 rounded-2xl border-dashed border-2 border-[var(--theme-border)] hover:border-indigo-500/50 transition-all group relative">
                                <label className="absolute inset-0 w-full h-full cursor-pointer z-10 block">
                                    <input type="file" accept=".pdf" className="hidden" onChange={handleResumeUpload} disabled={uploadingResume} />
                                </label>

                                <div className="flex flex-col items-center text-center">
                                    <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                                        <svg className="text-indigo-400" fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
                                    </div>

                                    {uploadingResume ? (
                                        <h4 className="font-medium text-sm mb-1 text-indigo-400 animate-pulse">Uploading Resume...</h4>
                                    ) : resumeStatus === 'success' ? (
                                        <h4 className="font-medium text-sm mb-1 text-emerald-400">Successfully Uploaded!</h4>
                                    ) : (
                                        <>
                                            <h4 className="font-medium text-sm mb-1">{profile.resume_url ? 'Resume on file' : 'Upload Resume'}</h4>
                                            <p className="text-xs text-[var(--theme-text-muted)] mb-4">{profile.resume_url ? 'Click anywhere to replace PDF' : 'Max PDF size 5MB'}</p>
                                        </>
                                    )}

                                    {profile.resume_url && !uploadingResume && !resumeStatus && (
                                        <div className="flex gap-2 relative z-20">
                                            <a href={profile.resume_url} target="_blank" rel="noreferrer" className="px-4 py-1.5 text-xs font-semibold rounded-lg bg-[var(--theme-surface-2)] hover:bg-gray-700 transition-colors inline-block text-center cursor-pointer">
                                                Preview
                                            </a>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </section>
                        {/* END: ResumeSection */}

                        {/* BEGIN: IntegratedScorecard (Only show if we have a best result) */}
                        {bestResult && (
                            <section className="hidden xl:block">
                                <h3 className="text-lg font-semibold mb-4">Latest Insights</h3>
                                <div className="glass p-6 rounded-2xl border border-indigo-500/30 glow-indigo group cursor-pointer" onClick={() => setSelectedResult(bestResult)}>
                                    <div className="flex items-center gap-2 mb-4">
                                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                                        <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">Top Result</span>
                                    </div>
                                    <h4 className="text-2xl font-bold mb-6 text-[var(--theme-text-primary)]">{bestResult.verdict || 'Reviewed'}</h4>

                                    <div className="space-y-5">
                                        {/* Show top 2 specific score categories if they exist */}
                                        {bestResult.scores && ['technical_knowledge', 'communication'].map((key) => {
                                            if (!bestResult.scores[key]) return null;
                                            const val = bestResult.scores[key];
                                            const percentage = (val / 10) * 100;
                                            const colorClass = getScoreColor(val);
                                            const label = key === 'technical_knowledge' ? 'Technical Knowledge' : 'Communication Skills';
                                            return (
                                                <div key={key}>
                                                    <div className="flex justify-between text-xs mb-2">
                                                        <span className="text-[var(--theme-text-secondary)] font-medium">{label}</span>
                                                        <span className="text-indigo-400 font-mono">{val}/10</span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-[var(--theme-surface-2)] rounded-full overflow-hidden">
                                                        <div className={`h-full ${colorClass} rounded-full shadow-[0_0_8px_rgba(99,102,241,0.6)]`} style={{ width: `${percentage}%` }}></div>
                                                    </div>
                                                </div>
                                            );
                                        })}

                                        {bestResult.summary && (
                                            <div className="pt-4 border-t border-[var(--theme-border)]">
                                                <p className="text-xs text-[var(--theme-text-secondary)] leading-relaxed italic line-clamp-3">
                                                    "{bestResult.summary}"
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </section>
                        )}
                        {/* END: IntegratedScorecard */}
                    </div>
                </div>
            </main>

            {/* BEGIN: ScorecardModal */}
            {selectedResult && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[var(--theme-bg)]/80 backdrop-blur-sm animate-in fade-in duration-200" onClick={() => setSelectedResult(null)}>
                    <div className="glass max-w-2xl w-full rounded-3xl overflow-hidden shadow-2xl border border-[var(--theme-border)] animate-in zoom-in-95 duration-200" onClick={(e) => e.stopPropagation()}>

                        {/* Modal Header */}
                        <div className="p-8 border-b border-[var(--theme-border)] flex justify-between items-start bg-gradient-to-br from-indigo-500/5 to-transparent">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-indigo-400 mb-2 block">Interview Result</span>
                                <h2 className={`text-4xl font-extrabold ${getVerdictBadge(selectedResult.verdict).text === 'Strong Hire' || getVerdictBadge(selectedResult.verdict).text === 'Hire' ? 'text-emerald-400' : getVerdictBadge(selectedResult.verdict).text === 'Lean Hire' ? 'text-amber-400' : 'text-red-400'}`}>
                                    {selectedResult.verdict || 'Pending Analysis'}
                                </h2>
                                <p className="text-[var(--theme-text-secondary)] text-sm mt-1 font-mono">Session ID: {selectedResult.session_id ? `#${selectedResult.session_id.slice(0, 10).toUpperCase()}` : 'N/A'} • {formatDate(selectedResult.created_at)}</p>
                            </div>
                            <button className="p-2 rounded-full hover:bg-[var(--theme-surface-2)] transition-colors cursor-pointer" onClick={() => setSelectedResult(null)}>
                                <svg className="text-[var(--theme-text-muted)]" fill="none" height="24" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="24" xmlns="http://www.w3.org/2000/svg"><line x1="18" x2="6" y1="6" y2="18"></line><line x1="6" x2="18" y1="6" y2="18"></line></svg>
                            </button>
                        </div>

                        <div className="p-8 space-y-8 custom-scrollbar max-h-[65vh] overflow-y-auto">

                            {/* Progress Bars */}
                            {selectedResult.scores && (
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    {Object.entries(selectedResult.scores).map(([key, value]) => {
                                        if (key === 'overall') return null; // skip overall score here
                                        return (
                                            <div key={key}>
                                                <div className="flex justify-between text-xs font-semibold mb-3">
                                                    <span className="text-[var(--theme-text-secondary)] uppercase tracking-widest">{key.replace('_', ' ')}</span>
                                                    <span className="text-[var(--theme-text-primary)] font-mono">{value}/10</span>
                                                </div>
                                                <div className="h-2 w-full bg-[var(--theme-surface-2)] rounded-full overflow-hidden">
                                                    <div className={`h-full ${getScoreColor(value)}`} style={{ width: `${(value / 10) * 100}%` }}></div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}

                            {/* Tags Sections */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Strengths */}
                                {selectedResult.strengths?.length > 0 && (
                                    <div>
                                        <h5 className="text-xs font-bold uppercase tracking-widest text-[var(--theme-text-muted)] mb-4 flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                            Strengths
                                        </h5>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedResult.strengths.map((s, i) => (
                                                <span key={i} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{s}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Areas to Improve */}
                                {selectedResult.weaknesses?.length > 0 && (
                                    <div>
                                        <h5 className="text-xs font-bold uppercase tracking-widest text-[var(--theme-text-muted)] mb-4 flex items-center gap-2">
                                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                                            Areas to Improve
                                        </h5>
                                        <div className="flex flex-wrap gap-2">
                                            {selectedResult.weaknesses.map((w, i) => (
                                                <span key={i} className="px-3 py-1.5 rounded-lg text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">{w}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Summary */}
                            {selectedResult.summary && (
                                <div className="bg-[var(--theme-surface)]/50 p-6 rounded-2xl border border-[var(--theme-border)]">
                                    <h5 className="text-xs font-bold uppercase tracking-widest text-[var(--theme-text-muted)] mb-3">Expert Summary</h5>
                                    <p className="text-sm text-[var(--theme-text-secondary)] leading-relaxed whitespace-pre-wrap">
                                        {selectedResult.summary}
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-6 bg-[var(--theme-surface)]/30 border-t border-[var(--theme-border)] flex justify-end gap-3 rounded-b-3xl">
                            {/* <button className="px-6 py-2.5 text-sm font-semibold text-[var(--theme-text-secondary)] hover:text-white transition-colors">Download Report</button> */}
                            <button className="px-6 py-2.5 text-sm font-semibold bg-[var(--theme-text-primary)] text-[var(--theme-bg)] rounded-xl hover:opacity-80 transition-all cursor-pointer" onClick={() => setSelectedResult(null)}>
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* END: ScorecardModal */}

        </div>
    );
};

export default Dashboard;

