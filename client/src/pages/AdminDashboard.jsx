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

    // ---- Settings state ----
    const [aiEnabled, setAiEnabled] = useState(true);
    const [seniorAdviceEnabled, setSeniorAdviceEnabled] = useState(true);
    const [settingsLoading, setSettingsLoading] = useState(false);

    // ---- Add Company modal state ----
    const [showAddCompany, setShowAddCompany] = useState(false);
    const EMPTY_CO = {
        name: '', icon: '🏢', logo: '', description: '',
        is_off_campus: false, visiting_ymca: true,
        company_type: 'Product', badge: '', badge_color: '', color: '', border: '',
        location: '', salary: '', difficulty: '', apply_link: '',
        // On-campus specific
        ctc_package: '', cutoff_cgpa: '', visit_month: '', visit_year: '',
        roles_offered: '', cutoff_branches: '', bond: '', work_mode: '', senior_tips: '',
    };
    const [newCompany, setNewCompany] = useState(EMPTY_CO);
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
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/admin/companies`, authHeaders);
            setCompanies(res.data);
        } catch (err) {
            console.error('Failed to fetch companies:', err);
        }
        setLoading(false);
    };

    const fetchSettings = async () => {
        try {
            const res = await axios.get(`${import.meta.env.VITE_API_URL}/settings/public`);
            setAiEnabled(res.data.ai_enabled ?? true);
            setSeniorAdviceEnabled(res.data.senior_advice_enabled ?? true); // Fetch senior advice setting
        } catch (err) {
            console.error('Failed to load settings:', err);
        }
    };

    const handleToggleAI = async () => {
        setSettingsLoading(true);
        try {
            const res = await axios.put(`${import.meta.env.VITE_API_URL}/settings/admin`, {
                key: 'ai_enabled',
                value: !aiEnabled,
                description: 'Global toggle for AI Mock Interviews'
            }, authHeaders);
            setAiEnabled(res.data.value);
        } catch (err) {
            alert('Failed to update AI setting');
        }
        setSettingsLoading(false);
    };

    const handleToggleSeniorAdvice = async () => {
        setSettingsLoading(true);
        try {
            const res = await axios.put(`${import.meta.env.VITE_API_URL}/settings/admin`, {
                key: 'senior_advice_enabled',
                value: !seniorAdviceEnabled,
                description: 'Global toggle for Senior Advice feature'
            }, authHeaders);
            setSeniorAdviceEnabled(res.data.value);
        } catch (err) {
            alert('Failed to update Senior Advice setting');
        }
        setSettingsLoading(false);
    };

    useEffect(() => {
        fetchCompanies();
        fetchSettings();
    }, []);

    const handleAddCompany = async (e) => {
        e.preventDefault();
        setAddingCompany(true);
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/admin/companies`, {
                ...newCompany,
                visiting_ymca: !newCompany.is_off_campus,
            }, authHeaders);
            setNewCompany(EMPTY_CO);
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
            // Convert comma-separated strings to arrays for array fields
            const payload = {
                ...editingCompany,
                roles_offered: typeof editingCompany.roles_offered === 'string'
                    ? editingCompany.roles_offered.split(',').map(s => s.trim()).filter(Boolean)
                    : editingCompany.roles_offered,
                cutoff_branches: typeof editingCompany.cutoff_branches === 'string'
                    ? editingCompany.cutoff_branches.split(',').map(s => s.trim()).filter(Boolean)
                    : editingCompany.cutoff_branches,
                senior_tips: typeof editingCompany.senior_tips === 'string'
                    ? editingCompany.senior_tips.split('\n').map(s => s.trim()).filter(Boolean)
                    : editingCompany.senior_tips,
            };
            await axios.put(`${import.meta.env.VITE_API_URL}/admin/companies/${editingCompany._id}`, payload, authHeaders);
            setEditingCompany(null);
            fetchCompanies();
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to update');
        }
    };

    const handleDeleteCompany = async (id, name) => {
        if (!window.confirm(`Delete "${name}" and all its rounds?`)) return;
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/admin/companies/${id}`, authHeaders);
            fetchCompanies();
        } catch (err) {
            alert('Failed to delete');
        }
    };

    const handleSeedCompanies = async () => {
        if (!window.confirm('This will add all 9 classic off-campus companies (Google, Amazon, Microsoft, etc.) to the database. Existing companies with the same name will be skipped. Continue?')) return;
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/seed/companies`);
            alert(res.data.message);
            fetchCompanies();
        } catch (err) {
            alert(err.response?.data?.message || 'Seed failed');
        }
    };

    const handleAddRound = async (e) => {
        e.preventDefault();
        setAddingRound(true);
        try {
            await axios.post(`${import.meta.env.VITE_API_URL}/admin/rounds`, {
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
            await axios.delete(`${import.meta.env.VITE_API_URL}/admin/rounds/${roundId}`, authHeaders);
            fetchCompanies();
        } catch (err) {
            alert('Failed to delete round');
        }
    };

    const handleToggleVisibility = async (id) => {
        try {
            await axios.patch(`${import.meta.env.VITE_API_URL}/admin/companies/${id}/visibility`, {}, authHeaders);
            fetchCompanies();
        } catch (err) { alert('Failed to toggle visibility'); }
    };

    const roundTypeColors = {
        aptitude: 'bg-purple-100 text-purple-700',
        technical_mcq: 'bg-blue-100 text-blue-700',
        dsa: 'bg-orange-100 text-orange-700',
        ai_interview: 'bg-green-100 text-green-700',
    };

    return (
        <div className="min-h-screen bg-[var(--theme-bg)] text-white flex">

            {/* ===== Sidebar ===== */}
            <aside className="w-56 bg-[var(--theme-surface)] border-r border-[var(--theme-border)] flex flex-col p-5 flex-shrink-0">
                <div className="mb-8">
                    <p className="text-xs text-[var(--theme-text-muted)] uppercase font-bold tracking-widest mb-1">Admin Panel</p>
                    <p className="text-lg font-bold text-white">🛡️ Control Room</p>
                </div>

                <nav className="flex flex-col gap-2 flex-1">
                    <button
                        onClick={() => setActiveTab('companies')}
                        className={`text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${activeTab === 'companies' ? 'bg-blue-600 text-white' : 'text-[var(--theme-text-secondary)] hover:text-white hover:bg-[var(--theme-surface-2)]'}`}
                    >
                        🏢 Companies & Rounds
                    </button>
                    <button
                        onClick={() => setActiveTab('settings')}
                        className={`text-left px-4 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${activeTab === 'settings' ? 'bg-blue-600 text-white' : 'text-[var(--theme-text-secondary)] hover:text-white hover:bg-[var(--theme-surface-2)]'}`}
                    >
                        ⚙️ Platform Settings
                    </button>
                    <Link to="/admin/resources" className="px-4 py-2.5 rounded-lg text-sm font-medium text-[var(--theme-text-secondary)] hover:text-white hover:bg-[var(--theme-surface-2)] transition-colors">
                        🔗 Resource Links
                    </Link>
                    <Link to="/admin/invite-codes" className="px-4 py-2.5 rounded-lg text-sm font-medium text-[var(--theme-text-secondary)] hover:text-white hover:bg-[var(--theme-surface-2)] transition-colors">
                        🔑 Invite Codes
                    </Link>
                    <Link to="/" className="px-4 py-2.5 rounded-lg text-sm font-medium text-[var(--theme-text-secondary)] hover:text-white hover:bg-[var(--theme-surface-2)] transition-colors">
                        🏠 Student View
                    </Link>
                </nav>

                <button onClick={logout} className="text-sm text-red-400 hover:text-red-300 mt-4 text-left cursor-pointer">
                    Logout
                </button>
            </aside>

            {/* ===== Main Content ===== */}
            <main className="flex-1 p-8 overflow-auto">
                {activeTab === 'settings' && (
                    <div>
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h1 className="text-2xl font-bold">Platform Settings</h1>
                                <p className="text-[var(--theme-text-secondary)] text-sm mt-0.5">Manage global configuration for the application</p>
                            </div>
                        </div>

                        <div className="bg-[var(--theme-surface)] border border-[var(--theme-border)] rounded-2xl p-6 mb-6">
                            <h2 className="text-lg font-bold text-white mb-4">Core Features</h2>

                            <div className="flex items-center justify-between py-4 border-t border-[var(--theme-border)]">
                                <div>
                                    <p className="font-semibold text-white">AI Mock Interviews</p>
                                    <p className="text-sm text-[var(--theme-text-secondary)] mt-1">
                                        Enable or disable the AI interview engine globally. If disabled, students will see a "Coming Soon" page when trying to start an interview.
                                    </p>
                                </div>
                                <button
                                    onClick={handleToggleAI}
                                    disabled={settingsLoading}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${aiEnabled ? 'bg-green-500' : 'bg-gray-600'} disabled:opacity-50 cursor-pointer shrink-0`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${aiEnabled ? 'translate-x-6' : 'translate-x-1'}`}
                                    />
                                </button>
                            </div>

                            <div className="flex items-center justify-between py-4 border-t border-[var(--theme-border)]">
                                <div>
                                    <p className="font-semibold text-white">Senior Advice</p>
                                    <p className="text-sm text-[var(--theme-text-secondary)] mt-1">
                                        Enable or disable the global Senior Advice navigation and page.
                                    </p>
                                </div>
                                <button
                                    onClick={handleToggleSeniorAdvice}
                                    disabled={settingsLoading}
                                    className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 focus:ring-offset-gray-900 ${seniorAdviceEnabled ? 'bg-green-500' : 'bg-gray-600'} disabled:opacity-50 cursor-pointer shrink-0`}
                                >
                                    <span
                                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${seniorAdviceEnabled ? 'translate-x-6' : 'translate-x-1'}`}
                                    />
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'companies' && (
                    <>
                        {/* Header */}
                        <div className="flex items-center justify-between mb-8">
                            <div>
                                <h1 className="text-2xl font-bold">Company Management</h1>
                                <p className="text-[var(--theme-text-secondary)] text-sm mt-0.5">Manage all on-campus and off-campus companies</p>
                            </div>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={handleSeedCompanies}
                                    className="bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
                                    title="Adds 9 classic companies (Google, Amazon, etc.) to the database. Skips if already exists."
                                >
                                    🌱 Seed Classic Companies
                                </button>
                                <button
                                    onClick={() => setShowAddCompany(true)}
                                    className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer"
                                >
                                    + Add Company
                                </button>
                            </div>
                        </div>

                        {/* Companies Table */}
                        {loading ? (
                            <p className="text-[var(--theme-text-muted)]">Loading...</p>
                        ) : companies.length === 0 ? (
                            <div className="bg-[var(--theme-surface)] rounded-2xl p-12 text-center border border-[var(--theme-border)]">
                                <p className="text-[var(--theme-text-secondary)] text-lg">No companies yet</p>
                                <p className="text-gray-600 text-sm mt-1">Click "Add Company" to get started</p>
                            </div>
                        ) : activeTab === 'companies' ? (
                            <div className="space-y-4">
                                {companies.map((company) => (
                                    <div key={company._id} className={`bg-[var(--theme-surface)] border rounded-2xl p-5 transition-opacity ${company.is_visible === false ? 'border-red-900/30 opacity-60' : 'border-[var(--theme-border)]'}`}>
                                        {/* Company Row */}
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <span className="text-2xl">{company.icon || '🏢'}</span>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className="font-semibold text-white">{company.name}</p>
                                                        {company.is_visible === false && (
                                                            <span className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 rounded">Hidden</span>
                                                        )}
                                                    </div>
                                                    <p className="text-xs text-[var(--theme-text-muted)]">{company.description?.substring(0, 60)}{company.description?.length > 60 ? '...' : ''}</p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 flex-wrap justify-end">
                                                <span className={`text-xs px-2 py-1 rounded-full font-medium ${company.is_off_campus ? 'bg-purple-900/50 text-purple-400' : 'bg-green-900/50 text-green-400'}`}>
                                                    {company.is_off_campus ? 'Off-campus' : 'YMCA Visit'}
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
                                                    onClick={() => handleToggleVisibility(company._id)}
                                                    className={`text-xs px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${company.is_visible === false ? 'bg-green-900/40 hover:bg-green-800 text-green-400' : 'bg-yellow-900/30 hover:bg-yellow-800 text-yellow-400'}`}
                                                    title={company.is_visible === false ? 'Show this company to students' : 'Hide from students (keeps data)'}
                                                >
                                                    {company.is_visible === false ? '👁 Show' : '🙈 Hide'}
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
                                                    <div key={round._id} className="flex items-center gap-2 bg-[var(--theme-surface-2)] rounded-lg px-3 py-1.5">
                                                        <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${roundTypeColors[round.round_type] || 'bg-gray-700 text-[var(--theme-text-secondary)]'}`}>
                                                            {round.round_type}
                                                        </span>
                                                        <span className="text-sm text-[var(--theme-text-secondary)]">{round.title}</span>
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
                        ) : null}
                    </>
                )}
            </main>

            {/* ===== Add Company Modal ===== */}
            {showAddCompany && (
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto" onClick={() => setShowAddCompany(false)}>
                    <div className="bg-[var(--theme-surface)] border border-[var(--theme-border-strong)] rounded-2xl p-6 w-full max-w-lg my-4" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-lg font-bold mb-5">Add Company</h2>
                        <form onSubmit={handleAddCompany} className="space-y-3">

                            {/* Off-campus toggle FIRST */}
                            <label className="flex items-center gap-3 cursor-pointer bg-[var(--theme-surface-2)] rounded-xl px-4 py-3">
                                <input type="checkbox" checked={newCompany.is_off_campus}
                                    onChange={(e) => setNewCompany({ ...newCompany, is_off_campus: e.target.checked })}
                                    className="w-4 h-4 accent-purple-500"
                                />
                                <div>
                                    <span className="text-sm text-white font-medium">Off-campus company</span>
                                    <p className="text-xs text-[var(--theme-text-muted)]">Check this for companies NOT visiting YMCA (Google, Amazon etc.)</p>
                                </div>
                            </label>

                            <input required placeholder="Company name *" value={newCompany.name}
                                onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
                                className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                            />
                            <div className="flex gap-3">
                                <input placeholder="Icon emoji" value={newCompany.icon}
                                    onChange={(e) => setNewCompany({ ...newCompany, icon: e.target.value })}
                                    className="w-24 bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2.5 text-sm text-center outline-none focus:border-blue-500"
                                />
                                <input placeholder="Logo Image URL (optional)" value={newCompany.logo}
                                    onChange={(e) => setNewCompany({ ...newCompany, logo: e.target.value })}
                                    className="flex-1 bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                                />
                            </div>

                            <textarea placeholder="Description" value={newCompany.description}
                                onChange={(e) => setNewCompany({ ...newCompany, description: e.target.value })}
                                className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 resize-none"
                                rows={2}
                            />

                            {newCompany.is_off_campus && (
                                <>
                                    <div className="grid grid-cols-2 gap-3">
                                        <input placeholder="Badge (e.g. FAANG)" value={newCompany.badge}
                                            onChange={(e) => setNewCompany({ ...newCompany, badge: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                                        />
                                        <select value={newCompany.difficulty}
                                            onChange={(e) => setNewCompany({ ...newCompany, difficulty: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 cursor-pointer"
                                        >
                                            <option value="">Difficulty</option>
                                            <option value="easy">Easy</option>
                                            <option value="medium">Medium</option>
                                            <option value="hard">Hard</option>
                                        </select>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <input placeholder="Location (e.g. Bengaluru)" value={newCompany.location}
                                            onChange={(e) => setNewCompany({ ...newCompany, location: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                                        />
                                        <input placeholder="Salary (e.g. ₹15–30 LPA)" value={newCompany.salary}
                                            onChange={(e) => setNewCompany({ ...newCompany, salary: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                                        />
                                    </div>
                                    <input placeholder="Apply link (URL)" value={newCompany.apply_link}
                                        onChange={(e) => setNewCompany({ ...newCompany, apply_link: e.target.value })}
                                        className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                                    />
                                    <p className="text-xs text-[var(--theme-text-muted)] px-1">💡 After adding, go to Edit → add hiring process steps, skills, and tips</p>
                                </>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowAddCompany(false)}
                                    className="flex-1 bg-[var(--theme-surface-2)] hover:bg-gray-700 px-4 py-2.5 rounded-xl text-sm cursor-pointer">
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
                <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto" onClick={() => setEditingCompany(null)}>
                    <div className="bg-[var(--theme-surface)] border border-[var(--theme-border-strong)] rounded-2xl p-6 w-full max-w-lg my-4" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-lg font-bold mb-1">Edit Company</h2>
                        <p className="text-xs text-[var(--theme-text-muted)] mb-5">
                            {editingCompany.is_off_campus ? '🌐 Off-campus company' : '🏫 On-campus (YMCA) company'}
                        </p>
                        <form onSubmit={handleEditCompany} className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">

                            {/* Always shown */}
                            <input required placeholder="Company name *" value={editingCompany.name}
                                onChange={(e) => setEditingCompany({ ...editingCompany, name: e.target.value })}
                                className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                            />
                            <div className="flex gap-2">
                                <input placeholder="Icon emoji" value={editingCompany.icon || '🏢'}
                                    onChange={(e) => setEditingCompany({ ...editingCompany, icon: e.target.value })}
                                    className="w-24 bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2.5 text-sm text-center outline-none focus:border-blue-500"
                                />
                                <input placeholder="Logo Image URL (optional)" value={editingCompany.logo || ''}
                                    onChange={(e) => setEditingCompany({ ...editingCompany, logo: e.target.value })}
                                    className="flex-1 bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500"
                                />
                            </div>
                            <textarea placeholder="Description" value={editingCompany.description || ''}
                                onChange={(e) => setEditingCompany({ ...editingCompany, description: e.target.value })}
                                className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-2.5 text-sm outline-none focus:border-blue-500 resize-none"
                                rows={2}
                            />
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input type="checkbox" checked={!!editingCompany.is_off_campus}
                                    onChange={(e) => setEditingCompany({ ...editingCompany, is_off_campus: e.target.checked })}
                                    className="w-4 h-4 accent-purple-500"
                                />
                                <span className="text-sm text-[var(--theme-text-secondary)]">Off-campus company (NOT visiting YMCA)</span>
                            </label>

                            {/* ─── OFF-CAMPUS fields ─── */}
                            {editingCompany.is_off_campus && (
                                <>
                                    <p className="text-xs font-semibold text-purple-400 uppercase tracking-wider pt-2">Off-campus details</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input placeholder="Location" value={editingCompany.location || ''}
                                            onChange={(e) => setEditingCompany({ ...editingCompany, location: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                        />
                                        <input placeholder="Salary (e.g. ₹15–30 LPA)" value={editingCompany.salary || ''}
                                            onChange={(e) => setEditingCompany({ ...editingCompany, salary: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                        />
                                        <input placeholder="Badge (e.g. FAANG)" value={editingCompany.badge || ''}
                                            onChange={(e) => setEditingCompany({ ...editingCompany, badge: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                        />
                                        <select value={editingCompany.difficulty || ''}
                                            onChange={(e) => setEditingCompany({ ...editingCompany, difficulty: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500 cursor-pointer">
                                            <option value="">Difficulty</option>
                                            <option value="easy">Easy</option>
                                            <option value="medium">Medium</option>
                                            <option value="hard">Hard</option>
                                        </select>
                                    </div>
                                    <input placeholder="Apply link (URL)" value={editingCompany.apply_link || ''}
                                        onChange={(e) => setEditingCompany({ ...editingCompany, apply_link: e.target.value })}
                                        className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    <p className="text-xs text-[var(--theme-text-muted)]">💡 To add hiring process steps and skills, click Save then Edit again</p>
                                </>
                            )}

                            {/* ─── ON-CAMPUS fields ─── */}
                            {!editingCompany.is_off_campus && (
                                <>
                                    <p className="text-xs font-semibold text-green-400 uppercase tracking-wider pt-2">On-campus (YMCA) details</p>
                                    <div className="grid grid-cols-2 gap-2">
                                        <input placeholder="CTC Package (e.g. ₹6–12 LPA)" value={editingCompany.ctc_package || ''}
                                            onChange={(e) => setEditingCompany({ ...editingCompany, ctc_package: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                        />
                                        <input placeholder="Min CGPA (e.g. 7.0+)" value={editingCompany.cutoff_cgpa || ''}
                                            onChange={(e) => setEditingCompany({ ...editingCompany, cutoff_cgpa: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                        />
                                        <input placeholder="Visit month (e.g. October–Nov)" value={editingCompany.visit_month || ''}
                                            onChange={(e) => setEditingCompany({ ...editingCompany, visit_month: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                        />
                                        <input placeholder="Visit year (e.g. 2025)" value={editingCompany.visit_year || ''}
                                            onChange={(e) => setEditingCompany({ ...editingCompany, visit_year: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                        />
                                        <input placeholder="Work mode (On-site/Hybrid)" value={editingCompany.work_mode || ''}
                                            onChange={(e) => setEditingCompany({ ...editingCompany, work_mode: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                        />
                                        <input placeholder="Bond (e.g. 2 years / None)" value={editingCompany.bond || ''}
                                            onChange={(e) => setEditingCompany({ ...editingCompany, bond: e.target.value })}
                                            className="bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                        />
                                    </div>
                                    <input placeholder="Roles offered — comma separated (e.g. SDE, Analyst, SRE)" value={Array.isArray(editingCompany.roles_offered) ? editingCompany.roles_offered.join(', ') : (editingCompany.roles_offered || '')}
                                        onChange={(e) => setEditingCompany({ ...editingCompany, roles_offered: e.target.value })}
                                        className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    <input placeholder="Eligible branches — comma separated (e.g. CSE, IT, ECE)" value={Array.isArray(editingCompany.cutoff_branches) ? editingCompany.cutoff_branches.join(', ') : (editingCompany.cutoff_branches || '')}
                                        onChange={(e) => setEditingCompany({ ...editingCompany, cutoff_branches: e.target.value })}
                                        className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500"
                                    />
                                    <div>
                                        <p className="text-xs text-[var(--theme-text-muted)] mb-1">💡 Senior Tips — one tip per line</p>
                                        <textarea placeholder="Type one senior tip per line...&#10;e.g. Focus on DSA — medium level questions&#10;e.g. HR round is very relaxed, just be honest" value={Array.isArray(editingCompany.senior_tips) ? editingCompany.senior_tips.join('\n') : (editingCompany.senior_tips || '')}
                                            onChange={(e) => setEditingCompany({ ...editingCompany, senior_tips: e.target.value })}
                                            className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-3 py-2 text-sm outline-none focus:border-blue-500 resize-none"
                                            rows={4}
                                        />
                                    </div>
                                </>
                            )}

                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setEditingCompany(null)}
                                    className="flex-1 bg-[var(--theme-surface-2)] hover:bg-gray-700 px-4 py-2.5 rounded-xl text-sm cursor-pointer">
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
                    <div className="bg-[var(--theme-surface)] border border-[var(--theme-border-strong)] rounded-2xl p-6 w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                        <h2 className="text-lg font-bold mb-5">Add Round</h2>
                        <p className="text-sm text-[var(--theme-text-secondary)] mb-4">
                            Adding to: <span className="text-white font-medium">{companies.find(c => c._id === selectedCompanyId)?.name}</span>
                        </p>
                        <form onSubmit={handleAddRound} className="space-y-4">
                            <input required placeholder="Round title (e.g. Aptitude Round 1)" value={newRound.title}
                                onChange={(e) => setNewRound({ ...newRound, title: e.target.value })}
                                className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                            />
                            <select value={newRound.round_type}
                                onChange={(e) => setNewRound({ ...newRound, round_type: e.target.value })}
                                className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
                            >
                                <option value="aptitude">Aptitude</option>
                                <option value="technical_mcq">Technical MCQ</option>
                                <option value="dsa">DSA Coding</option>
                                <option value="ai_interview">AI Interview</option>
                            </select>
                            <textarea placeholder="Round description (optional)" value={newRound.description}
                                onChange={(e) => setNewRound({ ...newRound, description: e.target.value })}
                                className="w-full bg-[var(--theme-surface-2)] border border-[var(--theme-border-strong)] rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500 resize-none"
                                rows={3}
                            />
                            <div className="flex gap-3 pt-2">
                                <button type="button" onClick={() => setShowAddRound(false)}
                                    className="flex-1 bg-[var(--theme-surface-2)] hover:bg-gray-700 px-4 py-2.5 rounded-xl text-sm cursor-pointer">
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
