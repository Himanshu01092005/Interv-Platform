import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const difficultyStyle = {
    easy: 'text-green-400 bg-green-500/10 border-green-500/30',
    medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
    hard: 'text-red-400 bg-red-500/10 border-red-500/30',
};

/**
 * OffCampusCompanies — student-facing page.
 * Now fetches from MongoDB via API instead of hardcoded JS file.
 * Same design as before, fully editable by admin.
 */
const OffCampusCompanies = () => {
    const [companies, setCompanies] = useState([]);
    const [badges, setBadges] = useState(['All']);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/admin/companies/public?type=off_campus`);
                setCompanies(res.data);
                // Build badge list dynamically from data
                const uniqueBadges = ['All', ...new Set(res.data.map(c => c.badge).filter(Boolean))];
                setBadges(uniqueBadges);
            } catch (err) {
                console.error('Failed to load off-campus companies:', err);
            }
            setLoading(false);
        };
        load();
    }, []);

    const filtered = companies.filter(c => {
        const matchBadge = filter === 'All' || c.badge === filter;
        const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
            (c.company_type || '').toLowerCase().includes(search.toLowerCase());
        return matchBadge && matchSearch;
    });

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-primary)] px-4 py-10">
            <div className="max-w-[1400px] mx-auto">

                {/* Header */}
                <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <Link to="/" className="text-sm text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)] transition-colors">
                            ← Back to Home
                        </Link>
                        <h1 className="text-3xl font-bold mt-3">🏢 Off-Campus Companies</h1>
                        <p className="text-[var(--theme-text-secondary)] mt-1">
                            Hiring process, skills, salary &amp; practice interviews for top tech companies
                        </p>
                    </div>
                    <input
                        type="text"
                        placeholder="🔍 Search company or type..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm text-[var(--theme-text-primary)] placeholder-[var(--theme-text-muted)] outline-none focus:border-blue-500 w-full md:w-64 transition-colors"
                    />
                </div>

                {/* Badge filters */}
                <div className="flex flex-wrap gap-2 mb-8">
                    {badges.map(badge => (
                        <button
                            key={badge}
                            onClick={() => setFilter(badge)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all cursor-pointer ${filter === badge
                                ? 'bg-blue-600 border-blue-500 text-white'
                                : 'border-[var(--theme-border-strong)] text-[var(--theme-text-secondary)] hover:border-gray-500 hover:text-[var(--theme-text-primary)]'
                                }`}
                        >
                            {badge}
                        </button>
                    ))}
                </div>

                {/* Loading */}
                {loading && (
                    <div className="text-center py-20 text-[var(--theme-text-muted)]">Loading companies...</div>
                )}

                {/* Company Grid */}
                {!loading && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {filtered.map(company => (
                            <Link
                                key={company._id}
                                to={`/off-campus/${company._id}`}
                                className={`group relative bg-gradient-to-br ${company.color || 'from-gray-700/20 to-gray-600/20'} border ${company.border || 'border-[var(--theme-border)]/30'} rounded-2xl p-6 hover:scale-[1.02] transition-all duration-200 cursor-pointer`}
                            >
                                {/* Badge */}
                                {company.badge && (
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border border-current/20 ${company.badge_color || 'bg-gray-500/20 text-[var(--theme-text-secondary)]'}`}>
                                        {company.badge}
                                    </span>
                                )}

                                {/* Company name */}
                                <div className="flex items-center gap-3 mt-3 mb-2">
                                    {company.logo ? (
                                        <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center p-2 border border-white/10 shrink-0">
                                            <img src={company.logo} alt={company.name} className="w-full h-full object-contain" />
                                        </div>
                                    ) : (
                                        <span className="text-3xl shrink-0">{company.icon || '🏢'}</span>
                                    )}
                                    <h2 className="text-xl font-bold">{company.name}</h2>
                                </div>

                                {/* Meta */}
                                <div className="flex flex-wrap gap-2 mb-3">
                                    {company.location && (
                                        <span className="text-xs text-[var(--theme-text-secondary)] bg-[var(--theme-surface-2)]/50 px-2 py-0.5 rounded-full">
                                            📍 {company.location}
                                        </span>
                                    )}
                                    {company.salary && (
                                        <span className="text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/20">
                                            💰 {company.salary}
                                        </span>
                                    )}
                                </div>

                                <p className="text-sm text-[var(--theme-text-secondary)] line-clamp-2 mb-4">{company.description}</p>

                                {/* Bottom row */}
                                <div className="flex items-center justify-between">
                                    {company.difficulty ? (
                                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${difficultyStyle[company.difficulty] || 'text-[var(--theme-text-secondary)] bg-gray-500/10 border-gray-500/30'}`}>
                                            {company.difficulty.toUpperCase()}
                                        </span>
                                    ) : <span />}
                                    <span className="text-xs text-blue-400 group-hover:text-blue-300 transition-colors">
                                        View details →
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}

                {!loading && filtered.length === 0 && (
                    <div className="text-center py-20 text-gray-600">
                        {companies.length === 0
                            ? 'No off-campus companies added yet. Admin can add them from the Admin Panel.'
                            : `No companies found for "${search || filter}"`}
                    </div>
                )}
            </div>
        </div>
    );
};

export default OffCampusCompanies;
