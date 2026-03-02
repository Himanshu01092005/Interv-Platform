import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Bookmark, Building2, Briefcase, ArrowRight } from 'lucide-react';
import Logo from '../assets/Pokecut_1772436376369.png';

const FollowedCompanies = () => {
    const { user, token, refreshUser } = useAuth();
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // user object already has populated followed_companies via /auth/me
        if (user && user.followed_companies) {
            setCompanies(user.followed_companies);
        }
        setLoading(false);
    }, [user]);

    const handleUnfollow = async (companyId, e) => {
        e.preventDefault(); // Prevent navigating to the company page when clicking unfollow
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/auth/follow/${companyId}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            await refreshUser();
        } catch (err) {
            console.error('Error unfollowing:', err);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--theme-bg)] flex items-center justify-center">
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[var(--theme-text-muted)] font-medium">Loading Followed Companies...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-primary)] font-sans selection:bg-indigo-500/30">
            {/* Header placeholder matching existing layout */}
            <header className="sticky top-0 z-40 w-full glass border-b border-[var(--theme-border)]">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
                    <Link to="/" className="text-xl font-bold tracking-tighter bg-gradient-to-r from-[var(--theme-text-primary)] to-[var(--theme-text-secondary)] bg-clip-text text-transparent flex items-center gap-2">
                        <img src={Logo} alt="Interv" className="h-7 object-contain" />
                    </Link>
                    <div className="h-5 w-px bg-[var(--theme-border)] mx-2"></div>
                    <span className="text-sm font-semibold text-[var(--theme-text-secondary)] flex items-center gap-2">
                        <Bookmark className="w-4 h-4" /> My Followed Companies
                    </span>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 py-10">
                <div className="mb-10 animate-fade-in-up">
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">My Followed Companies</h1>
                    <p className="text-[var(--theme-text-secondary)] text-sm sm:text-base">Keep track of the companies you are preparing for.</p>
                </div>

                {companies.length === 0 ? (
                    <div className="glass border border-[var(--theme-border)] rounded-2xl p-12 text-center animate-fade-in-up flex flex-col items-center">
                        <div className="w-20 h-20 rounded-full bg-[var(--theme-surface-2)] flex items-center justify-center mb-6">
                            <Bookmark className="w-10 h-10 text-[var(--theme-text-muted)]" />
                        </div>
                        <h2 className="text-xl font-bold mb-2">No followed companies yet!</h2>
                        <p className="text-[var(--theme-text-secondary)] text-sm mb-6 max-w-sm mx-auto">
                            Go explore on-campus or off-campus companies and click the follow button to save them here for quick access.
                        </p>
                        <Link to="/" className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-6 rounded-xl shadow-lg shadow-indigo-500/25 transition-all">
                            Explore Companies
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in-up">
                        {companies.map(company => (
                            <Link key={company._id} to={company.is_off_campus ? `/off-campus/${company._id}` : `/company/${company._id}`} className="glass rounded-2xl p-6 transition-all duration-300 group hover:border-indigo-500/50 flex flex-col h-full bg-[var(--theme-surface)] relative overflow-hidden">
                                <button
                                    onClick={(e) => handleUnfollow(company._id, e)}
                                    className="absolute top-4 right-4 p-2 bg-[var(--theme-bg)]/80 text-indigo-400 hover:text-red-400 rounded-full z-10 transition-colors shadow-sm"
                                    title="Unfollow"
                                >
                                    <Bookmark className="w-4 h-4 fill-current" />
                                </button>

                                <div className="flex items-center gap-4 mb-5">
                                    <div className="w-14 h-14 rounded-xl bg-black/5 dark:bg-white/5 p-2.5 flex items-center justify-center border border-black/10 dark:border-white/10 shadow-sm shrink-0">
                                        {company.logo ? (
                                            <img src={company.logo} alt={company.name} className="w-full h-full object-contain drop-shadow-sm" />
                                        ) : (
                                            <span className="text-2xl">{company.icon || '🏢'}</span>
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0 pr-8">
                                        <h3 className="text-lg font-bold text-[var(--theme-text-primary)] truncate">{company.name}</h3>
                                        <div className="flex items-center gap-1.5 mt-1">
                                            <span className={`w-1.5 h-1.5 rounded-full ${company.is_off_campus ? 'bg-blue-500' : 'bg-green-500'}`}></span>
                                            <span className="text-[10px] font-bold uppercase text-[var(--theme-text-muted)] tracking-wider">
                                                {company.is_off_campus ? 'Off-Campus' : 'On-Campus'}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-auto border-t border-[var(--theme-border)] pt-4 flex items-center justify-between">
                                    <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--theme-text-secondary)]">
                                        <Briefcase className="w-4 h-4" />
                                        {company.roles_offered?.length || 0} Roles
                                    </div>
                                    <span className="text-xs font-semibold text-indigo-400 group-hover:text-indigo-300 flex items-center gap-1 transition-colors">
                                        View Details <ArrowRight className="w-3 h-3" />
                                    </span>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default FollowedCompanies;
