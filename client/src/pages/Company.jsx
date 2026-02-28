import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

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
        axios.get(`http://localhost:5000/api/companies/${id}`)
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
            const { data } = await axios.post('http://localhost:5000/api/payments/create-order', {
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
                        const verifyRes = await axios.post('http://localhost:5000/api/payments/verify', {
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

    // Show loading while data is being fetched
    if (!company) {
        return <p className="p-6 text-gray-500">Loading company...</p>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 pr-72">
            {/* Back link */}
            <Link to="/" className="text-blue-500 hover:text-blue-700 text-sm mb-6 inline-block">
                ← Back to Home
            </Link>

            {/* Company Header */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8 flex items-center gap-6">
                <img
                    src={company.logo}
                    alt={company.name}
                    className="w-20 h-20 object-contain bg-gray-100 rounded-lg p-2"
                />
                <div className="flex-1">
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-gray-800">{company.name}</h1>
                        {company.visiting_ymca && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                                Visiting YMCA
                            </span>
                        )}
                    </div>
                    <p className="text-gray-500 mt-2 leading-relaxed">{company.description}</p>
                </div>

                {/* Credits Badge */}
                <div className="text-center bg-blue-50 rounded-xl px-4 py-3 shrink-0">
                    <p className="text-2xl font-bold text-blue-600">{credits}</p>
                    <p className="text-xs text-blue-400 font-medium">Interview Credits</p>
                </div>
            </div>

            {/* Roadmap Title */}
            <h2 className="text-xl font-bold text-gray-800 mb-6">Interview Roadmap</h2>

            {/* ─── On-Campus Info Panel ─── */}
            {(company.ctc_package || company.cutoff_cgpa || company.visit_month || company.roles_offered?.length > 0 || company.cutoff_branches?.length > 0 || company.bond || company.work_mode || company.senior_tips?.length > 0) && (
                <div className="mb-8 space-y-5">
                    {/* Quick stats row */}
                    {(company.ctc_package || company.cutoff_cgpa || company.visit_month || company.work_mode || company.bond) && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
                            {company.ctc_package && (
                                <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-center">
                                    <p className="text-lg">💰</p>
                                    <p className="text-xs text-gray-500 mt-0.5">CTC Package</p>
                                    <p className="text-sm font-bold text-green-700 mt-0.5">{company.ctc_package}</p>
                                </div>
                            )}
                            {company.cutoff_cgpa && (
                                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-center">
                                    <p className="text-lg">📊</p>
                                    <p className="text-xs text-gray-500 mt-0.5">Min CGPA</p>
                                    <p className="text-sm font-bold text-blue-700 mt-0.5">{company.cutoff_cgpa}</p>
                                </div>
                            )}
                            {(company.visit_month || company.visit_year) && (
                                <div className="bg-purple-50 border border-purple-200 rounded-xl p-3 text-center">
                                    <p className="text-lg">📅</p>
                                    <p className="text-xs text-gray-500 mt-0.5">Visits YMCA</p>
                                    <p className="text-sm font-bold text-purple-700 mt-0.5">
                                        {[company.visit_month, company.visit_year].filter(Boolean).join(' ')}
                                    </p>
                                </div>
                            )}
                            {company.work_mode && (
                                <div className="bg-orange-50 border border-orange-200 rounded-xl p-3 text-center">
                                    <p className="text-lg">🏢</p>
                                    <p className="text-xs text-gray-500 mt-0.5">Work Mode</p>
                                    <p className="text-sm font-bold text-orange-700 mt-0.5">{company.work_mode}</p>
                                </div>
                            )}
                            {company.bond && (
                                <div className="bg-red-50 border border-red-200 rounded-xl p-3 text-center">
                                    <p className="text-lg">📋</p>
                                    <p className="text-xs text-gray-500 mt-0.5">Bond</p>
                                    <p className="text-sm font-bold text-red-700 mt-0.5">{company.bond}</p>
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
                                        <span key={i} className="text-sm px-3 py-1 bg-blue-100 text-blue-800 rounded-full font-medium">{role}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                        {company.cutoff_branches?.length > 0 && (
                            <div className="flex-1 min-w-48">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">🎓 Eligible Branches</p>
                                <div className="flex flex-wrap gap-1.5">
                                    {company.cutoff_branches.map((branch, i) => (
                                        <span key={i} className="text-sm px-3 py-1 bg-gray-100 text-gray-700 rounded-full">{branch}</span>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Senior Tips */}
                    {company.senior_tips?.length > 0 && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-5">
                            <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                                <span>💡</span> Senior Tips & Experiences
                            </h3>
                            <ul className="space-y-2">
                                {company.senior_tips.map((tip, i) => (
                                    <li key={i} className="flex items-start gap-2.5 text-sm text-gray-700">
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
                                {/* Circle */}
                                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white text-lg shrink-0">
                                    {info.emoji}
                                </div>
                                {/* Vertical Connector Line */}
                                {!isLast && <div className="w-0.5 bg-blue-200 flex-1 min-h-8"></div>}
                            </div>

                            {/* Right side: Round Card */}
                            <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex-1 ${!isLast ? 'mb-6' : ''}`}>
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <span className="text-xs text-blue-500 font-semibold uppercase">
                                            Round {round.round_order}
                                        </span>
                                        <h3 className="text-lg font-bold text-gray-800">{info.label}</h3>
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
                                                className="text-sm bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                                            >
                                                {isAIRound ? '🎤 Start AI Interview →' : 'View Details →'}
                                            </Link>
                                        )}
                                    </div>
                                </div>

                                {/* Lock message for unpaid AI rounds */}
                                {needsPayment && (
                                    <p className="text-xs text-orange-500 bg-orange-50 rounded-lg px-3 py-2 mb-3">
                                        🔒 Purchase an interview credit to unlock the AI Interview round
                                    </p>
                                )}

                                {/* Resources */}
                                {round.resources.length > 0 && (
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-semibold mb-2">Resources</p>
                                        <ul className="space-y-1">
                                            {round.resources.map((res, i) => (
                                                <li key={i}>
                                                    <a
                                                        href={res.link}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-sm text-gray-600 hover:text-blue-500 transition-colors"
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
    );
};

export default Company;
