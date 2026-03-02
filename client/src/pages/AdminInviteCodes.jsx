import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AdminInviteCodes = () => {
    const { token } = useAuth();
    const H = { headers: { Authorization: `Bearer ${token}` } };

    const [codes, setCodes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [form, setForm] = useState({ label: '', max_uses: 1, custom_code: '', expires_at: '' });
    const [saving, setSaving] = useState(false);
    const [editId, setEditId] = useState(null);
    const [editForm, setEditForm] = useState({});
    const [copied, setCopied] = useState(null);

    const fetch = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/admin/invite-codes`, H);
            setCodes(res.data);
        } catch (err) { console.error(err); }
        setLoading(false);
    };

    useEffect(() => { fetch(); }, []);

    const handleGenerate = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/admin/invite-codes`, {
                label: form.label,
                max_uses: Number(form.max_uses),
                custom_code: form.custom_code || undefined,
                expires_at: form.expires_at || undefined,
            }, H);
            setForm({ label: '', max_uses: 1, custom_code: '', expires_at: '' });
            await fetch();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to generate code');
        }
        setSaving(false);
    };

    const handleDeactivate = async (id, is_active) => {
        try {
            await axios.put(`${import.meta.env.VITE_API_URL}/admin/invite-codes/${id}`, { is_active: !is_active }, H);
            await fetch();
        } catch (err) { alert('Failed'); }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this invite code permanently?')) return;
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/admin/invite-codes/${id}`, H);
            await fetch();
        } catch (err) { alert('Failed'); }
    };

    const handleSaveEdit = async (id) => {
        try {
            await axios.put(`${import.meta.env.VITE_API_URL}/admin/invite-codes/${id}`, editForm, H);
            setEditId(null);
            await fetch();
        } catch (err) { alert('Failed'); }
    };

    const copyToClipboard = (code) => {
        navigator.clipboard.writeText(code);
        setCopied(code);
        setTimeout(() => setCopied(null), 2000);
    };

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-white px-4 py-10">
            <div className="max-w-4xl mx-auto">

                <div className="mb-8">
                    <Link to="/admin" className="text-sm text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)]">← Admin Dashboard</Link>
                    <h1 className="text-2xl font-bold mt-2">🔑 Invite Codes</h1>
                    <p className="text-[var(--theme-text-secondary)] text-sm mt-1">Generate unique invite codes to control who can register</p>
                </div>

                {/* Generate form */}
                <form onSubmit={handleGenerate} className="bg-[var(--theme-surface-2)]/50 border border-[var(--theme-border-strong)] rounded-2xl p-6 mb-8">
                    <h2 className="font-bold text-sm text-[var(--theme-text-secondary)] mb-4">➕ Generate New Code</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                            placeholder="Label (e.g. Rahul's code)"
                            value={form.label}
                            onChange={e => setForm(f => ({ ...f, label: e.target.value }))}
                            className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500"
                        />
                        <input
                            placeholder="Custom code (optional, auto-generated if empty)"
                            value={form.custom_code}
                            onChange={e => setForm(f => ({ ...f, custom_code: e.target.value.toUpperCase() }))}
                            className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 tracking-widest font-mono"
                        />
                        <div>
                            <label className="text-xs text-[var(--theme-text-secondary)] mb-1 block">Max Uses (0 = unlimited)</label>
                            <input
                                type="number"
                                min="0"
                                value={form.max_uses}
                                onChange={e => setForm(f => ({ ...f, max_uses: e.target.value }))}
                                className="w-full bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-[var(--theme-text-secondary)] mb-1 block">Expires At (optional)</label>
                            <input
                                type="date"
                                value={form.expires_at}
                                onChange={e => setForm(f => ({ ...f, expires_at: e.target.value }))}
                                className="w-full bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>
                    </div>
                    <button
                        type="submit"
                        disabled={saving}
                        className="mt-4 w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-xl cursor-pointer disabled:opacity-50"
                    >
                        {saving ? 'Generating...' : '✨ Generate Invite Code'}
                    </button>
                </form>

                {/* Code list */}
                <div>
                    <h2 className="font-bold text-[var(--theme-text-secondary)] mb-4">All Codes ({codes.length})</h2>
                    {loading ? (
                        <p className="text-[var(--theme-text-muted)] text-sm text-center py-8">Loading...</p>
                    ) : codes.length === 0 ? (
                        <div className="text-center py-12 border border-dashed border-[var(--theme-border-strong)] rounded-2xl text-gray-600">
                            No codes yet — generate one above
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {codes.map(c => (
                                <div key={c._id} className={`bg-[var(--theme-surface-2)]/40 border rounded-2xl p-4 ${c.is_active ? 'border-[var(--theme-border-strong)]' : 'border-red-500/20 opacity-60'}`}>
                                    {editId === c._id ? (
                                        <div className="space-y-2">
                                            <input
                                                value={editForm.label || ''}
                                                onChange={e => setEditForm(f => ({ ...f, label: e.target.value }))}
                                                placeholder="Label"
                                                className="w-full bg-gray-700 border border-[var(--theme-border)] rounded-lg px-3 py-2 text-sm text-white outline-none"
                                            />
                                            <div className="flex gap-2">
                                                <input
                                                    type="number" min="0"
                                                    value={editForm.max_uses ?? c.max_uses}
                                                    onChange={e => setEditForm(f => ({ ...f, max_uses: Number(e.target.value) }))}
                                                    className="flex-1 bg-gray-700 border border-[var(--theme-border)] rounded-lg px-3 py-2 text-sm text-white outline-none"
                                                    placeholder="Max uses"
                                                />
                                                <button onClick={() => handleSaveEdit(c._id)} className="px-4 py-2 bg-green-600 rounded-lg text-sm font-semibold cursor-pointer">Save</button>
                                                <button onClick={() => setEditId(null)} className="px-4 py-2 bg-gray-700 rounded-lg text-sm cursor-pointer">Cancel</button>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-4 flex-wrap">
                                            {/* Code */}
                                            <div className="flex items-center gap-2">
                                                <code className="font-mono font-bold text-blue-300 text-lg tracking-widest">{c.code}</code>
                                                <button
                                                    onClick={() => copyToClipboard(c.code)}
                                                    className="text-xs text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)] cursor-pointer"
                                                >
                                                    {copied === c.code ? '✅' : '📋'}
                                                </button>
                                            </div>

                                            {/* Label */}
                                            <span className="text-sm text-[var(--theme-text-secondary)]">{c.label || <span className="text-gray-600 italic">No label</span>}</span>

                                            {/* Usage */}
                                            <span className="text-xs text-[var(--theme-text-muted)]">
                                                {c.used_count} / {c.max_uses === 0 ? '∞' : c.max_uses} used
                                            </span>

                                            {/* Status badge */}
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${!c.is_active ? 'bg-red-500/20 text-red-400' :
                                                    (c.max_uses > 0 && c.used_count >= c.max_uses) ? 'bg-gray-500/20 text-[var(--theme-text-secondary)]' :
                                                        'bg-green-500/20 text-green-400'
                                                }`}>
                                                {!c.is_active ? 'Deactivated' : (c.max_uses > 0 && c.used_count >= c.max_uses) ? 'Exhausted' : 'Active'}
                                            </span>

                                            {/* Who used it */}
                                            {c.used_by?.length > 0 && (
                                                <span className="text-xs text-gray-600">
                                                    Used by: {c.used_by.map(u => u.name || u.email).join(', ')}
                                                </span>
                                            )}

                                            {c.expires_at && (
                                                <span className="text-xs text-gray-600">
                                                    Expires: {new Date(c.expires_at).toLocaleDateString()}
                                                </span>
                                            )}

                                            {/* Actions */}
                                            <div className="ml-auto flex gap-2">
                                                <button
                                                    onClick={() => { setEditId(c._id); setEditForm({ label: c.label, max_uses: c.max_uses }); }}
                                                    className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer"
                                                >Edit</button>
                                                <button
                                                    onClick={() => handleDeactivate(c._id, c.is_active)}
                                                    className="text-xs text-yellow-400 hover:text-yellow-300 cursor-pointer"
                                                >
                                                    {c.is_active ? 'Deactivate' : 'Reactivate'}
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(c._id)}
                                                    className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
                                                >Delete</button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminInviteCodes;
