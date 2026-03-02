import { Link } from 'react-router-dom';
import Logo from '../assets/Pokecut_1772436376369.png';

const Landing = () => {
    return (
        <div className="bg-[#030712] text-gray-100 min-h-screen selection:bg-indigo-500/30 overflow-x-hidden font-sans">
            {/* BEGIN: Background Elements */}
            <div aria-hidden="true" className="fixed inset-0 overflow-hidden pointer-events-none mesh-gradient">
                <div className="aurora-orb w-[600px] h-[600px] bg-indigo-600 top-[-200px] left-[-100px] rounded-full"></div>
                <div className="aurora-orb w-[500px] h-[500px] bg-violet-800 bottom-[-100px] right-[-100px] rounded-full"></div>
            </div>
            {/* END: Background Elements */}

            {/* BEGIN: NavigationBar */}
            <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 backdrop-blur-md bg-gray-950/50">
                <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                    <div className="flex items-center gap-2 group cursor-pointer" data-purpose="logo">
                        <img src={Logo} alt="Interv" className="w-9 h-9 object-contain" />
                        <span className="text-xl font-extrabold tracking-tighter text-white">INTERV</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <Link to="/login" className="px-5 py-2 text-sm font-medium text-gray-300 hover:text-white transition-all cursor-pointer" data-purpose="login-btn">
                            Login
                        </Link>
                        <Link to="/register" className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full text-sm font-semibold transition-all shadow-lg shadow-indigo-600/20 active:scale-95 cursor-pointer" data-purpose="signup-btn">
                            Sign Up
                        </Link>
                    </div>
                </div>
            </nav>
            {/* END: NavigationBar */}

            <main>
                {/* BEGIN: HeroSection */}
                <section className="relative pt-40 pb-20 px-6 overflow-hidden">
                    <div className="max-w-7xl mx-auto text-center">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-indigo-300 mb-8 animate-fade-in">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
                            </span>
                            New: AI Coding Simulations will be available soon
                        </div>

                        <h1 className="text-5xl md:text-8xl font-black tracking-tight mb-8 leading-[1.1]" data-purpose="hero-headline">
                            <span className="text-gradient-gold">Crush Your Next</span><br />
                            <span className="text-gradient-silver">Technical Interview</span>
                        </h1>

                        <p className="max-w-2xl mx-auto text-lg md:text-xl text-gray-400 leading-relaxed mb-12" data-purpose="hero-subheadline">
                            Level up your career with exclusive company-specific roadmaps and AI-powered simulation rounds tailored to your target role.
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-20">
                            <Link to="/register" className="group relative px-8 py-4 bg-indigo-600 text-white rounded-xl font-bold text-lg animate-pulse-glow hover:scale-105 transition-transform cursor-pointer">
                                Get Started for Free
                            </Link>
                        </div>

                        {/* Dashboard Mockup UI */}
                        <div className="relative max-w-5xl mx-auto" data-purpose="dashboard-visual">
                            <div className="absolute inset-0 bg-indigo-500/10 blur-[120px] rounded-full"></div>
                            <div className="glass-card rounded-2xl p-4 overflow-hidden shadow-2xl relative">
                                <div className="flex items-center gap-2 mb-4 px-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500/50"></div>
                                    <div className="w-3 h-3 rounded-full bg-yellow-500/50"></div>
                                    <div className="w-3 h-3 rounded-full bg-green-500/50"></div>
                                    <div className="ml-4 h-6 w-48 bg-white/5 rounded-md"></div>
                                </div>
                                <div className="grid grid-cols-12 gap-4 h-[400px]">
                                    <div className="col-span-3 border-r border-white/5 pr-4 space-y-3">
                                        <div className="h-8 w-full bg-indigo-500/10 rounded-lg"></div>
                                        <div className="h-8 w-4/5 bg-white/5 rounded-lg"></div>
                                        <div className="h-8 w-3/4 bg-white/5 rounded-lg"></div>
                                    </div>
                                    <div className="col-span-9 space-y-6">
                                        <div className="grid grid-cols-3 gap-4">
                                            <div className="h-32 bg-white/5 rounded-xl border border-white/5"></div>
                                            <div className="h-32 bg-white/5 rounded-xl border border-white/5"></div>
                                            <div className="h-32 bg-indigo-600/10 border border-indigo-500/20 rounded-xl"></div>
                                        </div>
                                        <div className="h-48 bg-white/5 rounded-xl border border-white/5 w-full"></div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
                {/* END: HeroSection */}

                {/* BEGIN: FeaturesGrid */}
                <section className="py-32 px-6 relative">
                    <div className="max-w-7xl mx-auto">
                        <div className="text-center mb-20">
                            <h2 className="text-3xl md:text-5xl font-bold text-white mb-4">Precision-Engineered Prep</h2>
                            <p className="text-gray-400">Everything you need to secure that offer letter.</p>
                        </div>
                        <div className="grid md:grid-cols-3 gap-8">
                            {/* Card 1 */}
                            <div className="glass-card p-8 rounded-3xl" data-purpose="feature-card">
                                <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center mb-6 text-indigo-400">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">Company-Specific Prep</h3>
                                <p className="text-gray-400 leading-relaxed text-sm">
                                    Tailored modules for tech giants and startups. Filter by On-campus patterns or Off-campus trends specific to your college.
                                </p>
                            </div>

                            {/* Card 2 */}
                            <div className="glass-card p-8 rounded-3xl border-indigo-500/20" data-purpose="feature-card">
                                <div className="w-12 h-12 bg-violet-500/20 rounded-xl flex items-center justify-center mb-6 text-violet-400">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">AI Mock Interviews</h3>
                                <p className="text-gray-400 leading-relaxed text-sm">
                                    Practice with our proprietary AI that analyzes your code, communication, and logic. Get real-time feedback and performance scoring.
                                </p>
                            </div>

                            {/* Card 3 */}
                            <div className="glass-card p-8 rounded-3xl" data-purpose="feature-card">
                                <div className="w-12 h-12 bg-emerald-500/20 rounded-xl flex items-center justify-center mb-6 text-emerald-400">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                        <path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"></path>
                                    </svg>
                                </div>
                                <h3 className="text-xl font-bold text-white mb-3">Senior Advice</h3>
                                <p className="text-gray-400 leading-relaxed text-sm">
                                    Access curated insights and interview experiences from placed seniors at YMCA and elite tech firms. Skip the mistakes they made.
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
                {/* END: FeaturesGrid */}

                {/* BEGIN: SocialProof */}
                <section className="py-24 border-y border-white/5">
                    <div className="max-w-7xl mx-auto px-6 text-center">
                        <div className="relative inline-block">
                            <div className="absolute -inset-4 bg-indigo-500/20 blur-xl opacity-50 rounded-full"></div>
                            <p className="relative text-2xl md:text-3xl font-medium text-gray-300 italic tracking-tight">
                                "Join <span className="text-white font-bold underline decoration-indigo-500 underline-offset-8">hundreds of students</span> from YMCA and beyond who landed dream roles."
                            </p>
                        </div>

                        <div className="mt-12 flex flex-wrap justify-center items-center gap-12 opacity-40 grayscale contrast-125">
                            <span className="text-xl font-bold">Google</span>
                            <span className="text-xl font-bold">Amazon</span>
                            <span className="text-xl font-bold">Meta</span>
                            <span className="text-xl font-bold">Microsoft</span>
                            <span className="text-xl font-bold">Adobe</span>
                        </div>
                    </div>
                </section>
                {/* END: SocialProof */}
            </main>

            {/* BEGIN: Footer */}
            <footer className="py-12 px-6 border-t border-white/5">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex items-center gap-2">
                        <img src={Logo} alt="Interv" className="w-6 h-6 object-contain" />
                        <span className="text-lg font-bold text-white tracking-tighter">INTERV</span>
                    </div>

                    <div className="flex items-center gap-8 text-sm text-gray-500">
                        <span className="hover:text-white transition-colors cursor-pointer">Privacy Policy</span>
                        <span className="hover:text-white transition-colors cursor-pointer">Terms of Service</span>
                        <span className="hover:text-white transition-colors cursor-pointer">Contact</span>
                    </div>

                    <div className="text-sm text-gray-500 font-medium">
                        © 2026 INTERV. All rights reserved. Built for the future of tech.
                    </div>
                </div>
            </footer>
            {/* END: Footer */}
        </div>
    );
};

export default Landing;
