import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Lightbulb, ArrowRight } from 'lucide-react';
import Logo from '../assets/Pokecut_1772436376369.png';

const SeniorAdvice = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAdvice = async () => {
            try {
                // Fetch companies that have senior tips
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/companies/advice/senior`);
                setCompanies(res.data);
            } catch (err) {
                console.error('Error fetching senior advice:', err);
            } finally {
                setLoading(false);
            }
        };
        fetchAdvice();
    }, []);

    if (loading) {
        return (
            <div className="min-h-screen bg-[var(--theme-bg)] flex items-center justify-center">
                <div className="animate-pulse flex flex-col items-center gap-4">
                    <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-[var(--theme-text-muted)] font-medium">Loading Senior Advice...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-[var(--theme-text-primary)] font-sans selection:bg-yellow-500/30">
            {/* Header */}
            <header className="sticky top-0 z-40 w-full glass border-b border-[var(--theme-border)]">
                <div className="max-w-7xl mx-auto px-4 h-16 flex items-center gap-4">
                    <Link to="/" className="text-xl font-bold tracking-tighter bg-gradient-to-r from-yellow-400 to-orange-500 bg-clip-text text-transparent flex items-center gap-2">
                        <img src={Logo} alt="Interv" className="h-7 object-contain" />
                    </Link>
                    <div className="h-5 w-px bg-[var(--theme-border)] mx-2"></div>
                    <span className="text-sm font-semibold text-[var(--theme-text-secondary)] flex items-center gap-2">
                        <Lightbulb className="w-4 h-4 text-yellow-500" /> Senior Advice
                    </span>
                </div>
            </header>

            <main className="max-w-5xl mx-auto px-4 py-10">
                <div className="mb-10 animate-fade-in-up">
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight mb-2">Senior Advice & Pro-Tips</h1>
                    <p className="text-[var(--theme-text-secondary)] text-sm sm:text-base">
                        Wisdom, warnings, and strategies straight from seniors who successfully cleared these interviews.
                    </p>
                </div>

                {companies.length === 0 ? (
                    <div className="glass border border-[var(--theme-border)] rounded-2xl p-12 text-center animate-fade-in-up">
                        <div className="w-20 h-20 rounded-full bg-yellow-500/10 flex items-center justify-center mb-6 mx-auto">
                            <Lightbulb className="w-10 h-10 text-yellow-500" />
                        </div>
                        <h2 className="text-xl font-bold mb-2">No advice available yet</h2>
                        <p className="text-[var(--theme-text-secondary)] text-sm mb-6">
                            Check back later as seniors add their tips and experiences.
                        </p>
                        <Link to="/" className="bg-[var(--theme-surface-2)] hover:bg-[var(--theme-surface)] border border-[var(--theme-border)] text-[var(--theme-text-primary)] font-semibold py-2.5 px-6 rounded-xl transition-all">
                            Back to Explore
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-6">
                        {companies.map((company, index) => (
                            <div key={company._id} className="glass border border-[var(--theme-border)] rounded-2xl overflow-hidden hover:border-yellow-500/30 transition-colors animate-fade-in-up" style={{ animationDelay: `${index * 50}ms` }}>
                                <div className="p-5 flex items-center gap-4 bg-[var(--theme-surface)]/50 border-b border-[var(--theme-border)]">
                                    <div className="w-12 h-12 rounded-xl bg-black/5 dark:bg-white/5 p-2 flex items-center justify-center border border-[var(--theme-border)] shrink-0 bg-white">
                                        {company.logo ? (
                                            <img src={company.logo} alt={company.name} className="w-full h-full object-contain" />
                                        ) : (
                                            <span className="text-xl">{company.icon || '🏢'}</span>
                                        )}
                                    </div>
                                    <div className="flex-1">
                                        <h2 className="text-lg font-bold text-[var(--theme-text-primary)] flex items-center gap-2">
                                            {company.name}
                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${company.is_off_campus ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
                                                {company.is_off_campus ? 'Off-Campus' : 'On-Campus'}
                                            </span>
                                        </h2>
                                    </div>
                                    <Link to={`/company/${company._id}`} className="hidden sm:flex items-center gap-1 text-xs font-semibold text-indigo-400 hover:text-indigo-300 transition-colors bg-indigo-500/10 px-3 py-1.5 rounded-lg">
                                        View Company <ArrowRight className="w-3 h-3" />
                                    </Link>
                                </div>
                                <div className="p-6">
                                    <ul className="space-y-4">
                                        {company.senior_tips.map((tip, i) => (
                                            <li key={i} className="flex gap-4 group">
                                                <div className="shrink-0 mt-1">
                                                    <div className="w-8 h-8 rounded-full bg-yellow-500/10 flex items-center justify-center text-yellow-500 group-hover:scale-110 transition-transform shadow-sm border border-yellow-500/20">
                                                        <Lightbulb className="w-4 h-4" />
                                                    </div>
                                                </div>
                                                <div className="bg-[var(--theme-surface-2)]/30 border border-[var(--theme-border)] p-4 rounded-xl rounded-tl-none flex-1 shadow-sm">
                                                    <p className="text-sm text-[var(--theme-text-secondary)] leading-relaxed">{tip}</p>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
};

export default SeniorAdvice;
