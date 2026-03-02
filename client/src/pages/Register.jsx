import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import Logo from '../assets/Pokecut_1772436376369.png';

const Field = ({ label, hint, ...props }) => (
    <div>
        <label className="block text-xs font-medium text-[var(--theme-text-secondary)] mb-1.5 ml-0.5">{label}</label>
        <input
            {...props}
            className="w-full bg-white/[0.06] border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 outline-none focus:border-indigo-500/70 focus:bg-white/[0.09] transition-all duration-200"
        />
        {hint && <p className="text-xs text-gray-600 mt-1 ml-0.5">{hint}</p>}
    </div>
);

const Register = () => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [college, setCollege] = useState('YMCA');
    const [inviteCode, setInviteCode] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            setError('Please enter a valid email address');
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/auth/register`, {
                name, email, phone, password, college, invite_code: inviteCode,
            });
            login(res.data.token, res.data.user);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed');
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden"
            style={{ background: 'var(--color-bg)' }}>

            {/* Ambient orbs */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="animate-float absolute -top-32 -right-32 w-96 h-96 rounded-full opacity-20"
                    style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }} />
                <div className="animate-float absolute -bottom-40 -left-24 w-80 h-80 rounded-full opacity-15"
                    style={{ background: 'radial-gradient(circle, #f97316 0%, transparent 70%)', animationDelay: '-6s' }} />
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

                <div className="mb-6">
                    <h1 className="text-2xl font-bold text-white">Create account</h1>
                    <p className="text-[var(--theme-text-muted)] text-sm mt-1">Invite-only — ask Admin for your code</p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/25 text-red-400 text-sm px-4 py-3 rounded-xl mb-5 animate-fade-in">
                        ⚠️ {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Full Name" type="text" value={name} onChange={e => setName(e.target.value)} placeholder="Name" required />
                        <Field label="College" type="text" value={college} onChange={e => setCollege(e.target.value)} placeholder="YMCA" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Field label="Email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
                        <Field label="Phone (Optional)" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="+91..." />
                    </div>
                    <Field label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" required minLength={6} />
                    <Field
                        label="🔑 Invite Code"
                        type="text"
                        value={inviteCode}
                        onChange={e => setInviteCode(e.target.value.toUpperCase())}
                        placeholder="ENTER CODE"
                        required
                        hint="This platform is invite-only. Contact the admin."
                        style={{ letterSpacing: '0.15em' }}
                    />

                    <button type="submit" disabled={loading}
                        className="w-full gradient-brand text-white font-semibold py-3 rounded-xl transition-all duration-200 hover:opacity-90 hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-2"
                        style={{ boxShadow: '0 4px 24px rgba(99,102,241,0.35)' }}>
                        {loading ? (
                            <span className="flex items-center justify-center gap-2">
                                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Creating account...
                            </span>
                        ) : 'Create Account'}
                    </button>
                </form>

                <p className="text-center text-sm text-[var(--theme-text-muted)] mt-6">
                    Already have an account?{' '}
                    <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition-colors">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
};

export default Register;
