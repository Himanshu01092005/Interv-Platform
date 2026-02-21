import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';

// // Dummy data (later you'll fetch this from the API)
// const dummyCompany = {
//     _id: '1',
//     name: 'Samsung R&D',
//     logo: 'https://cdn.worldvectorlogo.com/logos/samsung-8.svg',
//     description:
//         'Samsung R&D Institute India is a premier research and development center focused on cutting-edge technology innovations in mobile, AI, and semiconductor domains.',
//     visiting_ymca: true,
//     rounds: [
//         {
//             _id: 'r1',
//             round_order: 1,
//             round_type: 'aptitude',
//             resources: [
//                 { title: 'Aptitude Preparation Guide', link: 'https://www.indiabix.com/' },
//                 { title: 'Quantitative Aptitude by RS Aggarwal', link: '#' },
//             ],
//         },
//         {
//             _id: 'r2',
//             round_order: 2,
//             round_type: 'dsa',
//             resources: [
//                 { title: 'Striver SDE Sheet', link: 'https://takeuforward.org/' },
//                 { title: 'NeetCode 150', link: 'https://neetcode.io/practice' },
//             ],
//         },
//     ],
// };

// Maps round_type to a nice label and emoji
const roundLabels = {
    aptitude: { label: 'Aptitude Test', emoji: '🧠' },
    technical_mcq: { label: 'Technical MCQ', emoji: '💻' },
    dsa: { label: 'DSA Coding Round', emoji: '⚡' },
    ai_interview: { label: 'AI Interview', emoji: '🤖' },
};

const Company = () => {
    const { id } = useParams();
    const [company, setCompany] = useState(null);

    useEffect(() => {
        axios.get(`http://localhost:5000/api/companies/${id}`)
            .then((res) => {
                setCompany(res.data);
            })
            .catch((err) => {
                console.error('Error fetching company:', err);
            });
    }, [id]);

    // Show loading while data is being fetched
    if (!company) {
        return <p className="p-6 text-gray-500">Loading company...</p>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 pr-72">
            {/* Back link */}
            <Link to="/" className="text-blue-500 hover:text-blue-700 text-sm mb-6 inline-block">
                ← Back to Home
            </Link>

            {/* Company Header */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-8 flex items-center gap-6">
                <img
                    src={company.logo}
                    alt={company.name}
                    className="w-20 h-20 object-contain bg-gray-100 rounded-lg p-2"
                />
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold text-gray-800">{company.name}</h1>
                        {company.visiting_ymca && (
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full font-medium">
                                Visiting YMCA
                            </span>
                        )}
                    </div>
                    <p className="text-gray-500 mt-2 leading-relaxed">{company.description}</p>
                </div>
            </div>

            {/* Roadmap Title */}
            <h2 className="text-xl font-bold text-gray-800 mb-6">Interview Roadmap</h2>

            {/* Timeline */}
            <div className="relative">
                {company.rounds.map((round, index) => {
                    const info = roundLabels[round.round_type] || { label: round.round_type, emoji: '📋' };
                    const isLast = index === company.rounds.length - 1;

                    return (
                        <div key={round._id} className="flex gap-4">
                            {/* Left side: Circle + Vertical Line */}
                            <div className="flex flex-col items-center">
                                {/* Circle */}
                                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white text-lg shrink-0">
                                    {info.emoji}
                                </div>
                                {/* Vertical Connector Line */}
                                {!isLast && <div className="w-0.5 bg-blue-200 flex-1 min-h-8"></div>}
                            </div>

                            {/* Right side: Round Card */}
                            <div className={`bg-white rounded-xl shadow-sm border border-gray-100 p-5 flex-1 ${!isLast ? 'mb-6' : ''}`}>
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <span className="text-xs text-blue-500 font-semibold uppercase">
                                            Round {round.round_order}
                                        </span>
                                        <h3 className="text-lg font-bold text-gray-800">{info.label}</h3>
                                    </div>
                                    <Link
                                        to={`/company/${id}/round/${round._id}`}
                                        className="text-sm bg-blue-50 text-blue-600 px-3 py-1.5 rounded-lg hover:bg-blue-100 transition-colors font-medium"
                                    >
                                        View Details →
                                    </Link>
                                </div>

                                {/* Resources */}
                                {round.resources.length > 0 && (
                                    <div>
                                        <p className="text-xs text-gray-400 uppercase font-semibold mb-2">Resources</p>
                                        <ul className="space-y-1">
                                            {round.resources.map((res, i) => (
                                                <li key={i}>
                                                    <a
                                                        href={res.link}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="text-sm text-gray-600 hover:text-blue-500 transition-colors"
                                                    >
                                                        📄 {res.title}
                                                    </a>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default Company;
