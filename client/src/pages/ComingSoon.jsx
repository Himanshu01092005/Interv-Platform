import { Link } from 'react-router-dom';
import { Sparkles, ArrowLeft } from 'lucide-react';

const ComingSoon = () => {
    return (
        <div className="min-h-screen bg-[var(--theme-bg)] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">

            {/* Background effects */}
            <div className="absolute top-1/4 -left-32 w-96 h-96 bg-indigo-600/20 blur-[100px] rounded-full mix-blend-screen pointer-events-none"></div>
            <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-purple-600/20 blur-[100px] rounded-full mix-blend-screen pointer-events-none"></div>

            <div className="glass p-12 rounded-3xl border border-[var(--theme-border)] shadow-2xl max-w-lg w-full relative z-10 animate-fade-in-up">
                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 bg-indigo-500/10 rounded-2xl flex items-center justify-center glow-indigo">
                        <Sparkles className="text-indigo-400 w-10 h-10 animate-pulse" />
                    </div>
                </div>

                <h1 className="text-4xl font-extrabold text-white mb-4 tracking-tight">
                    AI Features
                </h1>

                <div className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-semibold tracking-widest uppercase mb-6 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                    Coming Soon
                </div>

                <p className="text-[var(--theme-text-secondary)] text-lg mb-8 leading-relaxed">
                    We're currently upgrading our AI models to provide an even more realistic and challenging interview experience. Check back later!
                </p>

                <div className="pt-6 border-t border-[var(--theme-border)]">
                    <Link to="/" className="inline-flex items-center gap-2 text-[var(--theme-text-secondary)] hover:text-white transition-colors group">
                        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                        <span className="font-medium">Return to Home</span>
                    </Link>
                </div>
            </div>

        </div>
    );
};

export default ComingSoon;
