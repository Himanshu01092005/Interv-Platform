import { useParams } from 'react-router-dom';

const Round = () => {
    const { id, roundId } = useParams();

    return (
        <div>
            <h1>Round Detail Page</h1>
            <p>Company ID: {id}</p>
            <p>Round ID: {roundId}</p>
        </div>
    );
};

export default Round;
