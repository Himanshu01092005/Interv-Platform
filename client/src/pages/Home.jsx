import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Logo.png';
import { SkeletonCard } from '../components/ui/Skeleton';

// Quick action card
const ActionCard = ({ to, icon, label, desc, gradient }) => (
    <Link to={to} className="group relative rounded-2xl p-5 border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.06] transition-all duration-300 hover:border-white/[0.15] hover:-translate-y-0.5 overflow-hidden">
        <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${gradient}`} style={{ opacity: 0 }}
            onMouseEnter={e => e.currentTarget.style.opacity = '1'}
            onMouseLeave={e => e.currentTarget.style.opacity = '0'} />
        <div className="relative z-10">
            <span className="text-2xl block mb-3">{icon}</span>
            <p className="font-semibold text-white text-sm">{label}</p>
            <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
        </div>
    </Link>
);

// Company card for the grid
const CompanyCard = ({ company }) => {
    const isOff = company.is_off_campus;
    const path = isOff ? `/off-campus/${company._id}` : `/company/${company._id}`;

    const diffColor = {
        easy: 'text-green-400 bg-green-500/10 border-green-500/20',
        medium: 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
        hard: 'text-red-400 bg-red-500/10 border-red-500/20',
    };

    return (
        <Link to={path}
            className="group flex items-center gap-4 p-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] hover:bg-white/[0.06] hover:border-white/[0.14] transition-all duration-300 hover:-translate-y-0.5">
            {/* Icon */}
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 bg-white/[0.05] border border-white/[0.07] group-hover:scale-105 transition-transform">
                {company.icon || '🏢'}
            </div>
            {/* Info */}
            <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-white text-sm leading-tight">{company.name}</p>
                    {!isOff && (
                        <span className="text-xs bg-green-500/15 text-green-400 border border-green-500/20 px-1.5 py-0.5 rounded-full font-medium">YMCA</span>
                    )}
                    {company.badge && (
                        <span className="text-xs bg-indigo-500/15 text-indigo-300 border border-indigo-500/20 px-1.5 py-0.5 rounded-full font-medium">{company.badge}</span>
                    )}
                </div>
                <p className="text-xs text-gray-500 mt-0.5 truncate">{company.description || (isOff ? 'Off-campus opportunity' : 'Visiting YMCA campus')}</p>
            </div>
            {/* Meta */}
            <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                {company.difficulty && (
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${diffColor[company.difficulty] || 'text-gray-400 bg-white/5 border-white/10'}`}>
                        {company.difficulty}
                    </span>
                )}
                {company.ctc_package && (
                    <span className="text-xs text-gray-500">{company.ctc_package}</span>
                )}
                {company.salary && (
                    <span className="text-xs text-gray-500">{company.salary}</span>
                )}
                <span className="text-indigo-400 text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
            </div>
        </Link>
    );
};

const Home = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState('all'); // 'all' | 'ymca' | 'off'
    const [search, setSearch] = useState('');
    const { user, logout } = useAuth();

    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/companies`)
            .then(res => { setCompanies(res.data); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    const filtered = companies.filter(c => {
        const matchesTab = tab === 'all' ? true : tab === 'ymca' ? !c.is_off_campus : c.is_off_campus;
        const matchesSearch = !search || c.name.toLowerCase().includes(search.toLowerCase());
        return matchesTab && matchesSearch && c.is_visible !== false;
    });

    const ymcaCount = companies.filter(c => !c.is_off_campus).length;
    const offCount = companies.filter(c => c.is_off_campus).length;

    return (
        <div className="min-h-screen" style={{ background: 'var(--color-bg)' }}>

            {/* ─── Nav ─── */}
            <nav className="sticky top-0 z-40 border-b border-white/[0.06]"
                style={{ background: 'rgba(8,8,15,0.85)', backdropFilter: 'blur(20px)' }}>
                <div className="max-w-[1400px] mx-auto px-6 lg:px-12 h-16 flex items-center justify-between">
                    <img src={Logo} alt="Interv" className="h-7 object-contain" />
                    <div className="flex items-center gap-2">
                        <Link to="/dashboard"
                            className="text-xs text-gray-400 hover:text-white px-3 py-2 rounded-lg hover:bg-white/[0.06] transition-all font-medium">
                            📊 Dashboard
                        </Link>
                        <Link to="/history"
                            className="text-xs text-gray-400 hover:text-white px-3 py-2 rounded-lg hover:bg-white/[0.06] transition-all font-medium">
                            📋 History
                        </Link>
                        <div className="w-px h-5 bg-white/10 mx-1" />
                        <div className="flex items-center gap-2.5 pl-1">
                            <div className="w-7 h-7 rounded-full gradient-brand flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
                                {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                            </div>
                            <span className="text-sm text-gray-300 font-medium hidden sm:block">{user?.name?.split(' ')[0]}</span>
                        </div>
                        <button onClick={logout}
                            className="text-xs text-red-400 hover:text-red-300 px-3 py-2 rounded-lg hover:bg-red-500/10 transition-all cursor-pointer font-medium">
                            Logout
                        </button>
                    </div>
                </div>
            </nav>

            <div className="max-w-[1400px] mx-auto px-6 lg:px-12 py-10">

                {/* ─── Hero ─── */}
                <div className="mb-10 animate-fade-in-up">
                    <p className="text-sm text-indigo-400 font-medium mb-1">👋 Good to see you back</p>
                    <h1 className="text-3xl sm:text-4xl font-bold text-white">
                        Hello, <span className="gradient-text">{user?.name?.split(' ')[0] || 'there'}</span>
                    </h1>
                    <p className="text-gray-500 mt-2">Your interview prep dashboard. Let's get you placed. 🚀</p>
                </div>

                {/* ─── Quick Actions ─── */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-10 stagger animate-fade-in-up" style={{ animationDelay: '100ms' }}>
                    <ActionCard to="/quick-interview" icon="🎯" label="Quick Interview" desc="AI mock interview in 60 seconds"
                        gradient="bg-gradient-to-br from-indigo-500/10 to-transparent" />
                    <ActionCard to="/off-campus" icon="🌐" label="Off-campus" desc="Google, Amazon & more"
                        gradient="bg-gradient-to-br from-purple-500/10 to-transparent" />
                    <ActionCard to="/dashboard" icon="📊" label="My Dashboard" desc="Credits, history, resume"
                        gradient="bg-gradient-to-br from-orange-500/10 to-transparent" />
                </div>

                {/* ─── Company Section ─── */}
                <div className="animate-fade-in-up" style={{ animationDelay: '180ms' }}>

                    {/* Section header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                        <div>
                            <h2 className="text-lg font-bold text-white">Companies</h2>
                            <p className="text-xs text-gray-500 mt-0.5">{companies.length} companies total</p>
                        </div>

                        {/* Search */}
                        <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 text-sm">🔍</span>
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search companies..."
                                className="bg-white/[0.05] border border-white/[0.08] rounded-xl pl-9 pr-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-indigo-500/60 focus:bg-white/[0.08] transition-all w-56"
                            />
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 mb-5 p-1 rounded-xl bg-white/[0.04] border border-white/[0.07] w-fit">
                        {[
                            { key: 'all', label: `All (${companies.length})` },
                            { key: 'ymca', label: `🏫 YMCA (${ymcaCount})` },
                            { key: 'off', label: `🌐 Off-campus (${offCount})` },
                        ].map(t => (
                            <button key={t.key} onClick={() => setTab(t.key)}
                                className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${tab === t.key
                                    ? 'bg-white/[0.12] text-white shadow-sm'
                                    : 'text-gray-500 hover:text-gray-300'}`}>
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* Grid */}
                    {loading ? (
                        <div className="grid gap-3">
                            {[1, 2, 3, 4, 5].map(i => (
                                <SkeletonCard key={i} className="h-[72px]" />
                            ))}
                        </div>
                    ) : filtered.length === 0 ? (
                        <div className="text-center py-20 border border-dashed border-white/[0.08] rounded-2xl">
                            <p className="text-4xl mb-3">🏢</p>
                            <p className="text-gray-400 font-medium">
                                {search ? `No companies match "${search}"` : 'No companies yet'}
                            </p>
                            <p className="text-gray-600 text-sm mt-1">Admin can add companies from the dashboard</p>
                        </div>
                    ) : (
                        <div className="grid gap-2.5 stagger">
                            {filtered.map(c => (
                                <div key={c._id} className="animate-fade-in-up">
                                    <CompanyCard company={c} />
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Home;
