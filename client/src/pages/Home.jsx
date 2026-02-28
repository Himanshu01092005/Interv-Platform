import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import FloatingList from '../components/FloatingList';
import { useAuth } from '../context/AuthContext';

const Home = () => {
    const [companies, setCompanies] = useState([]);
    const [ymcaFilter, setYmcaFilter] = useState(false);
    const { user, logout } = useAuth();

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
            {/* Nav */}
            <div className="flex items-center justify-between p-6 pb-0">
                <div>
                    <h1 className="text-3xl font-bold">Home Page</h1>
                    <p className="text-gray-600">Welcome, {user?.name || 'Student'}</p>
                </div>
                <div className="flex items-center gap-3">
                    <Link
                        to="/off-campus"
                        className="text-sm bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors font-medium"
                    >
                        🏢 Companies
                    </Link>
                    <Link
                        to="/quick-interview"
                        className="text-sm bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors font-medium"
                    >
                        🎯 Quick Interview
                    </Link>
                    <Link
                        to="/dashboard"
                        className="text-sm bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors font-medium"
                    >
                        📊 Dashboard
                    </Link>
                    <button
                        onClick={logout}
                        className="text-sm text-red-500 hover:text-red-700 font-medium cursor-pointer"
                    >
                        Logout
                    </button>
                </div>
            </div>

            <FloatingList
                companies={companies}
                isYmcaOnly={ymcaFilter}
                onToggle={() => setYmcaFilter(!ymcaFilter)}
            />
        </div>
    );
};

export default Home;
