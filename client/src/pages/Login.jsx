import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Pokecut_1772436376369.png';

// ─── Reusable input field ───
const Field = ({ label, ...props }) => (
    <div>
        <label className="block text-xs font-medium text-[var(--theme-text-secondary)] mb-1.5 ml-0.5">{label}</label>
        <input
            {...props}
            className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-indigo-500/70 focus:bg-white/[0.09] transition-all duration-200"
        />
    </div>
);

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [inviteCode, setInviteCode] = useState('');
    const [searchParams] = useSearchParams();
    const [error, setError] = useState(
        searchParams.get('error') === 'google_failed' ? 'Google sign-in failed. Please try again.' : ''
    );
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/login`, { email, password });
            login(res.data.token, res.data.user);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
            style={{ background: 'var(--color-bg)' }}>

            {/* Ambient orbs */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="animate-float absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-20"
                    style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }} />
                <div className="animate-float absolute -bottom-40 -right-24 w-80 h-80 rounded-full opacity-15"
                    style={{ background: 'radial-gradient(circle, #f97316 0%, transparent 70%)', animationDelay: '-5s' }} />
                <div className="animate-float absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-[0.04]"
                    style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)', animationDelay: '-9s' }} />
            </div>

            {/* Card */}
            <div className="glass-strong rounded-3xl p-8 w-full max-w-md animate-fade-in-up relative z-10"
                style={{ boxShadow: '0 0 0 1px rgba(255,255,255,0.08), 0 32px 64px rgba(0,0,0,0.5)' }}>

                {/* Logo */}
                <div className="flex justify-center mb-6">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center bg-[var(--theme-surface-2)] shadow-lg shadow-indigo-500/10">
                        <img src={Logo} alt="Interv" className="w-8 h-8 object-contain drop-shadow" />
                    </div>
                </div>

                {/* Heading */}
                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-white">Welcome back</h1>
                    <p className="text-[var(--theme-text-muted)] text-sm mt-1">Sign in to continue your prep</p>
                </div>

                {/* Error */}
                {error && (
                    <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-sm px-4 py-3 rounded-xl mb-5 animate-fade-in">
                        ⚠️ {error}
                    </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    <Field label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
                    <Field label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required />

                    <button type="submit" disabled={loading}
                        className="w-full gradient-brand text-white font-semibold py-3 rounded-xl transition-all duration-200 hover:opacity-90 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-2"
                        style={{ boxShadow: '0 4px 24px rgba(99,102,241,0.35)' }}>
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Signing in...
                            </span>
                        ) : 'Sign In'}
                    </button>
                </form>

                {/* Divider */}
                <div className="flex items-center gap-3 my-5">
                    <div className="flex-1 h-px bg-white/[0.08]" />
                    <span className="text-xs text-gray-600 font-medium">OR</span>
                    <div className="flex-1 h-px bg-white/[0.08]" />
                </div>

                {/* Google */}
                <a href={`${import.meta.env.VITE_API_URL}/auth/google`}
                    className="flex items-center justify-center gap-3 w-full bg-white/[0.05] border border-white/10 rounded-xl py-3 hover:bg-white/[0.10] hover:border-white/20 transition-all duration-200 text-sm font-medium text-[var(--theme-text-secondary)] cursor-pointer">
                    <svg width="18" height="18" viewBox="0 0 48 48">
                        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.2l6.8-6.8C35.8 2.3 30.2 0 24 0 14.8 0 6.9 5.4 3 13.3l7.9 6.1C12.7 13.4 17.9 9.5 24 9.5z" />
                        <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17z" />
                        <path fill="#FBBC05" d="M10.9 28.6A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.6L2.4 13.3A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l8.3-6.2z" />
                        <path fill="#34A853" d="M24 48c6.2 0 11.4-2 15.2-5.5l-7.5-5.8c-2 1.4-4.6 2.2-7.7 2.2-6.1 0-11.3-3.9-13.1-9.4l-8.3 6.2C6.8 42.5 14.8 48 24 48z" />
                    </svg>
                    Continue with Google
                </a>

                {/* Invite code hint */}
                <p className="text-xs text-gray-600 text-center mt-3">
                    New via Google? You'll need an invite code on the next step.
                </p>

                {/* Register link */}
                <p className="text-center text-sm text-[var(--theme-text-muted)] mt-6">
                    No account?{' '}
                    <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                        Register here
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Login;
