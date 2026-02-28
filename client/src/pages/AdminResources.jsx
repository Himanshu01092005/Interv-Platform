import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { COMPANIES } from '../data/offCampusCompanies';

const PLATFORMS = ['LeetCode', 'GeeksForGeeks', 'HackerRank', 'Codeforces', 'YouTube', 'Article', 'Other'];
const DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'N/A'];

const PLATFORM_ICONS = {
    LeetCode: '🟠', GeeksForGeeks: '🟢', HackerRank: '🟩',
    Codeforces: '🔵', YouTube: '🔴', Article: '📄', Other: '🔗',
};

const EMPTY_FORM = {
    company: 'google', section: '', title: '', url: '',
    platform: 'LeetCode', difficulty: 'Medium', topic: '',
};

const AdminResources = () => {
    const { token } = useAuth();
    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

    const [selectedCompany, setSelectedCompany] = useState('google');
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ ...EMPTY_FORM, company: 'google' });
    const [saving, setSaving] = useState(false);
    const [editId, setEditId] = useState(null);
    const [deleteConfirm, setDeleteConfirm] = useState(null);

    const fetchResources = async (company) => {
        setLoading(true);
        try {
            const res = await axios.get(
                `http://localhost:5000/api/admin/resources?company=${company}`,
                authHeaders
            );
            setResources(res.data);
        } catch (err) {
            console.error('Failed to load resources:', err);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchResources(selectedCompany);
    }, [selectedCompany]);

    const handleCompanyChange = (company) => {
        setSelectedCompany(company);
        setForm(f => ({ ...f, company }));
        setEditId(null);
    };

    const handleFormChange = (e) => {
        setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.title || !form.url) return alert('Title and URL are required');
        setSaving(true);
        try {
            if (editId) {
                await axios.put(`http://localhost:5000/api/admin/resources/${editId}`, form, authHeaders);
            } else {
                await axios.post('http://localhost:5000/api/admin/resources', form, authHeaders);
            }
            setForm({ ...EMPTY_FORM, company: selectedCompany });
            setEditId(null);
            await fetchResources(selectedCompany);
        } catch (err) {
            alert('Failed to save: ' + (err.response?.data?.message || err.message));
        }
        setSaving(false);
    };

    const handleEdit = (r) => {
        setEditId(r._id);
        setForm({
            company: r.company, section: r.section, title: r.title,
            url: r.url, platform: r.platform, difficulty: r.difficulty, topic: r.topic,
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:5000/api/admin/resources/${id}`, authHeaders);
            setDeleteConfirm(null);
            await fetchResources(selectedCompany);
        } catch (err) {
            alert('Delete failed: ' + (err.response?.data?.message || err.message));
        }
    };

    // Group by section
    const sections = resources.reduce((acc, r) => {
        const key = r.section || 'General';
        if (!acc[key]) acc[key] = [];
        acc[key].push(r);
        return acc;
    }, {});

    return (
        <div className="min-h-screen bg-gray-950 text-white px-4 py-10">
            <div className="max-w-4xl mx-auto">

                {/* Header */}
                <div className="mb-8 flex items-center justify-between">
                    <div>
                        <Link to="/admin" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
                            ← Admin Dashboard
                        </Link>
                        <h1 className="text-2xl font-bold mt-2">🔗 Resource Manager</h1>
                        <p className="text-gray-400 text-sm mt-1">Add curated problem links for each company</p>
                    </div>
                </div>

                {/* Company selector */}
                <div className="flex flex-wrap gap-2 mb-8">
                    {COMPANIES.map(c => (
                        <button
                            key={c.id}
                            onClick={() => handleCompanyChange(c.id)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-all cursor-pointer ${selectedCompany === c.id
                                    ? 'bg-blue-600 border-blue-500 text-white'
                                    : 'border-gray-700 text-gray-400 hover:border-gray-500'
                                }`}
                        >
                            <span>{c.icon}</span> {c.name}
                        </button>
                    ))}
                </div>

                {/* ===== Add / Edit Form ===== */}
                <form
                    onSubmit={handleSubmit}
                    className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 mb-8"
                >
                    <h2 className="font-bold mb-4 text-sm text-gray-300">
                        {editId ? '✏️ Edit Resource' : '➕ Add New Resource'}
                        {editId && (
                            <button
                                type="button"
                                onClick={() => { setEditId(null); setForm({ ...EMPTY_FORM, company: selectedCompany }); }}
                                className="ml-3 text-xs text-gray-500 hover:text-gray-300 cursor-pointer"
                            >
                                Cancel edit
                            </button>
                        )}
                    </h2>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {/* Title */}
                        <div className="sm:col-span-2">
                            <input
                                name="title"
                                value={form.title}
                                onChange={handleFormChange}
                                placeholder="Problem title (e.g. Two Sum)"
                                className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 transition-colors"
                                required
                            />
                        </div>

                        {/* URL */}
                        <div className="sm:col-span-2">
                            <input
                                name="url"
                                value={form.url}
                                onChange={handleFormChange}
                                placeholder="https://leetcode.com/problems/two-sum/"
                                className="w-full bg-gray-700 border border-gray-600 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 transition-colors"
                                required
                            />
                        </div>

                        {/* Section */}
                        <input
                            name="section"
                            value={form.section}
                            onChange={handleFormChange}
                            placeholder="Section (e.g. Arrays & Hashing)"
                            className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 transition-colors"
                        />

                        {/* Topic */}
                        <input
                            name="topic"
                            value={form.topic}
                            onChange={handleFormChange}
                            placeholder="Topic tag (e.g. HashMap)"
                            className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-2.5 text-sm text-white placeholder-gray-500 outline-none focus:border-blue-500 transition-colors"
                        />

                        {/* Platform */}
                        <select
                            name="platform"
                            value={form.platform}
                            onChange={handleFormChange}
                            className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500 transition-colors cursor-pointer"
                        >
                            {PLATFORMS.map(p => (
                                <option key={p} value={p}>{PLATFORM_ICONS[p]} {p}</option>
                            ))}
                        </select>

                        {/* Difficulty */}
                        <select
                            name="difficulty"
                            value={form.difficulty}
                            onChange={handleFormChange}
                            className="bg-gray-700 border border-gray-600 rounded-xl px-4 py-2.5 text-sm text-white outline-none focus:border-blue-500 transition-colors cursor-pointer"
                        >
                            {DIFFICULTIES.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="mt-4 w-full bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all cursor-pointer"
                    >
                        {saving ? 'Saving...' : editId ? '💾 Update Resource' : '➕ Add Resource'}
                    </button>
                </form>

                {/* ===== Resource List ===== */}
                <div>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-bold text-gray-300">
                            Resources for {COMPANIES.find(c => c.id === selectedCompany)?.name} ({resources.length})
                        </h2>
                    </div>

                    {loading ? (
                        <p className="text-gray-500 text-sm py-8 text-center">Loading...</p>
                    ) : resources.length === 0 ? (
                        <div className="text-center py-16 border border-dashed border-gray-700 rounded-2xl text-gray-600">
                            No resources yet — add the first one above
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {Object.entries(sections).map(([sectionName, items]) => (
                                <div key={sectionName}>
                                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                                        {sectionName} ({items.length})
                                    </p>
                                    <div className="space-y-1">
                                        {items.map(r => (
                                            <div
                                                key={r._id}
                                                className="flex items-center gap-3 px-4 py-3 bg-gray-800/40 border border-gray-700/60 rounded-xl"
                                            >
                                                <span className="text-lg">{PLATFORM_ICONS[r.platform] || '🔗'}</span>
                                                <a
                                                    href={r.url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="flex-1 text-sm text-gray-200 hover:text-blue-300 truncate"
                                                >
                                                    {r.title}
                                                </a>
                                                {r.topic && (
                                                    <span className="hidden sm:inline text-xs text-gray-500 bg-gray-700 px-2 py-0.5 rounded-full">
                                                        {r.topic}
                                                    </span>
                                                )}
                                                <span className={`text-xs px-2 py-0.5 rounded-full border ${r.difficulty === 'Easy' ? 'text-green-400 border-green-500/30' :
                                                        r.difficulty === 'Hard' ? 'text-red-400 border-red-500/30' :
                                                            'text-yellow-400 border-yellow-500/30'
                                                    }`}>
                                                    {r.difficulty}
                                                </span>
                                                <button
                                                    onClick={() => handleEdit(r)}
                                                    className="text-xs text-blue-400 hover:text-blue-300 px-2 cursor-pointer"
                                                >
                                                    Edit
                                                </button>
                                                {deleteConfirm === r._id ? (
                                                    <>
                                                        <button onClick={() => handleDelete(r._id)} className="text-xs text-red-400 hover:text-red-300 cursor-pointer">Confirm</button>
                                                        <button onClick={() => setDeleteConfirm(null)} className="text-xs text-gray-500 hover:text-gray-300 cursor-pointer">Cancel</button>
                                                    </>
                                                ) : (
                                                    <button onClick={() => setDeleteConfirm(r._id)} className="text-xs text-gray-500 hover:text-red-400 cursor-pointer">Delete</button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminResources;
