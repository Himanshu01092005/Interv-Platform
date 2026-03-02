import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Lightbulb, ArrowRight, ChevronDown, ChevronUp, BookOpen, AlertCircle } from 'lucide-react';
import Logo from '../assets/Pokecut_1772436376369.png';

const SeniorAdvice = () => {
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openGuideId, setOpenGuideId] = useState(null);

    const toggleGuide = (id) => {
        setOpenGuideId(openGuideId === id ? null : id);
    };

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

                {/* General Advice Guide */}
                <section className="mb-14">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                            <BookOpen className="w-5 h-5 text-indigo-500" />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold">The Ultimate Placement Guide</h2>
                            <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">A comprehensive blueprint for On-Campus & Off-Campus prep</p>
                        </div>
                    </div>

                    <div className="glass border border-yellow-500/20 bg-yellow-500/5 rounded-2xl p-4 mb-6 flex items-start gap-3">
                        <AlertCircle className="w-5 h-5 text-yellow-500 shrink-0 mt-0.5" />
                        <p className="text-xs sm:text-sm text-[var(--theme-text-secondary)] leading-relaxed">
                            <strong className="text-yellow-600 dark:text-yellow-400">Disclaimer:</strong> All the things claimed here are personal experiences. Every branch has its average package, so don't only follow the figures. Always look at the role, bonds, location, and reviews on Glassdoor/AmbitionBox.
                        </p>
                    </div>

                    <div className="space-y-3">
                        {[
                            {
                                id: 1,
                                title: "1. On-Campus vs Off-Campus Prelims",
                                content: (
                                    <div className="space-y-6 text-sm text-[var(--theme-text-secondary)] leading-relaxed pb-2">
                                        <div>
                                            <strong className="text-indigo-400 text-base">On Campus Placements:</strong>
                                            <ul className="list-disc pl-5 mt-3 space-y-2">
                                                <li><strong className="text-[var(--theme-text-primary)]">The Portal:</strong> College will provide you with the POD.AI link (in 7 sem) where you have to build your profile. Details filled in this would automatically generate a resume for you.</li>
                                                <li>
                                                    <strong className="text-[var(--theme-text-primary)]">Document Checklist:</strong> Start assembling these beforehand:
                                                    <ul className="list-circle pl-5 mt-1 space-y-1 text-[var(--theme-text-muted)]">
                                                        <li>10th & 12th marksheet</li>
                                                        <li>Passport size photographs (better if you could get it in formals)</li>
                                                        <li>All semester report cards (whose result has been announced till date)</li>
                                                        <li>Additional & Participation certificates (e.g. Udemy, MOOCs)</li>
                                                        <li>Internship certificates (if any)</li>
                                                    </ul>
                                                </li>
                                                <li>These documents are not only required for on campus placements but for building your profile on off campus job platforms like Naukri, Internshala, Unstop, LinkedIn etc.</li>
                                                <li>Reach out to seniors who are working in your dream companies and connect them through these portals for further guidance.</li>
                                                <li>Make sure that all your Re-Appears are cleared till 6 sem and your CGPA is at least greater than 7 for more possibility to get eligible (some companies don't put these criteria but it's always better to be on the safer side).</li>
                                            </ul>
                                        </div>

                                        <div>
                                            <strong className="text-purple-400 text-base">Off Campus Placements:</strong>
                                            <ul className="list-disc pl-5 mt-3 space-y-2">
                                                <li>Build your LinkedIn profile by viewing other profiles with same background to get an idea. Make it sharp by using good keywords for explaining your projects, skills, education etc.</li>
                                                <li>Also build your profile on other job platforms.</li>
                                                <li>Also check out company's website for any job roles opening.</li>
                                                <li>Add to placement groups on Telegram, Instagram, Whatsapp etc to never miss out on any opportunity.</li>
                                                <li>Do remember to check your mail oftenly and turn on the notification!</li>
                                            </ul>
                                        </div>
                                    </div>
                                )
                            },
                            {
                                id: 2,
                                title: "2. The Interview Process",
                                content: (
                                    <div className="space-y-5 text-sm text-[var(--theme-text-secondary)] leading-relaxed pb-2">
                                        <p>It varies from each branch to every company, so there are no hard and fast rules, but some general things one should keep in mind:</p>

                                        <div className="bg-[var(--theme-surface-2)] p-4 rounded-xl border border-[var(--theme-border)]">
                                            <strong className="text-indigo-400 text-base">Round 1: Aptitude</strong>
                                            <ul className="list-disc pl-5 mt-3 space-y-4">
                                                <li>
                                                    <strong className="text-[var(--theme-text-primary)]">Mathematical Reasoning:</strong>
                                                    <p className="mt-1 text-[var(--theme-text-muted)] text-xs">Question based on basic properties, Time and work, Ratios and proportions, Percentage, Profit and loss, Age problems, Speed and distance problems, Probability, Permutations and combination.</p>
                                                    <p className="mt-1 text-xs italic text-[var(--theme-text-secondary)]">(It reminded me of RS Agarwal of 8 Std.)</p>
                                                    <p className="mt-2 text-xs">Practice different types of questions from same topic to get a hold on it. Playlists/websites: <a href="https://www.youtube.com/playlist?list=PLpyc33gOcbVA4qXMoQ5vmhefTruk5t9lt" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">YouTube</a>, <a href="https://www.indiabix.com/online-test/aptitude-test/" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">IndiaBix</a></p>
                                                </li>
                                                <li>
                                                    <strong className="text-[var(--theme-text-primary)]">Logical Reasoning:</strong> Blood relations, Pattern questions, Sequence questions.
                                                </li>
                                                <li>
                                                    <strong className="text-[var(--theme-text-primary)]">English:</strong> Synonyms/antonyms, basic grammar.
                                                </li>
                                                <li><p className="text-xs bg-yellow-500/10 text-yellow-500 p-2 rounded mt-2">Personally, I focused more on mathematical reasoning coz other sections were based on common sense and were doable without much practice.</p></li>
                                            </ul>
                                        </div>

                                        <div className="bg-[var(--theme-surface-2)] p-4 rounded-xl border border-[var(--theme-border)]">
                                            <strong className="text-purple-400 text-base">Round 2: GD / HR Round</strong>
                                            <ul className="list-disc pl-5 mt-3 space-y-4">
                                                <li><strong className="text-[var(--theme-text-primary)]">GDs:</strong> Not all companies take GDs, depends on candidate strength. Keep in touch with current topics (Reddit, Quora, Google). Make sure to speak up and make a point!</li>
                                                <li><strong className="text-[var(--theme-text-primary)]">HR Round ("First impression is the last impression"):</strong>
                                                    <ul className="list-circle pl-5 mt-2 space-y-2 text-[var(--theme-text-muted)]">
                                                        <li><span className="text-[var(--theme-text-secondary)]">The Intro:</span> Craft your intro like a journey. Add your background (11 & 12), why you opted for engineering, Academic Journey through out 4 years showing growth, interests, extra curriculars etc. Make it clear, crisp and authentic.</li>
                                                        <li><span className="text-[var(--theme-text-secondary)]">Be Authentic:</span> Don't Brag or overclaim unnecessarily. Be realistic and grounded. Remember the points but don't recite the intro as if you are reading a book. It should feel like a convo.</li>
                                                        <li><span className="text-[var(--theme-text-secondary)]">Common Questions:</span> Family background, Comfortable for remote location, Strong and weak points, Why this role, Interests.</li>
                                                    </ul>
                                                </li>
                                            </ul>
                                        </div>

                                        <div className="bg-[var(--theme-surface-2)] p-4 rounded-xl border border-[var(--theme-border)]">
                                            <strong className="text-green-400 text-base">Round 3: Technical Round</strong>
                                            <p className="mt-1 text-[var(--theme-text-muted)] text-xs">Interview might feel overwhelming but it's more like you are giving college viva.</p>
                                            <ul className="list-disc pl-5 mt-3 space-y-2">
                                                <li><strong className="text-[var(--theme-text-primary)]">Prep:</strong> Prepare short notes on basics of your core subjects. At least prepare two subjects in and out that are the need of the role.</li>
                                                <li><strong className="text-[var(--theme-text-primary)]">Projects:</strong> Study all related terms, specification, future scope of development etc. Check frequently asked questions for the same role on net or ask seniors.</li>
                                                <li><strong className="text-[var(--theme-text-primary)]">Tips:</strong> Use same language the interviewer is asking question in. Don't panic if you fumble. Take your time to answer. Only bring a point if you are confident enough. If you don't know something don't beat around the bush. Simply say sorry I don't know or I can't recall at the moment. Honesty pays.</li>
                                                <li>Prepare a question if they give you an opportunity to ask (e.g. what we are expected to do in this role?)</li>
                                            </ul>
                                        </div>
                                    </div>
                                )
                            },
                            {
                                id: 3,
                                title: "3. Logistics, Difficulty & Process Time",
                                content: (
                                    <div className="space-y-4 text-sm text-[var(--theme-text-secondary)] leading-relaxed pb-2">
                                        <div>
                                            <strong className="text-[var(--theme-text-primary)]">Day Of Logistics:</strong> Wear tidy, ironed formal clothes and shoes. Always carry your own pen. Carry multiple copies of your resume in a transparent folder. Make sure to carry protein bars handy with you, sometimes you don't get time to have lunch in the hustle.
                                        </div>
                                        <div>
                                            <strong className="text-[var(--theme-text-primary)]">Difficulty level:</strong> All levels are doable. Generally technical rounds are tougher than other. HR rounds and GDs are more or less similar for every company.
                                        </div>
                                        <div>
                                            <strong className="text-[var(--theme-text-primary)]">Process time:</strong> Usually, it took one day for all the rounds. Sometimes companies shift their interviews on next day depending on schedules. Offer letter delivery depends on the company, stay in touch with your TPO.
                                        </div>
                                    </div>
                                )
                            },
                            {
                                id: 4,
                                title: "4. Mistakes to Avoid",
                                content: (
                                    <div className="space-y-4 text-sm text-[var(--theme-text-secondary)] leading-relaxed pb-2">
                                        <p><strong className="text-yellow-500">If you are in your 3rd year, trust me you are having your golden time to prepare.</strong></p>
                                        <ul className="list-disc pl-5 space-y-2">
                                            <li><strong className="text-[var(--theme-text-primary)]">Prepare strategically:</strong> Don't follow a lot of resources at once. It increases confusion and panic. Make a schedule that suits you and set daily targets that are realistic. This will come with experimentation so trust the process.</li>
                                            <li><strong className="text-[var(--theme-text-primary)]">Jumping Ahead:</strong> Don't move to other topics until you are not satisfied with the current one. Revisions are most important.</li>
                                            <li><strong className="text-[var(--theme-text-primary)]">Networking:</strong> Start building connections with seniors well before the placement season begins—not just when you need referrals, but to genuinely learn, grow, and get guidance.</li>
                                            <li><strong className="text-[var(--theme-text-primary)]">Fake Applications:</strong> Don't fill up for the companies that you are never interested in just for the sake of try. It sometimes doesn't play in your favour.</li>
                                            <li><strong className="text-[var(--theme-text-primary)]">Losing Patience:</strong> Placement seasons stretches from mid-July to end January (on campus). Don't loose patience.</li>
                                            <li><strong className="text-[var(--theme-text-primary)]">Resumes:</strong> Build your resume and ask for the feedback from any mentor before submitting it.</li>
                                            <li><strong className="text-[var(--theme-text-primary)]">Professors:</strong> Keep in touch with your professors. Sometimes they help you get internship through their connections.</li>
                                            <li><strong className="text-[var(--theme-text-primary)]">Cold Emailing:</strong> Cold e-mail wherever is possible. You might get 1 reply if you send 100.</li>
                                        </ul>
                                    </div>
                                )
                            },
                            {
                                id: 5,
                                title: "5. CTC & Golden Advice",
                                content: (
                                    <div className="space-y-4 text-sm text-[var(--theme-text-secondary)] leading-relaxed pb-2">
                                        <div className="bg-indigo-500/10 border border-indigo-500/20 p-4 rounded-xl">
                                            <p className="font-semibold text-indigo-400 mb-2">My golden advice to my 3rd year self would be:</p>
                                            <p className="mb-2">Don't worry if you feel you are the only one staying in the library to study while everyone else are not. Everyone has their own plans so do you. Some shows it some don't. Honestly sit down with yourself and list down what you are lacking in terms of academics or skills and start taking these bit by bit. Improvement won't come in a day but with consistency.</p>
                                            <p>Spending time in planning will save your time to invest in effective execution. Take out some time for breathing too! It's just a phase of life. Don't be hard on yourself, you have got this!</p>
                                        </div>
                                        <p><strong className="text-[var(--theme-text-primary)]">CTC:</strong> Every branch has its average package so don't only follow the figures. See the role, bonds, location, reviews of the company on Glassdoor or Ambition Box and senior's feedback about the company.</p>
                                        <div className="pt-4 border-t border-[var(--theme-border)] mt-4">
                                            <p className="font-medium text-[var(--theme-text-primary)] text-center italic">"To all my Junies, the time has come. Put all your efforts in your dreams whether its about placements or higher studies. Self-doubts would come but you never know until you make it. All the very best to you all!!"</p>
                                            <p className="text-center mt-3 text-xs text-[var(--theme-text-secondary)] opacity-70">— Lakshita Vatsa (Electrical Engineering, YMCA'20XX)</p>
                                        </div>
                                    </div>
                                )
                            }
                        ].map((guide) => (
                            <div key={guide.id} className="glass border border-[var(--theme-border)] rounded-2xl overflow-hidden transition-all duration-300 animate-fade-in-up hover:border-indigo-500/30 shadow-sm">
                                <button
                                    onClick={() => toggleGuide(guide.id)}
                                    className="w-full px-6 py-4 flex items-center justify-between text-left focus:outline-none"
                                >
                                    <h3 className={`font-bold transition-colors ${openGuideId === guide.id ? 'text-indigo-400' : 'text-[var(--theme-text-primary)]'}`}>
                                        {guide.title}
                                    </h3>
                                    <div className="w-8 h-8 rounded-full bg-[var(--theme-surface-2)] flex items-center justify-center shrink-0">
                                        {openGuideId === guide.id ? (
                                            <ChevronUp className="w-4 h-4 text-indigo-400" />
                                        ) : (
                                            <ChevronDown className="w-4 h-4 text-[var(--theme-text-secondary)]" />
                                        )}
                                    </div>
                                </button>

                                <div className={`px-6 overflow-hidden transition-all duration-300 ease-in-out ${openGuideId === guide.id ? 'max-h-[1000px] opacity-100 pb-6' : 'max-h-0 opacity-0'}`}>
                                    {guide.content}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {companies.length > 0 && (
                    <>
                        <div className="flex items-center gap-3 mb-6 mt-14">
                            <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center border border-yellow-500/20">
                                <Lightbulb className="w-5 h-5 text-yellow-500" />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold">Company-Specific Advice</h2>
                                <p className="text-xs text-[var(--theme-text-muted)] mt-0.5">Read experiences tailored for specific target companies</p>
                            </div>
                        </div>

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
                    </>
                )}
            </main>
        </div>
    );
};

export default SeniorAdvice;
