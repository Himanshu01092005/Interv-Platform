import { useParams, Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { COMPANIES } from '../data/offCampusCompanies';
import ResourceSheet from '../components/ResourceSheet';

const difficultyLabel = { easy: '🟢 Easy', medium: '🟡 Medium', hard: '🔴 Hard (FAANG-level)' };

const CompanyDetail = () => {
    const { companyId } = useParams();
    const navigate = useNavigate();
    const company = COMPANIES.find(c => c.id === companyId);
    const [tab, setTab] = useState('overview');

    if (!company) {
        return (
            <div className="min-h-screen bg-gray-950 flex items-center justify-center text-white">
                <div className="text-center">
                    <p className="text-4xl mb-3">🤷</p>
                    <p className="text-gray-400">Company not found</p>
                    <Link to="/off-campus" className="mt-4 inline-block text-blue-400 hover:text-blue-300">
                        ← Back to companies
                    </Link>
                </div>
            </div>
        );
    }

    const handlePractice = () => {
        const { role, level, difficulty } = company.quickInterview;
        const params = new URLSearchParams({ role, level, difficulty, duration: '15', useResume: 'true' });
        navigate(`/interview/quick?${params}`);
    };

    return (
        <div className="min-h-screen bg-gray-950 text-white px-4 py-10">
            <div className="max-w-3xl mx-auto">

                {/* Breadcrumb */}
                <Link to="/off-campus" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
                    ← All Companies
                </Link>

                {/* Hero */}
                <div className={`mt-5 bg-gradient-to-br ${company.color} border ${company.border} rounded-2xl p-8`}>
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${company.badgeColor}`}>
                        {company.badge}
                    </span>
                    <div className="flex items-center gap-4 mt-4">
                        <span className="text-5xl">{company.icon}</span>
                        <div>
                            <h1 className="text-3xl font-bold">{company.name}</h1>
                            <p className="text-gray-400 text-sm mt-0.5">{company.type} • {company.location}</p>
                        </div>
                    </div>
                    <p className="mt-4 text-gray-300">{company.description}</p>

                    <div className="flex flex-wrap gap-3 mt-5">
                        <span className="px-4 py-2 bg-green-500/20 border border-green-500/30 rounded-xl text-green-400 text-sm font-semibold">
                            💰 {company.salary}
                        </span>
                        <span className="px-4 py-2 bg-gray-800/60 border border-gray-600/40 rounded-xl text-gray-300 text-sm">
                            🎯 {difficultyLabel[company.difficulty]}
                        </span>
                    </div>

                    {/* Tab switcher — inside hero card */}
                    <div className="flex gap-2 mt-6">
                        {[
                            { key: 'overview', label: '📋 Overview' },
                            { key: 'practice', label: '📚 Practice Sheet' },
                        ].map(({ key, label }) => (
                            <button
                                key={key}
                                onClick={() => setTab(key)}
                                className={`px-5 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${tab === key
                                        ? 'bg-white text-gray-900'
                                        : 'text-gray-300 hover:text-white hover:bg-white/10'
                                    }`}
                            >
                                {label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ===== TAB: Overview ===== */}
                {tab === 'overview' && (
                    <>
                        {/* Hiring Process */}
                        <section className="mt-8">
                            <h2 className="text-lg font-bold mb-4">📋 Hiring Process</h2>
                            <div className="space-y-3">
                                {company.process.map((step, i) => (
                                    <div key={i} className="flex gap-4 bg-gray-800/50 border border-gray-700/50 rounded-xl px-5 py-4">
                                        <div className="flex-shrink-0 w-7 h-7 bg-blue-600 rounded-full flex items-center justify-center text-xs font-bold">
                                            {i + 1}
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm">{step.step}</p>
                                            <p className="text-sm text-gray-400 mt-0.5">{step.desc}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Skills */}
                        <section className="mt-8">
                            <h2 className="text-lg font-bold mb-4">🛠️ Key Skills to Have</h2>
                            <div className="flex flex-wrap gap-2">
                                {company.skills.map((skill, i) => (
                                    <span key={i} className="px-3 py-1.5 bg-gray-800 border border-gray-700 rounded-full text-sm text-gray-300">
                                        {skill}
                                    </span>
                                ))}
                            </div>
                        </section>

                        {/* Tips */}
                        <section className="mt-8">
                            <h2 className="text-lg font-bold mb-4">💡 Insider Tips</h2>
                            <ul className="space-y-2">
                                {company.tips.map((tip, i) => (
                                    <li key={i} className="flex items-start gap-3 bg-yellow-500/5 border border-yellow-500/20 rounded-xl px-4 py-3 text-sm text-gray-300">
                                        <span className="text-yellow-400 mt-0.5">→</span>
                                        {tip}
                                    </li>
                                ))}
                            </ul>
                        </section>

                        {/* CTA */}
                        <div className="mt-10 flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={handlePractice}
                                className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl transition-all hover:scale-105 shadow-lg shadow-blue-600/30 cursor-pointer"
                            >
                                🎯 Practice Interview for {company.name}
                            </button>
                            <a
                                href={company.applyLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex-1 text-center bg-gray-800 hover:bg-gray-700 border border-gray-600 text-white font-semibold py-4 rounded-2xl transition-all cursor-pointer"
                            >
                                🔗 Apply on {company.name}'s website
                            </a>
                        </div>
                        <p className="text-xs text-gray-600 text-center mt-4">
                            "Practice Interview" pre-fills the role, level & difficulty based on {company.name}'s real interview style
                        </p>
                    </>
                )}

                {/* ===== TAB: Practice Sheet ===== */}
                {tab === 'practice' && (
                    <section className="mt-8">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold">📚 Curated Practice Sheet</h2>
                            <span className="text-xs text-gray-500">Links open in LeetCode / GFG</span>
                        </div>
                        <ResourceSheet companyId={companyId} companyName={company.name} />
                    </section>
                )}
            </div>
        </div>
    );
};

export default CompanyDetail;
