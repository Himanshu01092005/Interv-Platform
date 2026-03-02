import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import ResourceSheet from '../components/ResourceSheet';

const difficultyLabel = { easy: '🟢 Easy', medium: '🟡 Medium', hard: '🔴 Hard (FAANG-level)' };
const difficultyBg = {
    easy: 'bg-green-500/15 border-green-500/30 text-green-300',
    medium: 'bg-yellow-500/15 border-yellow-500/30 text-yellow-300',
    hard: 'bg-red-500/15 border-red-500/30 text-red-300',
};

/**
 * CompanyDetail — Split layout: LEFT side = company info, RIGHT side = practice/test.
 * Works for both on-campus and off-campus companies fetched from MongoDB.
 */
const CompanyDetail = () => {
    const { companyId } = useParams();
    const navigate = useNavigate();
    const { aiEnabled } = useAuth();
    const [company, setCompany] = useState(null);
    const [loading, setLoading] = useState(true);
    const [rightTab, setRightTab] = useState('practice'); // 'practice' | 'overview'

    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/admin/companies/${companyId}/public`)
            .then(res => { setCompany(res.data); setLoading(false); })
            .catch(() => setLoading(false));
    }, [companyId]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--theme-bg)] flex items-center justify-center">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!company) {
        return (
            <div className="min-h-screen bg-[var(--theme-bg)] flex items-center justify-center text-[var(--theme-text-primary)]">
                <div className="text-center">
                    <p className="text-4xl mb-3">🤷</p>
                    <p className="text-[var(--theme-text-secondary)]">Company not found</p>
                    <Link to="/off-campus" className="mt-4 inline-block text-blue-400 hover:text-blue-300">← Back</Link>
                </div>
            </div>
        );
    }

    const handlePracticeInterview = () => {
        const qi = company.quick_interview || {};
        const params = new URLSearchParams({
            role: qi.role || 'backend',
            level: qi.level || 'junior',
            difficulty: qi.difficulty || 'medium',
            duration: '15', useResume: 'true',
        });
        navigate(`/interview/quick?${params}`);
    };

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-primary)]">
            <div className="max-w-7xl mx-auto px-4 py-8">

                {/* Breadcrumb */}
                <Link to="/off-campus" className="text-sm text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)] flex items-center gap-1.5 mb-5">
                    ← All Companies
                </Link>

                {/* ───────────────── SPLIT LAYOUT ───────────────── */}
                <div className="flex flex-col lg:flex-row gap-6">

                    {/* ════════════════════════════════════
                        LEFT — Company Info Panel  (sticky)
                    ════════════════════════════════════ */}
                    <aside className="lg:w-80 xl:w-96 flex-shrink-0">
                        <div className={`bg-gradient-to-br ${company.color || 'from-gray-700/20 to-gray-600/20'} border ${company.border || 'border-[var(--theme-border)]/30'} rounded-2xl p-6 lg:sticky lg:top-6`}>

                            {/* Badge */}
                            {company.badge && (
                                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border border-current/20 ${company.badge_color || 'bg-gray-500/20 text-[var(--theme-text-secondary)]'}`}>
                                    {company.badge}
                                </span>
                            )}

                            {/* Name + icon */}
                            <div className="flex items-center gap-3 mt-4 mb-2">
                                {company.logo ? (
                                    <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center p-3 border border-white/10 shrink-0">
                                        <img src={company.logo} alt={company.name} className="w-full h-full object-contain" />
                                    </div>
                                ) : (
                                    <span className="text-5xl drop-shadow-lg shrink-0">{company.icon || '🏢'}</span>
                                )}
                                <div>
                                    <h1 className="text-2xl font-bold">{company.name}</h1>
                                    <p className="text-sm text-[var(--theme-text-secondary)] mt-0.5">{company.company_type || 'Tech Company'}</p>
                                </div>
                            </div>

                            <p className="text-sm text-[var(--theme-text-secondary)] leading-relaxed mt-3">{company.description}</p>

                            {/* Quick stats */}
                            <div className="mt-4 space-y-2">
                                {company.location && (
                                    <div className="flex items-center gap-2 text-sm text-[var(--theme-text-secondary)]">
                                        <span>📍</span> {company.location}
                                    </div>
                                )}
                                {company.salary && (
                                    <div className="flex items-center gap-2 text-sm text-green-400 font-semibold">
                                        <span>💰</span> {company.salary}
                                    </div>
                                )}
                                {company.difficulty && (
                                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full border ${difficultyBg[company.difficulty] || 'bg-gray-500/10 border-gray-500/30 text-[var(--theme-text-secondary)]'}`}>
                                        🎯 {difficultyLabel[company.difficulty] || company.difficulty}
                                    </span>
                                )}
                            </div>

                            {/* Hiring process steps */}
                            {company.process?.length > 0 && (
                                <div className="mt-5">
                                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--theme-text-muted)] mb-3">Hiring Process</p>
                                    <ol className="space-y-2.5">
                                        {company.process.map((step, i) => (
                                            <li key={i} className="flex gap-3">
                                                <span className="flex-shrink-0 w-5 h-5 bg-blue-600/80 rounded-full flex items-center justify-center text-[10px] font-bold mt-0.5">
                                                    {i + 1}
                                                </span>
                                                <div>
                                                    <p className="text-xs font-semibold text-white">{step.step}</p>
                                                    <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">{step.desc}</p>
                                                </div>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            )}

                            {/* Skills */}
                            {company.skills?.length > 0 && (
                                <div className="mt-5">
                                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--theme-text-muted)] mb-2">Key Skills</p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {company.skills.map((skill, i) => (
                                            <span key={i} className="text-xs px-2.5 py-1 bg-[var(--theme-surface-2)]/60 border border-[var(--theme-border-strong)]/60 rounded-full text-[var(--theme-text-secondary)]">
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Tips */}
                            {company.tips?.length > 0 && (
                                <div className="mt-5">
                                    <p className="text-xs font-bold uppercase tracking-wider text-[var(--theme-text-muted)] mb-2">💡 Insider Tips</p>
                                    <ul className="space-y-1.5">
                                        {company.tips.map((tip, i) => (
                                            <li key={i} className="text-xs text-[var(--theme-text-secondary)] flex gap-2">
                                                <span className="text-yellow-400 flex-shrink-0 mt-0.5">→</span>
                                                {tip}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* CTAs */}
                            <div className="mt-6 space-y-2">
                                {aiEnabled && (
                                    <button
                                        onClick={handlePracticeInterview}
                                        className="w-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-bold py-3 rounded-xl transition-all hover:scale-[1.02] shadow-lg shadow-blue-600/30 cursor-pointer"
                                    >
                                        🎯 Practice AI Interview
                                    </button>
                                )}
                                {company.apply_link && (
                                    <a
                                        href={company.apply_link}
                                        target="_blank" rel="noopener noreferrer"
                                        className="w-full block text-center bg-[var(--theme-surface-2)] hover:bg-gray-700 border border-[var(--theme-border)] text-sm text-white font-semibold py-3 rounded-xl transition-all cursor-pointer"
                                    >
                                        🔗 Apply on {company.name}
                                    </a>
                                )}
                            </div>
                        </div>
                    </aside>

                    {/* ════════════════════════════════════
                        RIGHT — Practice / Resources Panel
                    ════════════════════════════════════ */}
                    <main className="flex-1 min-w-0">
                        {/* Tab bar */}
                        <div className="flex gap-2 mb-5">
                            {[
                                { key: 'practice', label: '📚 Practice Sheet' },
                                { key: 'overview', label: '📋 Tips & Process' },
                            ].map(({ key, label }) => (
                                <button
                                    key={key}
                                    onClick={() => setRightTab(key)}
                                    className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${rightTab === key ? 'bg-white text-gray-900' : 'text-[var(--theme-text-secondary)] hover:text-white bg-[var(--theme-surface-2)]/50 border border-[var(--theme-border-strong)]'
                                        }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {/* Practice Sheet tab */}
                        {rightTab === 'practice' && (
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <div>
                                        <h2 className="text-lg font-bold">Curated Practice Sheet</h2>
                                        <p className="text-sm text-[var(--theme-text-muted)] mt-0.5">Admin-curated resources • links open in LeetCode / GFG</p>
                                    </div>
                                </div>
                                <ResourceSheet companyId={companyId} companyName={company.name} />
                            </div>
                        )}

                        {/* Tips & Process tab (mobile/alternative view) */}
                        {rightTab === 'overview' && (
                            <div className="space-y-6">
                                {company.process?.length > 0 && (
                                    <section>
                                        <h2 className="text-lg font-bold mb-4">📋 Hiring Process</h2>
                                        <div className="space-y-3">
                                            {company.process.map((step, i) => (
                                                <div key={i} className="flex gap-4 bg-[var(--theme-surface-2)]/50 border border-[var(--theme-border-strong)]/50 rounded-xl px-5 py-4">
                                                    <div className="flex-shrink-0 w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold">{i + 1}</div>
                                                    <div>
                                                        <p className="font-semibold text-sm">{step.step}</p>
                                                        <p className="text-sm text-[var(--theme-text-secondary)] mt-0.5">{step.desc}</p>
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </section>
                                )}
                                {company.tips?.length > 0 && (
                                    <section>
                                        <h2 className="text-lg font-bold mb-4">💡 Insider Tips</h2>
                                        <ul className="space-y-2">
                                            {company.tips.map((tip, i) => (
                                                <li key={i} className="flex items-start gap-3 bg-yellow-500/5 border border-yellow-500/20 rounded-xl px-4 py-3 text-sm text-[var(--theme-text-secondary)]">
                                                    <span className="text-yellow-400 mt-0.5">→</span>{tip}
                                                </li>
                                            ))}
                                        </ul>
                                    </section>
                                )}
                                {!company.process?.length && !company.tips?.length && (
                                    <div className="py-12 text-center border border-dashed border-[var(--theme-border-strong)] rounded-2xl">
                                        <p className="text-[var(--theme-text-muted)] text-sm">No details added yet.</p>
                                        <p className="text-gray-600 text-xs mt-1">Admin can add hiring process, skills, and tips via the Admin Panel.</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default CompanyDetail;
