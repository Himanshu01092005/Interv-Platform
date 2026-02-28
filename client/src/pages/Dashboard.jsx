import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Logo.png';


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
                theme: { color: '#3B82F6' },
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
        return new Date(dateStr).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    };

    // Verdict color
    const verdictColor = (verdict) => {
        if (!verdict) return 'text-gray-500';
        const v = verdict.toLowerCase();
        if (v.includes('strong hire') || v.includes('hire')) return 'text-green-600';
        if (v.includes('lean') || v.includes('maybe')) return 'text-yellow-600';
        return 'text-red-600';
    };

    // ===== Resume Upload =====
    const handleResumeUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        setUploadingResume(true);
        setResumeStatus('');

        // FormData is how you send files over HTTP (not regular JSON)
        const formData = new FormData();
        formData.append('resume', file);   // 'resume' must match upload.single('resume') in Node

        try {
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/users/upload-resume`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'Content-Type': 'multipart/form-data',  // required for file uploads
                    },
                }
            );
            // Update profile with new resume_url
            setProfile((prev) => ({ ...prev, resume_url: res.data.resume_url }));
            setResumeStatus('success');
            await refreshUser();
        } catch (err) {
            console.error('Resume upload failed:', err);
            setResumeStatus('error');
        }

        setUploadingResume(false);
    };

    if (!profile) {
        return (
            <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
                <nav className="sticky top-0 z-40 border-b border-white/[0.06] px-6 h-16 flex items-center gap-4"
                    style={{ background: 'rgba(8,8,15,0.85)', backdropFilter: 'blur(20px)' }}>
                    <div className="skeleton h-7 w-24 rounded-lg" />
                    <div className="flex-1" />
                    <div className="skeleton h-4 w-20 rounded-lg" />
                </nav>
                <div className="max-w-[1200px] mx-auto px-6 py-10 space-y-5">
                    <div className="skeleton h-16 rounded-2xl" />
                    <div className="grid grid-cols-3 gap-4">
                        {[1, 2, 3].map(i => <div key={i} className="skeleton h-28 rounded-2xl" />)}
                    </div>
                    <div className="skeleton h-32 rounded-2xl" />
                    {[1, 2, 3].map(i => <div key={i} className="skeleton h-16 rounded-2xl" />)}
                </div>
            </div>
        );
    }

    const history = profile.interview_history || [];

    const verdictGlow = (verdict) => {
        if (!verdict) return '';
        const v = verdict.toLowerCase();
        if (v.includes('hire')) return 'text-green-400';
        if (v.includes('lean') || v.includes('maybe')) return 'text-yellow-400';
        return 'text-red-400';
    };

    return (
        <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>

            {/* ─── Nav ─── */}
            <nav className="sticky top-0 z-40 border-b border-white/[0.06]"
                style={{ background: 'rgba(8,8,15,0.85)', backdropFilter: 'blur(20px)' }}>
                <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center gap-4">
                    <Link to="/"><img src={Logo} alt="Interv" className="h-7 object-contain" /></Link>
                    <span className="text-white/20 text-lg">/</span>
                    <span className="text-gray-400 text-sm font-medium">Dashboard</span>
                    <div className="flex-1" />
                    <Link to="/history"
                        className="text-xs text-gray-400 hover:text-white px-3 py-2 rounded-lg hover:bg-white/[0.06] transition-all font-medium">
                        📈 History
                    </Link>
                    <button onClick={logout}
                        className="text-xs text-red-400 hover:text-red-300 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-all cursor-pointer font-medium">
                        Logout
                    </button>
                </div>
            </nav>

            <div className="max-w-[1200px] mx-auto px-6 py-8">
                {/* Back */}
                <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-white transition-colors mb-6 group">
                    <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Back to Home
                </Link>

                {/* ─── Welcome ─── */}
                <div className="mb-8 animate-fade-in-up">
                    <p className="text-sm text-indigo-400 font-medium mb-1">Your Profile</p>
                    <h1 className="text-3xl font-bold text-white">
                        {profile.name} <span className="text-2xl">👋</span>
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">{profile.college || 'YMCA'} · {profile.email}</p>
                </div>

                {/* ─── Stats ─── */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8 animate-fade-in-up" style={{ animationDelay: '80ms' }}>
                    {/* Credits wallet */}
                    <div className="gradient-brand rounded-2xl p-5 text-white relative overflow-hidden col-span-1"
                        style={{ boxShadow: '0 8px 32px rgba(99,102,241,0.35)' }}>
                        <div className="absolute inset-0 opacity-20"
                            style={{ background: 'radial-gradient(circle at 80% 20%, rgba(255,255,255,0.3) 0%, transparent 60%)' }} />
                        <p className="text-indigo-200 text-xs font-semibold uppercase tracking-wide mb-1 relative">AI Credits</p>
                        <p className="text-5xl font-black mb-4 relative">{profile.credits || 0}</p>
                        <button onClick={handleRecharge} disabled={payingRecharge}
                            className="relative bg-white/20 hover:bg-white/30 text-white px-4 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 backdrop-blur-sm">
                            {payingRecharge ? 'Processing...' : '💳 Recharge — ₹1'}
                        </button>
                    </div>

                    {/* Interviews done */}
                    <div className="glass border border-white/[0.08] rounded-2xl p-5">
                        <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Interviews Done</p>
                        <p className="text-4xl font-black text-white">{history.length}</p>
                        <p className="text-gray-600 text-xs mt-1">{history.length === 0 ? 'None yet' : 'AI sessions'}</p>
                    </div>

                    {/* Avg score */}
                    <div className="glass border border-white/[0.08] rounded-2xl p-5">
                        <p className="text-gray-500 text-xs font-semibold uppercase tracking-wide mb-2">Avg Score</p>
                        <p className="text-4xl font-black text-white">
                            {history.length > 0
                                ? (history.reduce((s, r) => s + (r.scores?.overall || 0), 0) / history.length).toFixed(1)
                                : '—'}
                            <span className="text-base text-gray-600 font-normal">/10</span>
                        </p>
                        <p className="text-gray-600 text-xs mt-1">{history.length > 0 ? 'across all sessions' : 'No sessions yet'}</p>
                    </div>
                </div>

                {/* ─── Resume ─── */}
                <div className="glass border border-white/[0.08] rounded-2xl p-6 mb-8 animate-fade-in-up" style={{ animationDelay: '160ms' }}>
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h2 className="text-base font-bold text-white">📄 My Resume</h2>
                            <p className="text-xs text-gray-500 mt-0.5">AI uses your resume to ask project-specific questions</p>
                        </div>
                        {profile.resume_url && (
                            <a href={profile.resume_url} target="_blank" rel="noopener noreferrer"
                                className="text-xs text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                                View current ↗
                            </a>
                        )}
                    </div>

                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-white/[0.08] rounded-xl p-6 cursor-pointer hover:border-indigo-500/40 hover:bg-indigo-500/[0.04] transition-all">
                        <input type="file" accept=".pdf" className="hidden" onChange={handleResumeUpload} disabled={uploadingResume} />
                        {uploadingResume ? (
                            <p className="text-indigo-400 font-medium text-sm">Uploading...</p>
                        ) : resumeStatus === 'success' ? (
                            <p className="text-green-400 font-medium text-sm">✅ Uploaded successfully!</p>
                        ) : resumeStatus === 'error' ? (
                            <p className="text-red-400 font-medium text-sm">❌ Upload failed — try again</p>
                        ) : profile.resume_url ? (
                            <p className="text-gray-500 text-sm">📎 Resume on file · click to replace</p>
                        ) : (
                            <>
                                <p className="text-gray-400 font-medium text-sm">Click to upload PDF resume</p>
                                <p className="text-gray-600 text-xs mt-1">Max 5 MB</p>
                            </>
                        )}
                    </label>
                </div>

                {/* ─── History ─── */}
                <div className="animate-fade-in-up" style={{ animationDelay: '220ms' }}>
                    <h2 className="text-lg font-bold text-white mb-4">Performance History</h2>

                    {history.length === 0 ? (
                        <div className="glass border border-white/[0.07] rounded-2xl p-10 text-center">
                            <p className="text-4xl mb-3">🎤</p>
                            <p className="text-gray-400 font-medium">No interviews yet</p>
                            <p className="text-gray-600 text-sm mt-1">Complete an AI interview to see your results</p>
                            <Link to="/"
                                className="inline-block mt-5 text-sm gradient-brand text-white px-5 py-2 rounded-xl font-semibold hover:opacity-90 transition-opacity"
                                style={{ boxShadow: '0 4px 16px rgba(99,102,241,0.3)' }}>
                                Browse Companies →
                            </Link>
                        </div>
                    ) : (
                        <div className="space-y-2.5">
                            {history.map((result) => (
                                <div key={result._id} onClick={() => setSelectedResult(result)}
                                    className="glass border border-white/[0.07] rounded-2xl p-4 hover:border-white/[0.14] hover:bg-white/[0.04] transition-all cursor-pointer flex items-center justify-between group">
                                    <div>
                                        <p className="font-semibold text-white text-sm">
                                            AI Interview — <span className="text-gray-400 font-normal">{result.session_id?.slice(0, 12) || 'Session'}</span>
                                        </p>
                                        <p className="text-xs text-gray-600 mt-0.5">{formatDate(result.created_at)}</p>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <div className="text-right">
                                            <p className="text-xl font-black text-white">
                                                {result.scores?.overall || '—'}
                                                <span className="text-xs text-gray-500 font-normal">/10</span>
                                            </p>
                                        </div>
                                        <span className={`font-semibold text-xs ${verdictGlow(result.verdict)}`}>
                                            {result.verdict || 'Pending'}
                                        </span>
                                        <span className="text-gray-600 group-hover:text-gray-300 transition-colors">→</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* ─── Scorecard Modal ─── */}
            {selectedResult && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    onClick={() => setSelectedResult(null)}>
                    <div className="glass-strong border border-white/[0.12] rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 animate-fade-in"
                        style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.08), 0 32px 64px rgba(0,0,0,0.6)' }}
                        onClick={(e) => e.stopPropagation()}>

                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-lg font-bold text-white">Interview Scorecard</h2>
                            <button onClick={() => setSelectedResult(null)}
                                className="text-gray-500 hover:text-white text-2xl leading-none cursor-pointer transition-colors">×</button>
                        </div>

                        {/* Verdict */}
                        <div className={`text-center py-3 rounded-xl mb-6 ${selectedResult.verdict?.toLowerCase().includes('hire')
                            ? 'bg-green-500/10 border border-green-500/20'
                            : 'bg-red-500/10 border border-red-500/20'}`}>
                            <p className={`text-xl font-bold ${verdictGlow(selectedResult.verdict)}`}>
                                {selectedResult.verdict || 'No Verdict'}
                            </p>
                        </div>

                        {/* Scores */}
                        {selectedResult.scores && (
                            <div className="mb-6">
                                <p className="text-xs text-gray-500 uppercase font-semibold mb-3 tracking-wide">Scores</p>
                                <div className="space-y-3">
                                    {Object.entries(selectedResult.scores).map(([key, value]) => (
                                        <div key={key} className="flex items-center gap-3">
                                            <span className="text-sm text-gray-400 w-36 capitalize shrink-0">{key.replace(/_/g, ' ')}</span>
                                            <div className="flex-1 bg-white/[0.06] rounded-full h-2">
                                                <div className="gradient-brand h-2 rounded-full transition-all"
                                                    style={{ width: `${(value / 10) * 100}%` }} />
                                            </div>
                                            <span className="text-sm font-bold text-white w-10 text-right">{value}/10</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Strengths */}
                        {selectedResult.strengths?.length > 0 && (
                            <div className="mb-4">
                                <p className="text-xs text-gray-500 uppercase font-semibold mb-2 tracking-wide">✅ Strengths</p>
                                <ul className="space-y-1.5">
                                    {selectedResult.strengths.map((s, i) => (
                                        <li key={i} className="text-sm text-gray-300 bg-green-500/[0.07] border border-green-500/15 px-3 py-2 rounded-lg">{s}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Weaknesses */}
                        {selectedResult.weaknesses?.length > 0 && (
                            <div className="mb-4">
                                <p className="text-xs text-gray-500 uppercase font-semibold mb-2 tracking-wide">⚠️ Improve</p>
                                <ul className="space-y-1.5">
                                    {selectedResult.weaknesses.map((w, i) => (
                                        <li key={i} className="text-sm text-gray-300 bg-red-500/[0.07] border border-red-500/15 px-3 py-2 rounded-lg">{w}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Summary */}
                        {selectedResult.summary && (
                            <div className="mb-4">
                                <p className="text-xs text-gray-500 uppercase font-semibold mb-2 tracking-wide">📝 Summary</p>
                                <p className="text-sm text-gray-400 bg-white/[0.04] border border-white/[0.07] px-4 py-3 rounded-xl leading-relaxed">
                                    {selectedResult.summary}
                                </p>
                            </div>
                        )}

                        <p className="text-xs text-gray-600 text-center mt-4">{formatDate(selectedResult.created_at)}</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;

