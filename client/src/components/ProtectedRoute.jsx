import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
    const { isAuthenticated, loading } = useAuth();

    // Still checking token — show nothing yet
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <p className="text-[var(--theme-text-secondary)]">Loading...</p>
            </div>
        );
    }

    // Not logged in — redirect to login
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    // Logged in — show the actual page
    return children;
};

export default ProtectedRoute;
