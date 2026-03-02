import { useParams, Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from 'axios';
import AptitudeRound from '../components/AptitudeRound';
import QuestionSheet from '../components/QuestionSheet';  // ← Striver-style list (no editor)
import InterviewRoom from '../components/InterviewRoom';

const Round = () => {
    const { id, roundId } = useParams();
    const [round, setRound] = useState(null);

    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/rounds/${roundId}`)
            .then((res) => { setRound(res.data); })
            .catch((err) => { console.error('Error fetching round:', err); });
    }, [roundId]);

    if (!round) {
        return <p className="p-6 text-[var(--theme-text-muted)]">Loading round...</p>;
    }

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-white p-6">
            {/* Back link */}
            <Link
                to={`/company/${id}`}
                className="text-blue-400 hover:text-blue-300 text-sm mb-6 inline-block"
            >
                ← Back to Company
            </Link>

            {/* Round Header */}
            <div className="mb-6">
                <span className="text-xs text-blue-400 font-semibold uppercase">
                    Round {round.round_order}
                </span>
                <h1 className="text-2xl font-bold text-white capitalize mt-1">
                    {round.title || round.round_type.replace('_', ' ')}
                </h1>
            </div>

            {/* Render the right component based on round type */}
            {round.round_type === 'aptitude' && <AptitudeRound round={round} />}
            {round.round_type === 'dsa' && <QuestionSheet roundId={round._id} companyId={id} />}
            {round.round_type === 'ai_interview' && <InterviewRoom round={round} />}
            {round.round_type === 'technical_mcq' && <AptitudeRound round={round} />}

            {/* fallback */}
            {!['aptitude', 'dsa', 'ai_interview', 'technical_mcq'].includes(round.round_type) && (
                <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-xl p-6">
                    <p className="text-[var(--theme-text-secondary)]">This round type is coming soon!</p>
                </div>
            )}
        </div>
    );
};

export default Round;
