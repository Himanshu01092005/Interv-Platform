import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const AdminDashboard = () => {
    const { token, logout } = useAuth();
    const navigate = useNavigate();
    const authHeaders = { headers: { Authorization: `Bearer ${token}` } };

    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('companies');

    // ---- Add Company modal state ----
    const [showAddCompany, setShowAddCompany] = useState(false);
    const [newCompany, setNewCompany] = useState({ name: '', logo: '', description: '', visiting_ymca: true });
    const [addingCompany, setAddingCompany] = useState(false);

    // ---- Add Round modal state ----
    const [showAddRound, setShowAddRound] = useState(false);
    const [selectedCompanyId, setSelectedCompanyId] = useState('');
    const [newRound, setNewRound] = useState({ title: '', round_type: 'aptitude', description: '' });
    const [addingRound, setAddingRound] = useState(false);

    // ---- Edit Company state ----
    const [editingCompany, setEditingCompany] = useState(null);

    const fetchCompanies = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/admin/companies', authHeaders);
            setCompanies(res.data);
        } catch (err) {
            console.error('Failed to fetch companies:', err);
        }
        setLoading(false);
    };

    useEffect(() => { fetchCompanies(); }, []);

    const handleAddCompany = async (e) => {
        e.preventDefault();
        setAddingCompany(true);
        try {
            await axios.post('http://localhost:5000/api/admin/companies', newCompany, authHeaders);
            setNewCompany({ name: '', logo: '', description: '', visiting_ymca: true });
            setShowAddCompany(false);
            fetchCompanies();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to add company');
        }
        setAddingCompany(false);
    };

    const handleEditCompany = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`http://localhost:5000/api/admin/companies/${editingCompany._id}`, editingCompany, authHeaders);
            setEditingCompany(null);
            fetchCompanies();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update');
        }
    };

    const handleDeleteCompany = async (id, name) => {
        if (!window.confirm(`Delete "${name}" and all its rounds?`)) return;
        try {
            await axios.delete(`http://localhost:5000/api/admin/companies/${id}`, authHeaders);
            fetchCompanies();
        } catch (err) {
            alert('Failed to delete');
        }
    };

    const handleAddRound = async (e) => {
        e.preventDefault();
        setAddingRound(true);
        try {
            await axios.post('http://localhost:5000/api/admin/rounds', {
                ...newRound,
                company_id: selectedCompanyId,
            }, authHeaders);
            setNewRound({ title: '', round_type: 'aptitude', description: '' });
            setShowAddRound(false);
            fetchCompanies();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to add round');
        }
        setAddingRound(false);
    };

    const handleDeleteRound = async (roundId) => {
        if (!window.confirm('Delete this round?')) return;
        try {
            await axios.delete(`http://localhost:5000/api/admin/rounds/${roundId}`, authHeaders);
            fetchCompanies();
        } catch (err) {
            alert('Failed to delete round');
        }
    };

    const roundTypeColors = {
        aptitude: 'bg-purple-100 text-purple-700',
        technical_mcq: 'bg-blue-100 text-blue-700',
        dsa: 'bg-orange-100 text-orange-700',
        ai_interview: 'bg-green-100 text-green-700',
    };

    return (
        <div className="min-h-screen bg-gray-950 text-white flex">

            {/* ===== Sidebar ===== */}
            <aside className="w-56 bg-gray-900 border-r border-gray-800 flex flex-col p-5 flex-shrink-0">
                <div className="mb-8">
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1">Admin Panel</p>
                    <p className="text-lg font-bold text-white">🛡️ Control Room</p>
                </div>

                <nav className="flex flex-col gap-2 flex-1">
                    <button
                        onClick={() => setActiveTab('companies')}
                        className={`text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${activeTab === 'companies' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'}`}
                    >
                        🏢 Companies & Rounds
                    </button>
                    <Link to="/admin/resources" className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
                        🔗 Resource Links
                    </Link>
                    <Link to="/admin/invite-codes" className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
                        🔑 Invite Codes
                    </Link>
                    <Link to="/" className="px-4 py-2.5 rounded-lg text-sm font-medium text-gray-400 hover:text-white hover:bg-gray-800 transition-colors">
                        🏠 Student View
                    </Link>
                </nav>

                <button onClick={logout} className="text-sm text-red-400 hover:text-red-300 mt-4 text-left cursor-pointer">
                    Logout
                </button>
            </aside>

            {/* ===== Main Content ===== */}
            <main className="flex-1 p-8 overflow-auto">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-2xl font-bold">Company Management</h1>
                        <p className="text-gray-400 text-sm mt-0.5">Manage YMCA campus companies and interview rounds</p>
                    </div>
                    <button
                        onClick={() => setShowAddCompany(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
                    >
                        + Add Company
                    </button>
                </div>

                {/* Companies Table */}
                {loading ? (
                    <p className="text-gray-500">Loading...</p>
                ) : companies.length === 0 ? (
                    <div className="bg-gray-900 rounded-2xl p-12 text-center border border-gray-800">
                        <p className="text-gray-400 text-lg">No companies yet</p>
                        <p className="text-gray-600 text-sm mt-1">Click "Add Company" to get started</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {companies.map((company) => (
                            <div key={company._id} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
                                {/* Company Row */}
                                <div className="flex items-center justify-between mb-3">
                                    <div className="flex items-center gap-3">
                                        {company.logo && (
                                            <img src={company.logo} alt="" className="w-8 h-8 rounded-lg object-contain bg-white/10" />
                                        )}
                                        <div>
                                            <p className="font-semibold text-white">{company.name}</p>
                                            <p className="text-xs text-gray-500">{company.description}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${company.visiting_ymca ? 'bg-green-900/50 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
                                            {company.visiting_ymca ? 'YMCA Visit' : 'Off-campus'}
                                        </span>
                                        <button
                                            onClick={() => { setSelectedCompanyId(company._id); setShowAddRound(true); }}
                                            className="text-xs bg-gray-700 hover:bg-gray-600 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                                        >
                                            + Round
                                        </button>
                                        <button
                                            onClick={() => setEditingCompany({ ...company })}
                                            className="text-xs bg-blue-900/50 hover:bg-blue-800 px-3 py-1.5 rounded-lg text-blue-300 transition-colors cursor-pointer"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() => handleDeleteCompany(company._id, company.name)}
                                            className="text-xs bg-red-900/40 hover:bg-red-800 px-3 py-1.5 rounded-lg text-red-400 transition-colors cursor-pointer"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>

                                {/* Rounds */}
                                {company.rounds?.length > 0 && (
                                    <div className="flex flex-wrap gap-2 pl-1 mt-2">
                                        {company.rounds.map((round) => (
                                            <div key={round._id} className="flex items-center gap-2 bg-gray-800 rounded-lg px-3 py-1.5">
                                                <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${roundTypeColors[round.round_type] || 'bg-gray-700 text-gray-300'}`}>
                                                    {round.round_type}
                                                </span>
                                                <span className="text-sm text-gray-300">{round.title}</span>
                                                <Link
                                                    to={`/admin/round/${round._id}`}
                                                    className="text-xs text-blue-400 hover:text-blue-300 ml-1"
                                                    title="Manage questions for this round"
                                                >
                                                    ⚙ Questions
                                                </Link>
                                                <button
                                                    onClick={() => handleDeleteRound(round._id)}
                                                    className="text-gray-600 hover:text-red-400 text-xs ml-1 cursor-pointer transition-colors"
                                                >
                                                    ×
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* ===== Add Company Modal ===== */}
            {showAddCompany && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowAddCompany(false)}>
                    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-lg font-bold mb-5">Add Company</h2>
                        <form onSubmit={handleAddCompany} className="space-y-4">
                            <input required placeholder="Company name *" value={newCompany.name}
                                onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                            />
                            <input placeholder="Logo URL (optional)" value={newCompany.logo}
                                onChange={(e) => setNewCompany({ ...newCompany, logo: e.target.value })}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                            />
                            <textarea placeholder="Short description" value={newCompany.description}
                                onChange={(e) => setNewCompany({ ...newCompany, description: e.target.value })}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 resize-none"
                                rows={3}
                            />
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={newCompany.visiting_ymca}
                                    onChange={(e) => setNewCompany({ ...newCompany, visiting_ymca: e.target.checked })}
                                    className="w-4 h-4 accent-blue-500"
                                />
                                <span className="text-sm text-gray-300">Visiting YMCA campus</span>
                            </label>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowAddCompany(false)}
                                    className="flex-1 bg-gray-800 hover:bg-gray-700 px-4 py-2.5 rounded-xl text-sm cursor-pointer">
                                    Cancel
                                </button>
                                <button type="submit" disabled={addingCompany}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-50">
                                    {addingCompany ? 'Adding...' : 'Add Company'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ===== Edit Company Modal ===== */}
            {editingCompany && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setEditingCompany(null)}>
                    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-lg font-bold mb-5">Edit Company</h2>
                        <form onSubmit={handleEditCompany} className="space-y-4">
                            <input required placeholder="Company name *" value={editingCompany.name}
                                onChange={(e) => setEditingCompany({ ...editingCompany, name: e.target.value })}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                            />
                            <input placeholder="Logo URL" value={editingCompany.logo || ''}
                                onChange={(e) => setEditingCompany({ ...editingCompany, logo: e.target.value })}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                            />
                            <textarea placeholder="Description" value={editingCompany.description || ''}
                                onChange={(e) => setEditingCompany({ ...editingCompany, description: e.target.value })}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 resize-none"
                                rows={3}
                            />
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={editingCompany.visiting_ymca}
                                    onChange={(e) => setEditingCompany({ ...editingCompany, visiting_ymca: e.target.checked })}
                                    className="w-4 h-4 accent-blue-500"
                                />
                                <span className="text-sm text-gray-300">Visiting YMCA campus</span>
                            </label>
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setEditingCompany(null)}
                                    className="flex-1 bg-gray-800 hover:bg-gray-700 px-4 py-2.5 rounded-xl text-sm cursor-pointer">
                                    Cancel
                                </button>
                                <button type="submit"
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer">
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* ===== Add Round Modal ===== */}
            {showAddRound && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setShowAddRound(false)}>
                    <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-lg font-bold mb-5">Add Round</h2>
                        <p className="text-sm text-gray-400 mb-4">
                            Adding to: <span className="text-white font-medium">{companies.find(c => c._id === selectedCompanyId)?.name}</span>
                        </p>
                        <form onSubmit={handleAddRound} className="space-y-4">
                            <input required placeholder="Round title (e.g. Aptitude Round 1)" value={newRound.title}
                                onChange={(e) => setNewRound({ ...newRound, title: e.target.value })}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                            />
                            <select value={newRound.round_type}
                                onChange={(e) => setNewRound({ ...newRound, round_type: e.target.value })}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                            >
                                <option value="aptitude">Aptitude</option>
                                <option value="technical_mcq">Technical MCQ</option>
                                <option value="dsa">DSA Coding</option>
                                <option value="ai_interview">AI Interview</option>
                            </select>
                            <textarea placeholder="Round description (optional)" value={newRound.description}
                                onChange={(e) => setNewRound({ ...newRound, description: e.target.value })}
                                className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 resize-none"
                                rows={3}
                            />
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowAddRound(false)}
                                    className="flex-1 bg-gray-800 hover:bg-gray-700 px-4 py-2.5 rounded-xl text-sm cursor-pointer">
                                    Cancel
                                </button>
                                <button type="submit" disabled={addingRound}
                                    className="flex-1 bg-blue-600 hover:bg-blue-700 px-4 py-2.5 rounded-xl text-sm font-semibold cursor-pointer disabled:opacity-50">
                                    {addingRound ? 'Adding...' : 'Add Round'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;
