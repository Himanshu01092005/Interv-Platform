import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Pokecut_1772436376369.png';
import { SkeletonCard } from '../components/ui/Skeleton';
import { Sun, Moon, Search, Briefcase, Users, LayoutGrid, CheckCircle2, Bookmark } from 'lucide-react';

const CompanyCard = ({ company }) => {
    const isOff = company.is_off_campus;
    const path = isOff ? `/off-campus/${company._id}` : `/company/${company._id}`;

    return (
        <Link to={path} className="card-gradient rounded-2xl p-6 transition-all duration-300 group cursor-pointer flex flex-col h-full bg-[var(--theme-surface)]">
            <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/5 p-2 flex items-center justify-center border border-black/10 dark:border-white/10 shadow-sm">
                    {company.logo ? (
                        <img src={company.logo} alt={company.name} className="w-full h-full object-contain drop-shadow-sm" />
                    ) : (
                        <span className="text-2xl">{company.icon || '🏢'}</span>
                    )}
                </div>

                {company.difficulty && (
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${company.difficulty === 'easy' ? 'bg-green-500/10 border-green-500/20 text-green-500' :
                        company.difficulty === 'medium' ? 'bg-yellow-500/10 border-yellow-500/20 text-yellow-500' :
                            'bg-red-500/10 border-red-500/20 text-red-500'
                        }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${company.difficulty === 'easy' ? 'bg-green-500' :
                            company.difficulty === 'medium' ? 'bg-yellow-500' : 'bg-red-500'
                            }`}></span>
                        <span className="text-[10px] font-bold uppercase">{company.difficulty}</span>
                    </div>
                )}
                {!company.difficulty && (
                    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${isOff ? 'bg-blue-500/10 border-blue-500/20 text-blue-500' : 'bg-green-500/10 border-green-500/20 text-green-500'
                        }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${isOff ? 'bg-blue-500' : 'bg-green-500'}`}></span>
                        <span className="text-[10px] font-bold uppercase">{isOff ? 'Off-Campus' : 'On-Campus'}</span>
                    </div>
                )}
            </div>

            <h3 className="text-xl font-bold text-[var(--theme-text-primary)] mb-2 group-hover:text-blue-500 transition-colors flex items-center gap-2 flex-wrap">
                {company.name} {company.badge && <span className="text-xs bg-indigo-500/15 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full">{company.badge}</span>}
            </h3>

            <p className="text-sm text-[var(--theme-text-secondary)] mb-6 flex-grow leading-relaxed line-clamp-2">
                {company.description || (isOff ? 'Explore roles, interview processes, and preparation guides for off-campus opportunities.' : 'Master the art of coding rounds and interviews tailored for YMCA campus visits.')}
            </p>

            {(company.roles_offered?.length > 0 || company.rounds?.length > 0) && (
                <div className="border-t border-[var(--theme-border)] pt-4 flex items-center flex-wrap gap-4 sm:gap-6 text-xs font-medium text-[var(--theme-text-muted)] mt-auto mt-4">
                    {company.roles_offered?.length > 0 && (
                        <div className="flex items-center gap-1.5">
                            <Briefcase className="w-4 h-4 shrink-0" />
                            {company.roles_offered.length} Roles
                        </div>
                    )}
                    {company.rounds?.length > 0 && (
                        <div className="flex items-center gap-1.5">
                            <Users className="w-4 h-4 shrink-0" />
                            {company.rounds.length} Rounds
                        </div>
                    )}
                </div>
            )}
        </Link>
    );
};

const Home = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [totalCount, setTotalCount] = useState(0);

    const [tab, setTab] = useState('all'); // all, ymca, off
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('popular'); // 'popular', 'newest', 'az'
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const profileRef = useRef(null);
    const { user, logout, aiEnabled, seniorAdviceEnabled, isLight, toggleTheme } = useAuth();

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (profileRef.current && !profileRef.current.contains(event.target)) {
                setIsProfileOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const fetchCompanies = async (pageNum = 1, isLoadMore = false) => {
        if (pageNum === 1) setLoading(true);
        else setLoadingMore(true);

        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/companies`, {
                params: { page: pageNum, limit: 9, tab, search, sortBy }
            });

            if (isLoadMore) {
                setCompanies(prev => [...prev, ...res.data.companies]);
            } else {
                setCompanies(res.data.companies);
            }

            setHasMore(res.data.hasMore);
            setTotalCount(res.data.totalCount);
        } catch (error) {
            console.error("Failed to fetch companies:", error);
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    };

    // Fetch data when filters or search changes (with debounce)
    useEffect(() => {
        setPage(1); // Reset to page 1 on filter changes
        const timeoutId = setTimeout(() => {
            fetchCompanies(1, false);
        }, 300);

        return () => clearTimeout(timeoutId);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [tab, search, sortBy]);

    return (
        <div className="min-h-screen flex flex-col font-sans transition-colors duration-300 pb-20 lg:pb-0" style={{ backgroundColor: 'var(--theme-bg)' }}>

            {/* BEGIN: MainHeader */}
            <header className="w-full border-b border-[var(--theme-border)] bg-[var(--theme-bg)]/80 backdrop-blur-md sticky top-0 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
                    {/* Left: Logo */}
                    <div className="flex items-center gap-3 cursor-pointer p-1">
                        <div className="flex items-center justify-center bg-[var(--theme-surface-2)] rounded-lg">
                            <img alt="Logo" className="w-9 h-9 object-contain" src={Logo} />
                        </div>
                        <span className="font-bold text-lg tracking-[0.5px] text-[var(--theme-text-primary)]">INTERV</span>
                    </div>

                    {/* Center: Navigation Links (Desktop) */}
                    <nav className="hidden lg:flex items-center gap-8 absolute left-1/2 -translate-x-1/2">
                        <Link to="/" className="text-sm font-semibold text-[var(--theme-text-primary)] transition-colors">Explore</Link>
                        <Link to="/off-campus" className="text-sm font-medium text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] transition-colors">Off-Campus</Link>
                        <Link to="/history" className="text-sm font-medium text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] transition-colors">History</Link>
                        <Link to="/quick-interview" className="text-sm font-medium text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] transition-colors">Mock Interview</Link>
                        {seniorAdviceEnabled && (
                            <Link to="/senior-advice" className="text-sm font-medium text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] transition-colors">Senior Advice</Link>
                        )}
                    </nav>

                    {/* Right: Actions & User */}
                    <div className="flex items-center gap-3 sm:gap-6">
                        {/* Theme Toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-1.5 rounded-xl hover:bg-[var(--theme-surface-2)] text-[var(--theme-text-secondary)] border border-transparent hover:border-[var(--theme-border)] transition-all focus:outline-none cursor-pointer"
                            aria-label="Toggle theme"
                        >
                            {isLight ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        </button>

                        <div className="w-px h-6 bg-[var(--theme-border)] hidden sm:block ml-1"></div>

                        {/* User Profile */}
                        <div className="relative pl-1" ref={profileRef}>
                            <button
                                onClick={() => setIsProfileOpen(!isProfileOpen)}
                                className="flex items-center gap-3 group focus:outline-none"
                            >
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-bold text-[var(--theme-text-primary)] leading-none group-hover:text-blue-500 transition-colors">{user?.name?.split(' ')[0] || 'Guest'}</p>
                                    <p className="text-[10px] text-[var(--theme-text-muted)] mt-1 uppercase tracking-wider">{user?.role || 'User'}</p>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 p-[2px] shadow-sm transform transition-transform group-hover:scale-105 active:scale-95 cursor-pointer">
                                    <div className="w-full h-full rounded-full bg-[var(--theme-surface)] flex items-center justify-center font-bold text-[var(--theme-text-primary)] border border-[var(--theme-bg)] text-sm">
                                        {user?.name?.charAt(0).toUpperCase() || 'U'}
                                    </div>
                                </div>
                            </button>

                            {/* Dropdown Menu */}
                            {isProfileOpen && (
                                <div className="absolute right-0 mt-3 w-48 bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-xl shadow-lg py-1 z-50 origin-top-right transform transition-all animate-fade-in-up">
                                    <div className="px-4 py-3 border-b border-[var(--theme-border)] sm:hidden pb-4 mb-1">
                                        <p className="text-sm font-bold text-[var(--theme-text-primary)] truncate">{user?.name || 'Guest'}</p>
                                        <p className="text-[10px] text-[var(--theme-text-muted)] uppercase tracking-wider mt-1">{user?.role || 'User'}</p>
                                    </div>
                                    <div className="py-1">
                                        <Link
                                            to="/dashboard"
                                            className="w-full text-left px-4 py-2 text-sm font-medium text-[var(--theme-text-primary)] hover:bg-[var(--theme-surface-2)] transition-colors flex items-center gap-2"
                                            onClick={() => setIsProfileOpen(false)}
                                        >
                                            <LayoutGrid className="w-4 h-4 text-[var(--theme-text-secondary)]" />
                                            Dashboard
                                        </Link>
                                        <Link
                                            to="/followed-companies"
                                            className="w-full text-left px-4 py-2 text-sm font-medium text-[var(--theme-text-primary)] hover:bg-[var(--theme-surface-2)] transition-colors flex items-center gap-2"
                                            onClick={() => setIsProfileOpen(false)}
                                        >
                                            <Bookmark className="w-4 h-4 text-[var(--theme-text-secondary)]" />
                                            Followed Companies
                                        </Link>
                                    </div>
                                    <div className="border-t border-[var(--theme-border)] py-1 mt-1">
                                        <button
                                            className="w-full text-left px-4 py-2 text-sm font-medium text-red-500 hover:bg-red-500/10 transition-colors"
                                            onClick={() => { setIsProfileOpen(false); logout(); }}
                                        >
                                            Sign out
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* BEGIN: MainContent */}
            <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">

                {/* Hero Section */}
                <section className="text-center mb-16 pt-4">
                    {/* Small Badge */}
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--theme-surface-2)] border border-[var(--theme-border)] mb-8 shadow-sm">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                        <span className="text-[10px] font-bold tracking-wider text-[var(--theme-text-muted)] uppercase">Now Supporting 20+ Top Tech On-Campus Companies</span>
                    </div>

                    {/* H1 & Subtitle */}
                    <h1 className="text-4xl md:text-5xl lg:text-7xl font-extrabold mb-6 tracking-tight text-gradient leading-tight">
                        Crush Your Next<br className="hidden md:block" /> Technical Interview
                    </h1>
                    <p className="text-[var(--theme-text-secondary)] text-lg md:text-xl max-w-2xl mx-auto mb-12 font-medium">
                        Level up your career with exclusive company-specific roadmaps and AI-powered simulation rounds tailored to your target role.
                    </p>

                    {/* Search Bar */}
                    <div className="relative max-w-2xl mx-auto group">
                        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 via-indigo-500/20 to-purple-500/20 rounded-full blur-xl opacity-50 group-hover:opacity-75 transition-opacity"></div>
                        <div className="relative flex items-center bg-[var(--theme-surface)] border border-[var(--theme-border-strong)] rounded-full px-6 py-4 shadow-xl focus-within:border-indigo-500/50 transition-colors search-container">
                            <Search className="h-6 w-6 text-[var(--theme-text-muted)] mr-3" />
                            <input
                                className="bg-transparent border-none outline-none text-[var(--theme-text-primary)] w-full placeholder-[var(--theme-text-muted)] focus:ring-0 text-lg font-medium"
                                placeholder="Search companies (e.g. Netflix, Uber)..."
                                type="text"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                </section>

                {/* Filters & Sorting */}
                <section className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                    {/* Tabs */}
                    <div className="flex items-center p-1.5 bg-[var(--theme-surface-2)] border border-[var(--theme-border)] rounded-full w-full md:w-auto overflow-x-auto no-scrollbar">
                        {[
                            { key: 'all', label: `All Companies` },
                            { key: 'ymca', label: `On-Campus (YMCA)` },
                            { key: 'off', label: `Off-Campus` },
                        ].map(t => (
                            <button
                                key={t.key}
                                onClick={() => setTab(t.key)}
                                className={`px-5 py-2.5 text-sm font-semibold rounded-full shadow-sm transition-all whitespace-nowrap ${tab === t.key
                                    ? 'bg-[var(--theme-surface)] text-[var(--theme-text-primary)] border border-[var(--theme-border-strong)]'
                                    : 'text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] border border-transparent'
                                    }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* Sort */}
                    <div className="flex items-center gap-3 self-end md:self-auto bg-[var(--theme-surface-2)] px-4 py-2 border border-[var(--theme-border)] rounded-full">
                        <span className="text-sm font-medium text-[var(--theme-text-muted)]">Sort by:</span>
                        <select
                            className="bg-transparent text-sm font-bold text-[var(--theme-text-primary)] border-none focus:ring-0 cursor-pointer outline-none"
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value)}
                        >
                            <option value="popular">Most Popular</option>
                            <option value="newest">Newest Added</option>
                            <option value="az">Alphabetical</option>
                        </select>
                    </div>
                </section>

                {/* Grid Section */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <SkeletonCard key={i} className="h-48 rounded-2xl" />
                        ))}
                    </div>
                ) : companies.length === 0 ? (
                    <div className="text-center py-24 border border-dashed border-[var(--theme-border-strong)] rounded-3xl bg-[var(--theme-surface)]/50">
                        <LayoutGrid className="w-16 h-16 text-[var(--theme-border-strong)] mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-[var(--theme-text-primary)] mb-2">No companies found</h3>
                        <p className="text-[var(--theme-text-secondary)] max-w-md mx-auto">
                            {search ? `We couldn't find any companies matching "${search}". Try checking your spelling or using fewer keywords.` : 'There are currently no companies listed in this category.'}
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 stagger">
                        {companies.map(c => (
                            <div key={c._id} className="animate-fade-in-up h-full">
                                <CompanyCard company={c} />
                            </div>
                        ))}
                    </div>
                )}

                {/* Load More Button */}
                {hasMore && (
                    <div className="flex justify-center mt-12 mb-4">
                        <button
                            onClick={() => {
                                const nextPage = page + 1;
                                setPage(nextPage);
                                fetchCompanies(nextPage, true);
                            }}
                            disabled={loadingMore}
                            className="bg-[var(--theme-surface-2)] hover:bg-[var(--theme-surface)] text-[var(--theme-text-primary)] border border-[var(--theme-border-strong)] px-8 py-3 rounded-xl font-bold transition-all shadow-sm flex items-center gap-3 cursor-pointer disabled:opacity-50"
                        >
                            {loadingMore ? (
                                <>
                                    <span className="w-4 h-4 rounded-full border-2 border-[var(--theme-text-secondary)] border-t-transparent animate-spin"></span>
                                    Loading...
                                </>
                            ) : (
                                'Load More Companies'
                            )}
                        </button>
                    </div>
                )}

                {/* Pagination Status */}
                {!loading && companies.length > 0 && (
                    <div className="mt-8 text-center">
                        <p className="text-[10px] text-[var(--theme-text-muted)] font-bold tracking-widest uppercase">
                            Showing {companies.length} of {totalCount} Companies
                        </p>
                    </div>
                )}
            </main>

            {/* BEGIN: Footer */}
            <footer className="border-t border-[var(--theme-border)] bg-[var(--theme-surface)] mt-auto py-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center gap-6">
                    <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded bg-[var(--theme-text-primary)] text-[var(--theme-bg)] flex items-center justify-center bg-transparent">
                            <img alt="Logo" className="w-6 h-6 object-contain grayscale opacity-60" src={Logo} />
                        </div>
                        <span className="font-bold text-sm tracking-tight text-[var(--theme-text-primary)]">INTERV</span>
                    </div>

                    <div className="flex gap-8 text-sm text-[var(--theme-text-secondary)] font-medium">
                        <a href="#" className="hover:text-[var(--theme-text-primary)] transition-colors">Privacy Policy</a>
                        <a href="#" className="hover:text-[var(--theme-text-primary)] transition-colors">Terms of Service</a>
                        <a href="#" className="hover:text-[var(--theme-text-primary)] transition-colors">Contact</a>
                    </div>

                    <p className="text-xs font-medium text-[var(--theme-text-muted)] mt-4">© 2026 INTERV. All rights reserved. Built for high-performance careers.</p>
                </div>
            </footer>

            {/* Mobile Bottom Navigation */}
            <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-[var(--theme-bg)]/95 backdrop-blur-md border-t border-[var(--theme-border)] z-50 px-6 py-3 flex justify-between items-center pb-safe">
                <Link to="/" className="flex flex-col items-center gap-1 text-[var(--theme-text-primary)]">
                    <LayoutGrid className="w-5 h-5" />
                    <span className="text-[10px] font-bold">Explore</span>
                </Link>
                <Link to="/off-campus" className="flex flex-col items-center gap-1 text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] transition-colors">
                    <Briefcase className="w-5 h-5" />
                    <span className="text-[10px] font-medium">Off-Campus</span>
                </Link>
                <Link to="/history" className="flex flex-col items-center gap-1 text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] transition-colors">
                    <Users className="w-5 h-5" />
                    <span className="text-[10px] font-medium">History</span>
                </Link>
                <Link to="/quick-interview" className="flex flex-col items-center gap-1 text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] transition-colors">
                    <span className="material-symbols-outlined text-2xl">mic</span>
                    <span className="text-[10px] font-medium">Mock</span>
                </Link>
                {seniorAdviceEnabled && (
                    <Link to="/senior-advice" className="flex flex-col items-center gap-1 text-[var(--theme-text-secondary)] hover:text-[var(--theme-text-primary)] transition-colors">
                        <span className="material-symbols-outlined text-2xl">tips_and_updates</span>
                        <span className="text-[10px] font-medium">Advice</span>
                    </Link>
                )}
            </div>
        </div>
    );
};

export default Home;
