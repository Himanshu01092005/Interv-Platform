import { useState, useEffect } from 'react';
import axios from 'axios';
import FloatingList from '../components/FloatingList';

const Home = () => {
    const [companies, setCompanies] = useState([]);
    const [ymcaFilter, setYmcaFilter] = useState(false);

    useEffect(() => {
        axios.get('http://localhost:5000/api/companies')
            .then((res) => {
                setCompanies(res.data);
            })
            .catch((err) => {
                console.error('Error fetching companies:', err);
            });
    }, []);

    return (
        <div>
            <h1 className="text-3xl font-bold p-6">Home Page</h1>
            <p className="px-6 text-gray-600">Welcome to the Interview Platform</p>

            <FloatingList
                companies={companies}
                isYmcaOnly={ymcaFilter}
                onToggle={() => setYmcaFilter(!ymcaFilter)}
            />
        </div>
    );
};

export default Home;
