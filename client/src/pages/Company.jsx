import { Link, useParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Pokecut_1772436376369.png';
import { SkeletonCard, Skeleton } from '../components/ui/Skeleton';
import { Bookmark, Share2 } from 'lucide-react';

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
    const [experiences, setExperiences] = useState([]);
    const [credits, setCredits] = useState(user?.credits || 0);
    const [payingRoundId, setPayingRoundId] = useState(null);
    const [openExpId, setOpenExpId] = useState(null); // the ID of the experience currently expanded
    const [openRoundId, setOpenRoundId] = useState(null); // the ID of the roadmap round currently expanded
    const [isRoadmapOpen, setIsRoadmapOpen] = useState(false); // Whether the whole Interview Roadmap section is expanded
    const [isFollowLoading, setIsFollowLoading] = useState(false);

    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

    // Check if the user is following this company
    const isFollowing = user?.followed_companies?.some(c => (c._id || c) === company?._id);

    const handleFollow = async () => {
        if (!user) return alert('Please log in to follow companies.');
        setIsFollowLoading(true);
        try {
            if (isFollowing) {
                await axios.delete(`${import.meta.env.VITE_API_URL}/auth/follow/${company._id}`, authHeaders);
            } else {
                await axios.post(`${import.meta.env.VITE_API_URL}/auth/follow/${company._id}`, {}, authHeaders);
            }
            await refreshUser(); // Fetch updated user data after follow/unfollow
        } catch (err) {
            console.error('Error toggling follow:', err);
            alert('Could not update follow status.');
        } finally {
            setIsFollowLoading(false);
        }
    };

    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/companies/${id}`)
            .then((res) => {
                // Determine if backend returned new struct {company, experiences} or old flat company
                if (res.data.company) {
                    setCompany(res.data.company);
                    setExperiences(res.data.experiences || []);
                } else {
                    setCompany(res.data);
                }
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

    if (!company) {
        return (
            <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-primary)]">
                <header className="sticky top-0 z-40 w-full glass border-b border-[var(--theme-border)]">
                    <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center gap-4">
                        <div className="flex items-center gap-3 p-1">
                            <div className="flex items-center justify-center bg-[var(--theme-surface-2)] rounded-lg">
                                <img alt="Logo" className="w-8 h-8 object-contain" src={Logo} />
                            </div>
                            <span className="font-bold text-lg tracking-[0.5px] text-[var(--theme-text-primary)]">INTERV</span>
                        </div>
                        <div className="h-5 w-px bg-[var(--theme-border)] mx-2"></div>
                        <div className="skeleton h-4 w-32 rounded-lg" />
                    </div>
                </header>
                <div className="max-w-[1200px] mx-auto px-6 py-10 space-y-4">
                    <div className="skeleton h-28 rounded-2xl" />
                    {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-primary)]">

            {/* ─── Header ─── */}
            <header className="sticky top-0 z-40 w-full glass border-b border-[var(--theme-border)]">
                <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center gap-4">
                    <Link to="/" className="flex items-center gap-3 cursor-pointer p-1 group">
                        <div className="flex items-center justify-center bg-[var(--theme-surface-2)] rounded-lg group-hover:bg-[var(--theme-surface-strong)] transition-colors">
                            <img alt="Logo" className="w-8 h-8 object-contain" src={Logo} />
                        </div>
                        <span className="font-bold text-lg tracking-[0.5px] text-[var(--theme-text-primary)] group-hover:text-indigo-400 transition-colors">INTERV</span>
                    </Link>
                    <div className="h-5 w-px bg-[var(--theme-border)] mx-2"></div>
                    <span className="text-sm font-semibold text-[var(--theme-text-secondary)] flex items-center gap-2 truncate">
                        {company.is_off_campus ? '🌍' : '🏫'} {company.name}
                    </span>
                </div>
            </header>

            <div className="max-w-[1200px] mx-auto px-6 py-8">
                {/* Back */}
                <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-[var(--theme-text-muted)] hover:text-[var(--theme-text-primary)] transition-colors mb-6 group">
                    <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Back to Companies
                </Link>

                {/* ─── Company Header ─── */}
                <div className="glass border border-[var(--theme-border)] rounded-2xl p-6 mb-8 flex items-center gap-5 animate-fade-in-up">
                    {/* Icon / Logo */}
                    <div className="w-16 h-16 rounded-2xl bg-[var(--theme-surface)] border border-[var(--theme-border)] flex items-center justify-center text-3xl flex-shrink-0">
                        {company.icon || (company.logo ? (
                            <img src={company.logo} alt={company.name} className="w-12 h-12 object-contain" />
                        ) : '🏢')}
                    </div>
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <h1 className="text-xl font-bold text-[var(--theme-text-primary)]">{company.name}</h1>
                            {!company.is_off_campus && (
                                <span className="text-xs bg-green-500/15 text-green-400 border border-green-500/20 px-2 py-0.5 rounded-full font-medium">🏫 YMCA</span>
                            )}
                        </div>
                        <p className="text-[var(--theme-text-muted)] text-sm mt-1 leading-relaxed max-w-2xl">{company.description}</p>

                        <div className="flex flex-wrap gap-4 mt-5">
                            <button
                                onClick={handleFollow}
                                disabled={isFollowLoading}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all shadow-lg ${isFollowing ? 'bg-[var(--theme-surface-2)] text-[var(--theme-text-primary)] border border-[var(--theme-border)]' : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/25'} disabled:opacity-50`}
                            >
                                <Bookmark className={`w-5 h-5 ${isFollowing ? 'fill-current text-indigo-400' : ''}`} />
                                {isFollowing ? 'Following' : 'Follow Company'}
                            </button>
                            <button className="flex items-center gap-2 bg-[var(--theme-surface-2)] border border-[var(--theme-border)] hover:border-indigo-500/50 text-[var(--theme-text-primary)] px-6 py-2.5 rounded-xl font-semibold text-sm transition-all group">
                                <Share2 className="w-5 h-5 text-[var(--theme-text-secondary)] group-hover:text-[var(--theme-text-primary)] transition-colors shrink-0" />
                                Share
                            </button>
                        </div>
                    </div>
                    {/* Credits */}
                    <div className="text-center bg-indigo-500/10 border border-indigo-500/20 rounded-xl px-4 py-3 shrink-0">
                        <p className="text-2xl font-bold text-indigo-300">{credits}</p>
                        <p className="text-xs text-indigo-500 font-medium">Credits</p>
                    </div>
                </div>

                {/* ─── Interview Roadmap & On-Campus Info Section ─── */}
                <div className="glass border border-[var(--theme-border)] rounded-2xl overflow-hidden mb-12 hover:border-white/[0.15] transition-colors shadow-lg shadow-sm">
                    <div
                        className="p-5 flex items-center justify-between cursor-pointer group bg-[var(--theme-surface)]/50"
                        onClick={() => setIsRoadmapOpen(!isRoadmapOpen)}
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xl">🗺️</div>
                            <div>
                                <h2 className="text-lg font-bold text-[var(--theme-text-primary)] group-hover:text-indigo-300 transition-colors">Interview Roadmap & Details</h2>
                                <p className="text-xs text-[var(--theme-text-muted)] font-medium">Click to view company info, stats, and selection process</p>
                            </div>
                        </div>
                        <div className={`w-8 h-8 rounded-full border border-[var(--theme-border)] flex items-center justify-center text-[var(--theme-text-secondary)] transition-transform duration-300 ${isRoadmapOpen ? 'rotate-180 bg-[var(--theme-surface)] text-[var(--theme-text-primary)]' : 'bg-transparent group-hover:bg-[var(--theme-surface)]/70'}`}>
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                        </div>
                    </div>

                    {isRoadmapOpen && (
                        <div className="p-6 border-t border-[var(--theme-border)] bg-[var(--theme-surface-2)]/30 animate-fade-in-up">

                            {/* ─── On-Campus Info Panel ─── */}
                            {(company.ctc_package || company.cutoff_cgpa || company.visit_month || company.roles_offered?.length > 0 || company.cutoff_branches?.length > 0 || company.bond || company.work_mode || company.senior_tips?.length > 0) && (
                                <div className="mb-8 space-y-5">
                                    {/* Quick stats row */}
                                    {(company.ctc_package || company.cutoff_cgpa || company.visit_month || company.work_mode || company.bond) && (
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                                            {company.ctc_package && (
                                                <div className="bg-green-500/10 border border-green-500/20 rounded-xl p-3 text-center">
                                                    <p className="text-lg">💰</p>
                                                    <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">CTC Package</p>
                                                    <p className="text-sm font-bold text-green-400 mt-0.5">{company.ctc_package}</p>
                                                </div>
                                            )}
                                            {company.cutoff_cgpa && (
                                                <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3 text-center">
                                                    <p className="text-lg">📊</p>
                                                    <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">Min CGPA</p>
                                                    <p className="text-sm font-bold text-blue-400 mt-0.5">{company.cutoff_cgpa}</p>
                                                </div>
                                            )}
                                            {(company.visit_month || company.visit_year) && (
                                                <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-3 text-center">
                                                    <p className="text-lg">📅</p>
                                                    <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">Visits YMCA</p>
                                                    <p className="text-sm font-bold text-purple-400 mt-0.5">
                                                        {[company.visit_month, company.visit_year].filter(Boolean).join(' ')}
                                                    </p>
                                                </div>
                                            )}
                                            {company.work_mode && (
                                                <div className="bg-orange-500/10 border border-orange-500/20 rounded-xl p-3 text-center">
                                                    <p className="text-lg">🏢</p>
                                                    <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">Work Mode</p>
                                                    <p className="text-sm font-bold text-orange-400 mt-0.5">{company.work_mode}</p>
                                                </div>
                                            )}
                                            {company.bond && (
                                                <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3 text-center">
                                                    <p className="text-lg">📋</p>
                                                    <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">Bond</p>
                                                    <p className="text-sm font-bold text-red-400 mt-0.5">{company.bond}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {/* Roles + Branches */}
                                    <div className="flex flex-wrap gap-4">
                                        {company.roles_offered?.length > 0 && (
                                            <div className="flex-1 min-w-48">
                                                <p className="text-xs font-semibold text-[var(--theme-text-muted)] uppercase tracking-wider mb-2">💼 Roles Offered</p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {company.roles_offered.map((role, i) => (
                                                        <span key={i} className="text-sm px-3 py-1 bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 rounded-full font-medium">{role}</span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                        {company.cutoff_branches?.length > 0 && (
                                            <div className="flex-1 min-w-48">
                                                <p className="text-xs font-semibold text-[var(--theme-text-muted)] uppercase tracking-wider mb-2">🎓 Eligible Branches</p>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {company.cutoff_branches.map((branch, i) => (
                                                        <span key={i} className="text-sm px-3 py-1 bg-white/[0.07] text-[var(--theme-text-secondary)] border border-[var(--theme-border)] rounded-full">{branch}</span>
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
                                                    <li key={i} className="flex items-start gap-2.5 text-sm text-[var(--theme-text-secondary)]">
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
                                                <div className="w-10 h-10 rounded-full gradient-brand flex items-center justify-center text-[var(--theme-text-primary)] text-lg shrink-0 shadow-lg shadow-indigo-500/30">
                                                    {info.emoji}
                                                </div>
                                                {!isLast && <div className="w-0.5 bg-white/[0.07] flex-1 min-h-8 mt-1"></div>}
                                            </div>

                                            {/* Right side: Expandable Round Card */}
                                            <div className={`glass border border-[var(--theme-border)] rounded-2xl overflow-hidden transition-all duration-300 flex-1 ${openRoundId === round._id ? 'border-indigo-500/30 shadow-lg shadow-indigo-500/10' : 'hover:border-white/[0.15]'} ${!isLast ? 'mb-4' : ''}`}>

                                                {/* Header (Always Visible) */}
                                                <div
                                                    className="p-5 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
                                                    onClick={() => setOpenRoundId(openRoundId === round._id ? null : round._id)}
                                                >
                                                    <div>
                                                        <div className="flex items-center gap-2.5 mb-1">
                                                            <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wide">Round {round.round_order}</span>
                                                        </div>
                                                        <h3 className="text-lg font-bold text-[var(--theme-text-primary)] group-hover:text-indigo-300 transition-colors">{info.label}</h3>
                                                    </div>

                                                    <div className="flex items-center gap-4 shrink-0">
                                                        {/* Quick status indicators on closed card */}
                                                        {needsPayment && openRoundId !== round._id && (
                                                            <span className="text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 rounded-full px-2 py-0.5">🔒 Locked</span>
                                                        )}
                                                        {round.resources?.length > 0 && openRoundId !== round._id && (
                                                            <span className="text-xs text-[var(--theme-text-secondary)]">📚 {round.resources.length} prep files</span>
                                                        )}

                                                        <div className={`w-8 h-8 rounded-full border border-[var(--theme-border)] flex items-center justify-center text-[var(--theme-text-secondary)] transition-transform duration-300 ${openRoundId === round._id ? 'rotate-180 bg-[var(--theme-surface)] text-[var(--theme-text-primary)]' : 'bg-transparent group-hover:bg-[var(--theme-surface)]/70'}`}>
                                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Expanded Body */}
                                                {openRoundId === round._id && (
                                                    <div className="p-6 border-t border-[var(--theme-border)] bg-[var(--theme-surface-2)]/30 space-y-6 animate-fade-in-up">

                                                        {/* Action Buttons & Lock Message */}
                                                        <div className="flex flex-col gap-3">
                                                            {needsPayment && (
                                                                <p className="text-xs text-orange-400 bg-orange-500/10 border border-orange-500/20 rounded-lg px-3 py-2">
                                                                    🔒 Purchase a credit to unlock the AI Interview round
                                                                </p>
                                                            )}

                                                            <div className="flex items-center gap-3 flex-wrap">
                                                                {needsPayment && (
                                                                    <button
                                                                        onClick={() => handleBuyInterview(round._id)}
                                                                        disabled={payingRoundId === round._id}
                                                                        className="text-sm bg-gradient-to-r from-orange-500 to-red-500 text-[var(--theme-text-primary)] px-5 py-2 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all font-semibold shadow-md shadow-orange-500/30 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                                                    >
                                                                        {payingRoundId === round._id ? (
                                                                            <>
                                                                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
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

                                                                {(!isAIRound || !needsPayment) && (
                                                                    <Link
                                                                        to={`/company/${id}/round/${round._id}`}
                                                                        className="text-sm bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 px-5 py-2 rounded-lg hover:bg-indigo-500/25 transition-colors font-semibold flex items-center gap-2"
                                                                    >
                                                                        {isAIRound ? '🎤 Start AI Interview →' : 'View Details →'}
                                                                    </Link>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Resources */}
                                                        {round.resources.length > 0 && (
                                                            <div className="pt-4 border-t border-white/[0.05]">
                                                                <p className="text-xs text-[var(--theme-text-muted)] font-bold uppercase tracking-wider mb-3">Preparation Resources</p>
                                                                <ul className="space-y-2">
                                                                    {round.resources.map((res, i) => (
                                                                        <li key={i}>
                                                                            <a
                                                                                href={res.link}
                                                                                target="_blank"
                                                                                rel="noreferrer"
                                                                                className="flex items-center gap-2 text-sm text-[var(--theme-text-secondary)] hover:text-indigo-300 transition-colors bg-[var(--theme-surface)]/50 p-2.5 rounded-lg border border-transparent hover:border-white/[0.05]"
                                                                            >
                                                                                <span className="text-[var(--theme-text-muted)]">📄</span> {res.title}
                                                                            </a>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* ─── Student Experiences Section ─── */}
                {experiences.length > 0 && (
                    <div className="mt-16">
                        <div className="flex items-center gap-2 mb-6">
                            <h2 className="text-xl font-bold text-[var(--theme-text-primary)]">Student Interview Experiences</h2>
                            <span className="bg-blue-500/20 text-blue-400 text-xs px-2 py-0.5 rounded-full font-bold">{experiences.length}</span>
                        </div>

                        <div className="space-y-4">
                            {experiences.map((exp) => (
                                <div key={exp._id} className="glass border border-[var(--theme-border)] rounded-2xl overflow-hidden hover:border-white/[0.15] transition-colors">

                                    {/* Header (Always Visible) */}
                                    <div
                                        className="p-5 cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4"
                                        onClick={() => setOpenExpId(openExpId === exp._id ? null : exp._id)}
                                    >
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="text-lg font-bold text-[var(--theme-text-primary)]">{exp.role}</h3>
                                                <span className="bg-[var(--theme-surface-2)] text-[var(--theme-text-secondary)] text-xs px-2 py-0.5 rounded font-medium">{exp.type}</span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-3 text-sm text-[var(--theme-text-secondary)]">
                                                {exp.pass_out_year && <span>🎓 Batch {exp.pass_out_year}</span>}
                                                {exp.branch && <span>• {exp.branch}</span>}
                                                {exp.location && <span>• 📍 {exp.location}</span>}
                                                {exp.stipend_or_ctc && <span className="text-green-400 font-medium">• 💰 {exp.stipend_or_ctc}</span>}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4 shrink-0">
                                            {exp.difficultyLevel && (
                                                <div className="flex flex-col items-end">
                                                    <div className="flex gap-0.5">
                                                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(level => (
                                                            <div key={level} className={`w-1.5 h-3 rounded-full ${level <= exp.difficultyLevel ? (exp.difficultyLevel > 7 ? 'bg-red-400' : exp.difficultyLevel > 4 ? 'bg-yellow-400' : 'bg-green-400') : 'bg-gray-700'}`}></div>
                                                        ))}
                                                    </div>
                                                    <span className="text-xs text-[var(--theme-text-muted)] mt-1">Difficulty: {exp.difficultyLevel}/10</span>
                                                </div>
                                            )}
                                            <div className="w-8 h-8 rounded-full bg-[var(--theme-surface)] flex items-center justify-center text-[var(--theme-text-secondary)]">
                                                {openExpId === exp._id ? '▲' : '▼'}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Expanded Body (AI Parsed Data) */}
                                    {openExpId === exp._id && exp.details && (
                                        <div className="p-6 border-t border-[var(--theme-border)] bg-[var(--theme-surface-2)]/30 space-y-8 animate-fade-in-up">

                                            {/* Round Breakdown */}
                                            {exp.details.round_breakdown?.length > 0 && (
                                                <div>
                                                    <h4 className="text-indigo-400 font-semibold mb-3 flex items-center gap-2"><span>🔄</span> Round-by-Round Breakdown</h4>
                                                    <div className="space-y-3">
                                                        {exp.details.round_breakdown.map((round, idx) => (
                                                            <div key={idx} className="bg-[var(--theme-surface)]/70 border border-white/[0.05] p-4 rounded-xl">
                                                                <p className="font-bold text-[var(--theme-text-primary)] mb-1">{round.round_name}</p>
                                                                <p className="text-sm text-[var(--theme-text-secondary)] leading-relaxed">{round.description}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Technical & HR Questions */}
                                            <div className="grid md:grid-cols-2 gap-6">
                                                {exp.details.technical_questions?.length > 0 && (
                                                    <div>
                                                        <h4 className="text-orange-400 font-semibold mb-3 flex items-center gap-2"><span>💻</span> Technical Questions</h4>
                                                        <ul className="space-y-2">
                                                            {exp.details.technical_questions.map((q, i) => (
                                                                <li key={i} className="flex gap-2 text-sm text-[var(--theme-text-secondary)]">
                                                                    <span className="text-orange-500/50 mt-0.5">•</span> <span>{q}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                                {exp.details.hr_questions?.length > 0 && (
                                                    <div>
                                                        <h4 className="text-pink-400 font-semibold mb-3 flex items-center gap-2"><span>🗣️</span> HR / Behavioral</h4>
                                                        <ul className="space-y-2">
                                                            {exp.details.hr_questions.map((q, i) => (
                                                                <li key={i} className="flex gap-2 text-sm text-[var(--theme-text-secondary)]">
                                                                    <span className="text-pink-500/50 mt-0.5">•</span> <span>{q}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Project Focus & Pro Tip */}
                                            <div className="grid md:grid-cols-2 gap-6">
                                                {exp.details.project_focus && (
                                                    <div className="bg-emerald-500/[0.05] border border-emerald-500/10 p-4 rounded-xl">
                                                        <h4 className="text-emerald-400 font-semibold mb-2 flex items-center gap-2"><span>⚒️</span> Project Focus</h4>
                                                        <p className="text-sm text-[var(--theme-text-secondary)] leading-relaxed">{exp.details.project_focus}</p>
                                                    </div>
                                                )}
                                                {exp.pro_tip && (
                                                    <div className="bg-yellow-500/[0.05] border border-yellow-500/10 p-4 rounded-xl">
                                                        <h4 className="text-yellow-400 font-semibold mb-2 flex items-center gap-2"><span>💡</span> Candidate's Pro-Tip</h4>
                                                        <p className="text-sm text-[var(--theme-text-secondary)] leading-relaxed italic">"{exp.pro_tip}"</p>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Footer Info */}
                                            {exp.resources_used && (
                                                <div className="pt-4 border-t border-white/[0.05] mt-6">
                                                    <p className="text-xs text-[var(--theme-text-muted)] font-medium">📚 <strong className="text-[var(--theme-text-secondary)]">Preparation Resources:</strong> {exp.resources_used}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Company;
