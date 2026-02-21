import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AptitudeRound from '../components/AptitudeRound';
import DSARound from '../components/DSARound';
import InterviewRoom from '../components/InterviewRoom';

const Round = () => {
    const { id, roundId } = useParams();
    const [round, setRound] = useState(null);

    useEffect(() => {
        axios.get(`http://localhost:5000/api/rounds/${roundId}`)
            .then((res) => {
                setRound(res.data);
            })
            .catch((err) => {
                console.error('Error fetching round:', err);
            });
    }, [roundId]);

    if (!round) {
        return <p className="p-6 text-gray-500">Loading round...</p>;
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6 pr-72">
            {/* Back link */}
            <Link
                to={`/company/${id}`}
                className="text-blue-500 hover:text-blue-700 text-sm mb-6 inline-block"
            >
                ← Back to Company
            </Link>

            {/* Round Header */}
            <div className="mb-6">
                <span className="text-xs text-blue-500 font-semibold uppercase">
                    Round {round.round_order}
                </span>
                <h1 className="text-2xl font-bold text-gray-800 capitalize">
                    {round.round_type.replace('_', ' ')}
                </h1>
            </div>

            {/* Render the right component based on round type */}
            {round.round_type === 'aptitude' && <AptitudeRound round={round} />}
            {round.round_type === 'dsa' && <DSARound round={round} />}
            {round.round_type === 'ai_interview' && <InterviewRoom round={round} />}

            {/* For other round types, show a placeholder */}
            {round.round_type !== 'aptitude' && round.round_type !== 'dsa' && round.round_type !== 'ai_interview' && (
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                    <p className="text-gray-500">This round type is coming soon!</p>

                    {/* Show resources if available */}
                    {round.resources && round.resources.length > 0 && (
                        <div className="mt-4">
                            <p className="text-xs text-gray-400 uppercase font-semibold mb-2">Resources</p>
                            <ul className="space-y-1">
                                {round.resources.map((res, i) => (
                                    <li key={i}>
                                        <a
                                            href={res.link}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-sm text-blue-500 hover:text-blue-700"
                                        >
                                            📄 {res.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default Round;
