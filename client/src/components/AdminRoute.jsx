import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

/**
 * AdminRoute — only renders children if the user is an admin.
 * 
 * How it works:
 * 1. useAuth() gives us the current user + loading state
 * 2. If still loading auth state → show spinner (don't redirect yet)
 * 3. If not logged in → redirect to /login
 * 4. If logged in but not admin → redirect to /  (home, with a message)
 * 5. If admin → render the page normally
 */
const AdminRoute = ({ children }) => {
    const { user, isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <p className="text-[var(--theme-text-secondary)]">Loading...</p>
            </div>
        );
    }

    if (!isAuthenticated) return <Navigate to="/login" replace />;

    if (user?.role !== 'admin') {
        return <Navigate to="/" replace />;
    }

    return children;
};

export default AdminRoute;
