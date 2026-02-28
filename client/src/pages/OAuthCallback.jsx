import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

/**
 * OAuthCallback — landing page after Google redirects back
 * 
 * Google → /api/auth/google/callback → server creates JWT
 * → redirects to /auth/callback?token=JWT
 * → THIS page reads the token from URL, logs the user in, goes home
 */
const OAuthCallback = () => {
    const [searchParams] = useSearchParams();
    const { login } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const token = searchParams.get('token');
        const error = searchParams.get('error');

        if (error || !token) {
            navigate('/login?error=google_failed');
            return;
        }

        // Fetch user profile using the token we just got
        const fetchAndLogin = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/auth/me', {
                    headers: { Authorization: `Bearer ${token}` },
                });
                login(token, res.data);   // store token + user in AuthContext
                navigate('/');
            } catch (err) {
                console.error('OAuth callback error:', err);
                navigate('/login?error=google_failed');
            }
        };

        fetchAndLogin();
    }, []);

    return (
        <div className="min-h-screen bg-gray-950 flex items-center justify-center">
            <div className="text-center">
                <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                <p className="text-white font-medium">Signing you in with Google...</p>
            </div>
        </div>
    );
};

export default OAuthCallback;
