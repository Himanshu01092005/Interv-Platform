import { useState } from 'react';
import { Link } from 'react-router-dom';
import { COMPANIES, BADGES } from '../data/offCampusCompanies';

const difficultyStyle = {
    easy: 'text-green-400 bg-green-500/10 border-green-500/30',
    medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/30',
    hard: 'text-red-400 bg-red-500/10 border-red-500/30',
};

const OffCampusCompanies = () => {
    const [filter, setFilter] = useState('All');
    const [search, setSearch] = useState('');

    const filtered = COMPANIES.filter(c => {
        const matchBadge = filter === 'All' || c.badge === filter;
        const matchSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.type.toLowerCase().includes(search.toLowerCase());
        return matchBadge && matchSearch;
    });

    return (
        <div className="min-h-screen bg-gray-950 text-white px-4 py-10">
            <div className="max-w-6xl mx-auto">

                {/* Header */}
                <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <Link to="/" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
                            ← Back to Home
                        </Link>
                        <h1 className="text-3xl font-bold mt-3">🏢 Off-Campus Companies</h1>
                        <p className="text-gray-400 mt-1">
                            Hiring process, skills, salary & practice interviews for top tech companies
                        </p>
                    </div>

                    {/* Search */}
                    <input
                        type="text"
                        placeholder="🔍 Search company or type..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                        className="bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 w-full md:w-64 transition-colors"
                    />
                </div>

                {/* Badge filters */}
                <div className="flex flex-wrap gap-2 mb-8">
                    {BADGES.map(badge => (
                        <button
                            key={badge}
                            onClick={() => setFilter(badge)}
                            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-all cursor-pointer ${filter === badge
                                    ? 'bg-blue-600 border-blue-500 text-white'
                                    : 'border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200'
                                }`}
                        >
                            {badge}
                        </button>
                    ))}
                </div>

                {/* Company Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {filtered.map(company => (
                        <Link
                            key={company.id}
                            to={`/off-campus/${company.id}`}
                            className={`group relative bg-gradient-to-br ${company.color} border ${company.border} rounded-2xl p-6 hover:scale-[1.02] transition-all duration-200 cursor-pointer`}
                        >
                            {/* Badge */}
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${company.badgeColor} border border-current/20`}>
                                {company.badge}
                            </span>

                            {/* Company name */}
                            <div className="flex items-center gap-3 mt-3 mb-2">
                                <span className="text-3xl">{company.icon}</span>
                                <h2 className="text-xl font-bold">{company.name}</h2>
                            </div>

                            {/* Meta */}
                            <div className="flex flex-wrap gap-2 mb-3">
                                <span className="text-xs text-gray-400 bg-gray-800/50 px-2 py-0.5 rounded-full">
                                    📍 {company.location}
                                </span>
                                <span className="text-xs text-green-400 bg-green-500/10 px-2 py-0.5 rounded-full border border-green-500/20">
                                    💰 {company.salary}
                                </span>
                            </div>

                            <p className="text-sm text-gray-400 line-clamp-2 mb-4">{company.description}</p>

                            {/* Bottom row */}
                            <div className="flex items-center justify-between">
                                <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${difficultyStyle[company.difficulty]}`}>
                                    {company.difficulty.toUpperCase()}
                                </span>
                                <span className="text-xs text-blue-400 group-hover:text-blue-300 transition-colors">
                                    View details →
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>

                {filtered.length === 0 && (
                    <div className="text-center py-20 text-gray-600">
                        No companies found for "{search || filter}"
                    </div>
                )}
            </div>
        </div>
    );
};

export default OffCampusCompanies;
