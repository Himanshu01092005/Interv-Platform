import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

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
                const res = await axios.get('http://localhost:5000/api/auth/me', authHeaders);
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
            const { data } = await axios.post('http://localhost:5000/api/payments/create-order', {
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
                        const verifyRes = await axios.post('http://localhost:5000/api/payments/verify', {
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
                'http://localhost:5000/api/users/upload-resume',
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
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-gray-400">Loading dashboard...</p>
            </div>
        );
    }

    const history = profile.interview_history || [];

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            {/* ===== Top Nav ===== */}
            <div className="flex items-center justify-between mb-8">
                <Link to="/" className="text-blue-500 hover:text-blue-700 text-sm">
                    ← Back to Home
                </Link>
                <div className="flex items-center gap-3">
                    <Link
                        to="/history"
                        className="text-sm bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                    >
                        📈 Interview History
                    </Link>
                    <button
                        onClick={logout}
                        className="text-sm text-red-500 hover:text-red-700 font-medium cursor-pointer"
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* ===== Welcome Header ===== */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-800">
                    Welcome, {profile.name} 👋
                </h1>
                <p className="text-gray-500 mt-1">
                    {profile.college || 'YMCA'} Student
                </p>
            </div>

            {/* ===== Wallet Card + Stats ===== */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                {/* Wallet */}
                <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl p-6 text-white shadow-lg shadow-blue-500/30">
                    <p className="text-blue-200 text-sm font-medium mb-1">Available Credits</p>
                    <p className="text-5xl font-bold mb-4">{profile.credits || 0}</p>
                    <button
                        onClick={handleRecharge}
                        disabled={payingRecharge}
                        className="bg-white/20 hover:bg-white/30 text-white px-5 py-2 rounded-lg text-sm font-semibold transition-all backdrop-blur-sm cursor-pointer disabled:opacity-50"
                    >
                        {payingRecharge ? 'Processing...' : '💳 Recharge — ₹1'}
                    </button>
                </div>

                {/* Interviews Done */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <p className="text-gray-400 text-sm font-medium mb-1">Interviews Done</p>
                    <p className="text-4xl font-bold text-gray-800">{history.length}</p>
                </div>

                {/* Average Score */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <p className="text-gray-400 text-sm font-medium mb-1">Average Score</p>
                    <p className="text-4xl font-bold text-gray-800">
                        {history.length > 0
                            ? (history.reduce((sum, r) => sum + (r.scores?.overall || 0), 0) / history.length).toFixed(1)
                            : '—'
                        }
                        <span className="text-lg text-gray-400 font-normal">/10</span>
                    </p>
                </div>
            </div>

            {/* ===== Resume Upload ===== */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 mb-8">
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-lg font-bold text-gray-800">📄 My Resume</h2>
                        <p className="text-sm text-gray-400 mt-0.5">
                            Upload your PDF — the AI will ask questions about your actual projects
                        </p>
                    </div>
                    {profile.resume_url && (
                        <a
                            href={profile.resume_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-500 hover:text-blue-700 font-medium"
                        >
                            View current ↗
                        </a>
                    )}
                </div>

                {/* Upload area */}
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-xl p-6 cursor-pointer hover:border-blue-400 hover:bg-blue-50/30 transition-all">
                    <input
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={handleResumeUpload}
                        disabled={uploadingResume}
                    />
                    {uploadingResume ? (
                        <p className="text-blue-500 font-medium">Uploading...</p>
                    ) : resumeStatus === 'success' ? (
                        <p className="text-green-600 font-medium">✅ Resume uploaded successfully!</p>
                    ) : resumeStatus === 'error' ? (
                        <p className="text-red-500 font-medium">❌ Upload failed. Try again.</p>
                    ) : profile.resume_url ? (
                        <p className="text-gray-500">📎 Resume on file — click to replace</p>
                    ) : (
                        <>
                            <p className="text-gray-500 font-medium">Click to upload PDF resume</p>
                            <p className="text-gray-300 text-sm mt-1">Max 5MB</p>
                        </>
                    )}
                </label>
            </div>

            {/* ===== Performance History ===== */}
            <h2 className="text-xl font-bold text-gray-800 mb-4">Performance History</h2>

            {history.length === 0 ? (
                <div className="bg-white rounded-xl border border-gray-100 p-10 text-center">
                    <p className="text-gray-400 text-lg mb-2">No interviews yet</p>
                    <p className="text-gray-300 text-sm">
                        Complete an AI interview to see your results here
                    </p>
                    <Link
                        to="/"
                        className="inline-block mt-4 text-sm bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                        Browse Companies →
                    </Link>
                </div>
            ) : (
                <div className="space-y-3">
                    {history.map((result) => (
                        <div
                            key={result._id}
                            onClick={() => setSelectedResult(result)}
                            className="bg-white rounded-xl border border-gray-100 p-5 hover:shadow-md transition-shadow cursor-pointer flex items-center justify-between"
                        >
                            <div>
                                <p className="font-semibold text-gray-800">
                                    AI Interview — {result.session_id?.slice(0, 12) || 'Session'}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                    {formatDate(result.created_at)}
                                </p>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <p className="text-2xl font-bold text-gray-800">
                                        {result.scores?.overall || '—'}
                                        <span className="text-sm text-gray-400 font-normal">/10</span>
                                    </p>
                                </div>
                                <span className={`font-semibold text-sm ${verdictColor(result.verdict)}`}>
                                    {result.verdict || 'Pending'}
                                </span>
                                <span className="text-gray-300">→</span>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* ===== Scorecard Modal ===== */}
            {selectedResult && (
                <div
                    className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
                    onClick={() => setSelectedResult(null)}
                >
                    <div
                        className="bg-white rounded-2xl shadow-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header */}
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-800">Interview Scorecard</h2>
                            <button
                                onClick={() => setSelectedResult(null)}
                                className="text-gray-400 hover:text-gray-600 text-2xl leading-none cursor-pointer"
                            >
                                ×
                            </button>
                        </div>

                        {/* Verdict Banner */}
                        <div className={`text-center py-3 rounded-xl mb-6 ${selectedResult.verdict?.toLowerCase().includes('hire')
                            ? 'bg-green-50'
                            : 'bg-red-50'
                            }`}>
                            <p className={`text-2xl font-bold ${verdictColor(selectedResult.verdict)}`}>
                                {selectedResult.verdict || 'No Verdict'}
                            </p>
                        </div>

                        {/* Scores */}
                        {selectedResult.scores && (
                            <div className="mb-6">
                                <p className="text-xs text-gray-400 uppercase font-semibold mb-3">Scores</p>
                                <div className="space-y-2">
                                    {Object.entries(selectedResult.scores).map(([key, value]) => (
                                        <div key={key} className="flex items-center gap-3">
                                            <span className="text-sm text-gray-600 w-40 capitalize">
                                                {key.replace(/_/g, ' ')}
                                            </span>
                                            <div className="flex-1 bg-gray-100 rounded-full h-2.5">
                                                <div
                                                    className="bg-blue-500 h-2.5 rounded-full transition-all"
                                                    style={{ width: `${(value / 10) * 100}%` }}
                                                ></div>
                                            </div>
                                            <span className="text-sm font-semibold text-gray-800 w-10 text-right">
                                                {value}/10
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Strengths */}
                        {selectedResult.strengths?.length > 0 && (
                            <div className="mb-5">
                                <p className="text-xs text-gray-400 uppercase font-semibold mb-2">✅ Strengths</p>
                                <ul className="space-y-1">
                                    {selectedResult.strengths.map((s, i) => (
                                        <li key={i} className="text-sm text-gray-700 bg-green-50 px-3 py-2 rounded-lg">
                                            {s}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Weaknesses */}
                        {selectedResult.weaknesses?.length > 0 && (
                            <div className="mb-5">
                                <p className="text-xs text-gray-400 uppercase font-semibold mb-2">⚠️ Areas to Improve</p>
                                <ul className="space-y-1">
                                    {selectedResult.weaknesses.map((w, i) => (
                                        <li key={i} className="text-sm text-gray-700 bg-red-50 px-3 py-2 rounded-lg">
                                            {w}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {/* Summary */}
                        {selectedResult.summary && (
                            <div className="mb-5">
                                <p className="text-xs text-gray-400 uppercase font-semibold mb-2">📝 Summary</p>
                                <p className="text-sm text-gray-700 bg-gray-50 px-4 py-3 rounded-lg leading-relaxed">
                                    {selectedResult.summary}
                                </p>
                            </div>
                        )}

                        {/* Date */}
                        <p className="text-xs text-gray-300 text-center mt-4">
                            {formatDate(selectedResult.created_at)}
                        </p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dashboard;
