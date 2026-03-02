import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

/**
 * OAuthCallback — landing page after Google redirects back.
 *
 * Two cases:
 * 1. Existing user → server sends ?token=JWT → log in and go home ✅
 * 2. New user → server sends ?needs_invite=true&name=X&email=Y
 *    → show invite code form before creating account
 */
const OAuthCallback = () => {
    const [searchParams] = useSearchParams();
    const { login } = useAuth();
    const navigate = useNavigate();

    // Invite code flow state
    const needsInvite = searchParams.get('needs_invite') === 'true';
    const googleName = searchParams.get('name') || '';
    const googleEmail = searchParams.get('email') || '';
    const googleId = searchParams.get('google_id') || '';

    const [inviteCode, setInviteCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    // Case 1: Existing user — auto login from token in URL
    useEffect(() => {
        if (needsInvite) return; // Show invite form instead

        const token = searchParams.get('token');
        const err = searchParams.get('error');

        if (err || !token) {
            navigate('/login?error=google_failed');
            return;
        }

        const fetchAndLogin = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/auth/me`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                login(token, res.data);
                navigate('/');
            } catch (e) {
                console.error('OAuth callback error:', e);
                navigate('/login?error=google_failed');
            }
        };
        fetchAndLogin();
    }, []);

    // Case 2: New Google user — submit invite code
    const handleInviteSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/google/complete`, {
                name: googleName,
                email: googleEmail,
                google_id: googleId,
                invite_code: inviteCode,
            });
            login(res.data.token, res.data.user);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Something went wrong');
        }
        setLoading(false);
    };

    // ── Loading spinner for Case 1 ──
    if (!needsInvite) {
        return (
            <div className="min-h-screen bg-[var(--theme-bg)] flex items-center justify-center">
                <div className="text-center">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                    <p className="text-white font-medium">Signing you in with Google...</p>
                </div>
            </div>
        );
    }

    // ── Invite code form for Case 2 (new Google user) ──
    return (
        <div className="min-h-screen bg-[var(--theme-bg)] flex items-center justify-center p-4">
            <div className="bg-[var(--theme-surface)] border border-[var(--theme-border-strong)] rounded-2xl p-8 w-full max-w-sm text-white">
                {/* Google profile preview */}
                <div className="text-center mb-6">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-green-500 flex items-center justify-center text-2xl mx-auto mb-3">
                        {googleName?.[0]?.toUpperCase() || 'G'}
                    </div>
                    <p className="font-semibold text-lg">{googleName}</p>
                    <p className="text-[var(--theme-text-secondary)] text-sm">{googleEmail}</p>
                </div>

                <p className="text-center text-sm text-[var(--theme-text-secondary)] mb-6">
                    🔑 This platform is invite-only. Enter your invite code to complete sign up.
                </p>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl mb-4">
                        {error}
                    </div>
                )}

                <form onSubmit={handleInviteSubmit} className="space-y-4">
                    <input
                        type="text"
                        placeholder="INVITE CODE"
                        value={inviteCode}
                        onChange={e => setInviteCode(e.target.value.toUpperCase())}
                        required
                        className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border)] rounded-xl px-4 py-3 text-white placeholder-gray-500 outline-none focus:border-blue-500 font-mono tracking-[0.3em] text-center uppercase text-lg"
                    />
                    <button
                        type="submit"
                        disabled={loading || !inviteCode.trim()}
                        className="w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl cursor-pointer transition-all"
                    >
                        {loading ? 'Verifying...' : 'Complete Sign Up →'}
                    </button>
                </form>

                <p className="text-center text-xs text-gray-600 mt-4">
                    Don't have a code? Ask Himanshu.
                </p>
            </div>
        </div>
    );
};

export default OAuthCallback;
