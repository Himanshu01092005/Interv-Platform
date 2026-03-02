import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const PLATFORMS = ['LeetCode', 'GeeksForGeeks', 'HackerRank', 'Codeforces', 'YouTube', 'Article', 'Other'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'N/A'];
const PLATFORM_ICONS = {
    LeetCode: '🟠', GeeksForGeeks: '🟢', HackerRank: '🟩',
    Codeforces: '🔵', YouTube: '🔴', Article: '📄', Other: '🔗',
};

const EMPTY_FORM = {
    company: '', section: '', title: '', url: '',
    platform: 'LeetCode', difficulty: 'Medium', topic: '',
};

/**
 * AdminResources — now loads all companies from MongoDB (not hardcoded).
 * Works for BOTH on-campus and off-campus companies.
 * The `company` field in Resource is now the MongoDB _id string.
 */
const AdminResources = () => {
    const { token } = useAuth();
    const H = { headers: { Authorization: `Bearer ${token}` } };

    const [allCompanies, setAllCompanies] = useState([]);
    const [selectedCompany, setSelectedCompany] = useState(null); // full company object
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(false);
    const [companiesLoading, setCompaniesLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // 'all' | 'on_campus' | 'off_campus'

    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const [editId, setEditId] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    // Load all companies from MongoDB
    useEffect(() => {
        axios.get(`${import.meta.env.VITE_API_URL}/admin/companies`, H)
            .then(res => {
                setAllCompanies(res.data);
                if (res.data.length > 0) {
                    setSelectedCompany(res.data[0]);
                    setForm(f => ({ ...f, company: res.data[0]._id }));
                }
            })
            .catch(err => console.error(err))
            .finally(() => setCompaniesLoading(false));
    }, []);

    const fetchResources = async (companyId) => {
        if (!companyId) return;
        setLoading(true);
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/admin/resources?company=${companyId}`, H);
            setResources(res.data);
        } catch (err) { console.error(err); }
        setLoading(false);
    };

    const handleCompanySelect = (company) => {
        setSelectedCompany(company);
        setForm(f => ({ ...f, company: company._id }));
        setEditId(null);
        fetchResources(company._id);
    };

    useEffect(() => {
        if (selectedCompany?._id) fetchResources(selectedCompany._id);
    }, [selectedCompany]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title || !form.url) return alert('Title and URL are required');
        if (!form.company) return alert('Please select a company first');
        setSaving(true);
        try {
            if (editId) {
                await axios.put(`${import.meta.env.VITE_API_URL}/admin/resources/${editId}`, form, H);
            } else {
                await axios.post(`${import.meta.env.VITE_API_URL}/admin/resources`, form, H);
            }
            setForm({ ...EMPTY_FORM, company: selectedCompany?._id || '' });
            setEditId(null);
            await fetchResources(selectedCompany._id);
        } catch (err) {
            alert('Failed: ' + (err.response?.data?.message || err.message));
        }
        setSaving(false);
    };

    const handleEdit = (r) => {
        setEditId(r._id);
        setForm({ company: r.company, section: r.section, title: r.title, url: r.url, platform: r.platform, difficulty: r.difficulty, topic: r.topic });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/admin/resources/${id}`, H);
            setDeleteConfirm(null);
            await fetchResources(selectedCompany._id);
        } catch (err) {
            alert('Delete failed: ' + (err.response?.data?.message || err.message));
        }
    };

    const sections = resources.reduce((acc, r) => {
        const key = r.section || 'General';
        if (!acc[key]) acc[key] = [];
        acc[key].push(r);
        return acc;
    }, {});

    const filteredCompanies = allCompanies.filter(c => {
        if (filter === 'on_campus') return !c.is_off_campus;
        if (filter === 'off_campus') return c.is_off_campus;
        return true;
    });

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-white px-4 py-10">
            <div className="max-w-5xl mx-auto">

                {/* Header */}
                <div className="mb-8">
                    <Link to="/admin" className="text-sm text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)]">← Admin Dashboard</Link>
                    <h1 className="text-2xl font-bold mt-2">🔗 Resource Manager</h1>
                    <p className="text-[var(--theme-text-secondary)] text-sm mt-1">Add curated LeetCode/GFG/YouTube links for any company's practice sheet</p>
                </div>

                <div className="flex flex-col lg:flex-row gap-6">

                    {/* ─── LEFT: Company Selector ─── */}
                    <aside className="lg:w-64 flex-shrink-0">
                        {/* Filter tabs */}
                        <div className="flex gap-1 mb-3">
                            {[
                                { key: 'all', label: 'All' },
                                { key: 'on_campus', label: '🏫 YMCA' },
                                { key: 'off_campus', label: '🌐 Off-campus' },
                            ].map(({ key, label }) => (
                                <button key={key} onClick={() => setFilter(key)}
                                    className={`flex-1 text-xs py-1.5 rounded-lg font-medium cursor-pointer transition-all ${filter === key ? 'bg-blue-600 text-white' : 'bg-[var(--theme-surface-2)] text-[var(--theme-text-secondary)] hover:text-white'}`}>
                                    {label}
                                </button>
                            ))}
                        </div>

                        {companiesLoading ? (
                            <div className="text-[var(--theme-text-muted)] text-sm py-4 text-center">Loading...</div>
                        ) : (
                            <div className="space-y-1 max-h-[70vh] overflow-y-auto">
                                {filteredCompanies.map(c => (
                                    <button key={c._id} onClick={() => handleCompanySelect(c)}
                                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-left text-sm transition-all cursor-pointer ${selectedCompany?._id === c._id ? 'bg-blue-600 text-white' : 'text-[var(--theme-text-secondary)] hover:bg-[var(--theme-surface-2)]'}`}>
                                        <span className="text-base">{c.icon || '🏢'}</span>
                                        <span className="flex-1 truncate font-medium">{c.name}</span>
                                        <span className={`text-xs px-1.5 py-0.5 rounded flex-shrink-0 ${c.is_off_campus ? 'bg-purple-500/20 text-purple-300' : 'bg-green-500/20 text-green-300'}`}>
                                            {c.is_off_campus ? 'Off' : 'YMCA'}
                                        </span>
                                    </button>
                                ))}
                                {filteredCompanies.length === 0 && (
                                    <div className="text-gray-600 text-sm text-center py-6">No companies found</div>
                                )}
                            </div>
                        )}
                    </aside>

                    {/* ─── RIGHT: Form + List ─── */}
                    <div className="flex-1 min-w-0">
                        {!selectedCompany ? (
                            <div className="py-20 text-center text-gray-600 border border-dashed border-[var(--theme-border-strong)] rounded-2xl">
                                Select a company on the left
                            </div>
                        ) : (
                            <>
                                <h2 className="text-lg font-bold mb-4">
                                    {selectedCompany.icon} {selectedCompany.name}
                                    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full font-normal ${selectedCompany.is_off_campus ? 'bg-purple-500/20 text-purple-400' : 'bg-green-500/20 text-green-400'}`}>
                                        {selectedCompany.is_off_campus ? 'Off-campus' : 'YMCA / On-campus'}
                                    </span>
                                </h2>

                                {/* Add/Edit Form */}
                                <form onSubmit={handleSubmit} className="bg-[var(--theme-surface-2)]/50 border border-[var(--theme-border-strong)] rounded-2xl p-6 mb-6">
                                    <h3 className="font-bold mb-4 text-sm text-[var(--theme-text-secondary)]">
                                        {editId ? '✏️ Edit Resource' : '➕ Add Resource'}
                                        {editId && (
                                            <button type="button" onClick={() => { setEditId(null); setForm({ ...EMPTY_FORM, company: selectedCompany._id }); }}
                                                className="ml-3 text-xs text-[var(--theme-text-muted)] hover:text-[var(--theme-text-secondary)] cursor-pointer">
                                                Cancel
                                            </button>
                                        )}
                                    </h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div className="sm:col-span-2">
                                            <input name="title" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                                placeholder="Resource title (e.g. Two Sum)*" required
                                                className="w-full bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm placeholder-gray-500 outline-none focus:border-blue-500" />
                                        </div>
                                        <div className="sm:col-span-2">
                                            <input name="url" value={form.url} onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
                                                placeholder="URL (LeetCode / GFG / YouTube)*" required
                                                className="w-full bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm placeholder-gray-500 outline-none focus:border-blue-500" />
                                        </div>
                                        <input name="section" value={form.section} onChange={e => setForm(f => ({ ...f, section: e.target.value }))}
                                            placeholder="Section (e.g. Arrays & Hashing)"
                                            className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm placeholder-gray-500 outline-none focus:border-blue-500" />
                                        <input name="topic" value={form.topic} onChange={e => setForm(f => ({ ...f, topic: e.target.value }))}
                                            placeholder="Topic tag (e.g. HashMap)"
                                            className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm placeholder-gray-500 outline-none focus:border-blue-500" />
                                        <select name="platform" value={form.platform} onChange={e => setForm(f => ({ ...f, platform: e.target.value }))}
                                            className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 cursor-pointer">
                                            {PLATFORMS.map(p => <option key={p} value={p}>{PLATFORM_ICONS[p]} {p}</option>)}
                                        </select>
                                        <select name="difficulty" value={form.difficulty} onChange={e => setForm(f => ({ ...f, difficulty: e.target.value }))}
                                            className="bg-gray-700 border border-[var(--theme-border)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 cursor-pointer">
                                            {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                                        </select>
                                    </div>
                                    <button type="submit" disabled={saving}
                                        className="mt-4 w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl cursor-pointer">
                                        {saving ? 'Saving...' : editId ? '💾 Update Resource' : '➕ Add Resource'}
                                    </button>
                                </form>

                                {/* Resource List */}
                                {loading ? (
                                    <div className="text-[var(--theme-text-muted)] text-sm py-8 text-center">Loading resources...</div>
                                ) : resources.length === 0 ? (
                                    <div className="text-center py-12 border border-dashed border-[var(--theme-border-strong)] rounded-2xl text-gray-600">
                                        <p className="text-3xl mb-2">📋</p>
                                        <p>No resources yet — add the first one above</p>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <p className="text-sm text-[var(--theme-text-secondary)]">{resources.length} resources total</p>
                                        {Object.entries(sections).map(([sectionName, items]) => (
                                            <div key={sectionName}>
                                                <p className="text-xs font-semibold text-[var(--theme-text-muted)] uppercase tracking-wider mb-2">
                                                    {sectionName} ({items.length})
                                                </p>
                                                <div className="space-y-1">
                                                    {items.map(r => (
                                                        <div key={r._id} className="flex items-center gap-3 px-4 py-3 bg-[var(--theme-surface-2)]/40 border border-[var(--theme-border-strong)]/60 rounded-xl">
                                                            <span className="text-lg">{PLATFORM_ICONS[r.platform] || '🔗'}</span>
                                                            <a href={r.url} target="_blank" rel="noopener noreferrer"
                                                                className="flex-1 text-sm text-[var(--theme-text-primary)] hover:text-blue-300 truncate">
                                                                {r.title}
                                                            </a>
                                                            {r.topic && <span className="hidden sm:inline text-xs text-[var(--theme-text-muted)] bg-gray-700 px-2 py-0.5 rounded-full">{r.topic}</span>}
                                                            <span className={`text-xs px-2 py-0.5 rounded-full border ${r.difficulty === 'Easy' ? 'text-green-400 border-green-500/30' : r.difficulty === 'Hard' ? 'text-red-400 border-red-500/30' : 'text-yellow-400 border-yellow-500/30'}`}>
                                                                {r.difficulty}
                                                            </span>
                                                            <button onClick={() => handleEdit(r)} className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer">Edit</button>
                                                            {deleteConfirm === r._id ? (
                                                                <>
                                                                    <button onClick={() => handleDelete(r._id)} className="text-xs text-red-400 cursor-pointer">Confirm</button>
                                                                    <button onClick={() => setDeleteConfirm(null)} className="text-xs text-[var(--theme-text-muted)] cursor-pointer">Cancel</button>
                                                                </>
                                                            ) : (
                                                                <button onClick={() => setDeleteConfirm(r._id)} className="text-xs text-[var(--theme-text-muted)] hover:text-red-400 cursor-pointer">Delete</button>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminResources;
