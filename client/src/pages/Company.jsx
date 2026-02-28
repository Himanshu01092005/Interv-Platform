import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Logo.png';
import { SkeletonCard, Skeleton } from '../components/ui/Skeleton';

// Maps round_type to a nice label and emoji
const roundLabels = {
    aptitude: { label: 'Aptitude Test', emoji: '🧠' },
    technical_mcq: { label: 'Technical MCQ', emoji: '💻' },
    dsa: { label: 'DSA Coding Round', emoji: '⚡' },
    ai_interview: { label: 'AI Interview', emoji: '🤖' },
};

const Company = () => {
    const { id } = useParams();
    const { user, token, refreshUser } = useAuth();
    const [company, setCompany] = useState(null);
    const [credits, setCredits] = useState(user?.credits || 0);
    const [payingRoundId, setPayingRoundId] = useState(null);

    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/companies/${id}`)
            .then((res) => {
                setCompany(res.data);
            })
            .catch((err) => {
                console.error('Error fetching company:', err);
            });
    }, [id]);

    // Sync credits from auth context
    useEffect(() => {
        if (user?.credits !== undefined) setCredits(user.credits);
    }, [user]);

    // ===== Razorpay Payment Flow =====
    const handleBuyInterview = async (roundId) => {
        setPayingRoundId(roundId);

        try {
            // Step 1: Create order on your backend
            const { data } = await axios.post(`${import.meta.env.VITE_API_URL}/payments/create-order`, {
                amount: 1,
            }, authHeaders);

            // Step 2: Open Razorpay checkout modal
            const options = {
                key: import.meta.env.VITE_RAZORPAY_KEY_ID,
                amount: data.amount,
                currency: data.currency,
                name: 'Interv Platform',
                description: 'Buy 1 AI Interview Credit',
                order_id: data.order_id,

                // Step 3: On successful payment → verify on backend
                handler: async function (response) {
                    try {
                        const verifyRes = await axios.post(`${import.meta.env.VITE_API_URL}/payments/verify`, {
                            razorpay_order_id: response.razorpay_order_id,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                        }, authHeaders);

                        if (verifyRes.data.verified) {
                            setCredits(verifyRes.data.credits);
                            await refreshUser();
                            alert('🎉 Payment verified! You now have an interview credit.');
                        } else {
                            alert('⚠️ Payment could not be verified. Please contact support.');
                        }
                    } catch (err) {
                        console.error('Verification failed:', err);
                        alert('⚠️ Payment verification failed. Please contact support.');
                    }
                },

                prefill: {
                    name: user?.name || 'Student',
                    email: user?.email || 'student@example.com',
                },
                theme: {
                    color: '#3B82F6',
                },
                modal: {
                    ondismiss: function () {
                        setPayingRoundId(null);
                    },
                },
            };

            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', function (response) {
                console.error('Payment failed:', response.error);
                alert('Payment failed. Please try again.');
            });
            rzp.open();

        } catch (error) {
            console.error('Error creating order:', error);
            alert('Could not initiate payment. Is the server running?');
        }

        setPayingRoundId(null);
    };

    // Loading skeleton
    if (!company) {
        return (
            <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>
                <nav className="sticky top-0 z-40 border-b border-white/[0.06] px-6 h-16 flex items-center gap-4"
                    style={{ background: 'rgba(8,8,15,0.85)', backdropFilter: 'blur(20px)' }}>
                    <img src={Logo} alt="Interv" className="h-7 object-contain" />
                    <div className="flex-1" />
                    <div className="skeleton h-4 w-32 rounded-lg" />
                </nav>
                <div className="max-w-[1200px] mx-auto px-6 py-10 space-y-4">
                    <div className="skeleton h-28 rounded-2xl" />
                    {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>

            {/* ─── Nav ─── */}
            <nav className="sticky top-0 z-40 border-b border-white/[0.06]"
                style={{ background: 'rgba(8,8,15,0.85)', backdropFilter: 'blur(20px)' }}>
                <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center gap-4">
                    <Link to="/"><img src={Logo} alt="Interv" className="h-7 object-contain" /></Link>
                    <span className="text-white/20 text-lg">/</span>
                    <span className="text-gray-400 text-sm font-medium truncate">{company.name}</span>
                </div>
            </nav>

            <div className="max-w-[1200px] mx-auto px-6 py-8">
                {/* Back */}
                <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-white transition-colors mb-6 group">
                    <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Back to Companies
                </Link>

                {/* ─── Company Header ─── */}
                <div className="glass border border-white/[0.08] rounded-2xl p-6 mb-8 flex items-center gap-5 animate-fade-in-up">
                    {/* Icon / Logo */}
                    <div className="w-16 h-16 rounded-2xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-3xl flex-shrink-0">
                        {company.icon || (company.logo ? (
                            <img src={company.logo} alt={company.name} className="w-12 h-12 object-contain" />
                        ) : '🏢')}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h1 className="text-xl font-bold text-white">{company.name}</h1>
                            {!company.is_off_campus && (
                                <span className="text-xs bg-green-500/15 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-full font-medium">🏫 YMCA</span>
                            )}
                        </div>
                        <p className="text-gray-500 text-sm mt-1 leading-relaxed">{company.description}</p>
                    </div>
                    {/* Credits */}
                    <div className="text-center bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-4 py-3 shrink-0">
                        <p className="text-2xl font-bold text-indigo-300">{credits}</p>
                        <p className="text-xs text-indigo-500 font-medium">Credits</p>
                    </div>
                </div>

                {/* Roadmap Title */}
                <h2 className="text-lg font-bold text-white mb-6">Interview Roadmap</h2>

                {/* ─── On-Campus Info Panel ─── */}
                {(company.ctc_package || company.cutoff_cgpa || company.visit_month || company.roles_offered?.length > 0 || company.cutoff_branches?.length > 0 || company.bond || company.work_mode || company.senior_tips?.length > 0) && (
                    <div className="mb-8 space-y-5">
                        {/* Quick stats row */}
                        {(company.ctc_package || company.cutoff_cgpa || company.visit_month || company.work_mode || company.bond) && (
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                                {company.ctc_package && (
                                    <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-center">
                                        <p className="text-lg">💰</p>
                                        <p className="text-xs text-gray-500 mt-0.5">CTC Package</p>
                                        <p className="text-sm font-bold text-green-400 mt-0.5">{company.ctc_package}</p>
                                    </div>
                                )}
                                {company.cutoff_cgpa && (
                                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-center">
                                        <p className="text-lg">📊</p>
                                        <p className="text-xs text-gray-500 mt-0.5">Min CGPA</p>
                                        <p className="text-sm font-bold text-blue-400 mt-0.5">{company.cutoff_cgpa}</p>
                                    </div>
                                )}
                                {(company.visit_month || company.visit_year) && (
                                    <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3 text-center">
                                        <p className="text-lg">📅</p>
                                        <p className="text-xs text-gray-500 mt-0.5">Visits YMCA</p>
                                        <p className="text-sm font-bold text-purple-400 mt-0.5">
                                            {[company.visit_month, company.visit_year].filter(Boolean).join(' ')}
                                        </p>
                                    </div>
                                )}
                                {company.work_mode && (
                                    <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 text-center">
                                        <p className="text-lg">🏢</p>
                                        <p className="text-xs text-gray-500 mt-0.5">Work Mode</p>
                                        <p className="text-sm font-bold text-orange-400 mt-0.5">{company.work_mode}</p>
                                    </div>
                                )}
                                {company.bond && (
                                    <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
                                        <p className="text-lg">📋</p>
                                        <p className="text-xs text-gray-500 mt-0.5">Bond</p>
                                        <p className="text-sm font-bold text-red-400 mt-0.5">{company.bond}</p>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Roles + Branches */}
                        <div className="flex flex-wrap gap-4">
                            {company.roles_offered?.length > 0 && (
                                <div className="flex-1 min-w-48">
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">💼 Roles Offered</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {company.roles_offered.map((role, i) => (
                                            <span key={i} className="text-sm px-3 py-1 bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 rounded-full font-medium">{role}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {company.cutoff_branches?.length > 0 && (
                                <div className="flex-1 min-w-48">
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">🎓 Eligible Branches</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {company.cutoff_branches.map((branch, i) => (
                                            <span key={i} className="text-sm px-3 py-1 bg-white/[0.07] text-gray-300 border border-white/[0.08] rounded-full">{branch}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Senior Tips */}
                        {company.senior_tips?.length > 0 && (
                            <div className="bg-yellow-500/[0.08] border border-yellow-500/20 rounded-xl p-5">
                                <h3 className="font-bold text-yellow-300 mb-3 flex items-center gap-2">
                                    <span>💡</span> Senior Tips & Experiences
                                </h3>
                                <ul className="space-y-2">
                                    {company.senior_tips.map((tip, i) => (
                                        <li key={i} className="flex items-start gap-2.5 text-sm text-gray-400">
                                            <span className="text-yellow-500 flex-shrink-0 mt-0.5">→</span>
                                            {tip}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                )}

                {/* Timeline */}
                <div className="relative">
                    {company.rounds.map((round, index) => {
                        const info = roundLabels[round.round_type] || { label: round.round_type, emoji: '📋' };
                        const isLast = index === company.rounds.length - 1;
                        const isAIRound = round.round_type === 'ai_interview';
                        const needsPayment = isAIRound && credits <= 0;

                        return (
                            <div key={round._id} className="flex gap-4">
                                {/* Left side: Circle + Vertical Line */}
                                <div className="flex flex-col items-center">
                                    <div className="w-10 h-10 rounded-full gradient-brand flex items-center justify-center text-white text-lg shrink-0 shadow-lg shadow-indigo-500/30">
                                        {info.emoji}
                                    </div>
                                    {!isLast && <div className="w-0.5 bg-white/[0.07] flex-1 min-h-8 mt-1"></div>}
                                </div>

                                {/* Right side: Round Card */}
                                <div className={`glass border border-white/[0.08] rounded-2xl p-5 flex-1 hover:border-white/[0.15] transition-colors ${!isLast ? 'mb-4' : ''}`}>
                                    <div className="flex items-center justify-between mb-3">
                                        <div>
                                            <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wide">Round {round.round_order}</span>
                                            <h3 className="text-base font-bold text-white mt-0.5">{info.label}</h3>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            {/* Pay button for AI Interview rounds with no credits */}
                                            {needsPayment && (
                                                <button
                                                    onClick={() => handleBuyInterview(round._id)}
                                                    disabled={payingRoundId === round._id}
                                                    className="text-sm bg-gradient-to-r from-orange-500 to-red-500 text-white px-4 py-1.5 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all font-semibold shadow-md shadow-orange-500/30 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                                                >
                                                    {payingRoundId === round._id ? (
                                                        <>
                                                            <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                                                            </svg>
                                                            Processing...
                                                        </>
                                                    ) : (
                                                        '💳 Buy 1 Interview — ₹9'
                                                    )}
                                                </button>
                                            )}

                                            {/* View Details button — for AI rounds, only show if they have credits */}
                                            {(!isAIRound || !needsPayment) && (
                                                <Link
                                                    to={`/company/${id}/round/${round._id}`}
                                                    className="text-sm bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 px-3 py-1.5 rounded-lg hover:bg-indigo-500/25 transition-colors font-medium"
                                                >
                                                    {isAIRound ? '🎤 Start AI Interview →' : 'View Details →'}
                                                </Link>
                                            )}
                                        </div>
                                    </div>

                                    {/* Lock message for unpaid AI rounds */}
                                    {needsPayment && (
                                        <p className="text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 rounded-lg px-3 py-2 mb-3">
                                            🔒 Purchase a credit to unlock the AI Interview round
                                        </p>
                                    )}

                                    {/* Resources */}
                                    {round.resources.length > 0 && (
                                        <div>
                                            <p className="text-xs text-gray-600 uppercase font-semibold mb-2 tracking-wide">Resources</p>
                                            <ul className="space-y-1">
                                                {round.resources.map((res, i) => (
                                                    <li key={i}>
                                                        <a
                                                            href={res.link}
                                                            target="_blank"
                                                            rel="noreferrer"
                                                            className="text-sm text-gray-500 hover:text-indigo-300 transition-colors"
                                                        >
                                                            📄 {res.title}
                                                        </a>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default Company;
