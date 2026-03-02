import { useState, useEffect } from 'react';
import axios from 'axios';

const PLATFORM_ICONS = {
    LeetCode: { icon: '🟠', color: 'text-orange-400', label: 'LeetCode' },
    GeeksForGeeks: { icon: '🟢', color: 'text-green-400', label: 'GFG' },
    HackerRank: { icon: '🟩', color: 'text-green-500', label: 'HackerRank' },
    Codeforces: { icon: '🔵', color: 'text-blue-400', label: 'CF' },
    YouTube: { icon: '🔴', color: 'text-red-400', label: 'YouTube' },
    Article: { icon: '📄', color: 'text-[var(--theme-text-secondary)]', label: 'Article' },
    Other: { icon: '🔗', color: 'text-[var(--theme-text-secondary)]', label: 'Link' },
};

const DIFFICULTY_STYLE = {
    Easy: 'text-green-400 border-green-500/40 bg-green-500/10',
    Medium: 'text-yellow-400 border-yellow-500/40 bg-yellow-500/10',
    Hard: 'text-red-400 border-red-500/40 bg-red-500/10',
    'N/A': 'text-[var(--theme-text-secondary)] border-gray-500/40 bg-gray-500/10',
};

/**
 * ResourceSheet — shown on CompanyDetail page to students
 * Fetches resources for the given company slug and renders them
 * grouped by section, with checkboxes stored in localStorage.
 */
const ResourceSheet = ({ companyId, companyName }) => {
    const [resources, setResources] = useState([]);
    const [loading, setLoading] = useState(true);
    // localStorage key: "done_google" -> Set of resource IDs
    const storageKey = `done_${companyId}`;
    const [done, setDone] = useState(() => {
        try { return new Set(JSON.parse(localStorage.getItem(storageKey) || '[]')); }
        catch { return new Set(); }
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                // companyId is the MongoDB _id from the URL params
                const res = await axios.get(
                    `${import.meta.env.VITE_API_URL}/admin/resources/public?company=${companyId}`
                );
                setResources(res.data);
            } catch (err) {
                console.error('Failed to load resources:', err);
            }
            setLoading(false);
        };
        fetchData();
    }, [companyId]);

    const toggleDone = (id) => {
        setDone(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            localStorage.setItem(storageKey, JSON.stringify([...next]));
            return next;
        });
    };

    // Group resources by section
    const sections = resources.reduce((acc, r) => {
        const key = r.section || 'General';
        if (!acc[key]) acc[key] = [];
        acc[key].push(r);
        return acc;
    }, {});

    const totalCount = resources.length;
    const doneCount = resources.filter(r => done.has(r._id)).length;

    if (loading) {
        return (
            <div className="py-10 text-center text-[var(--theme-text-muted)] text-sm">Loading practice sheet...</div>
        );
    }

    if (resources.length === 0) {
        return (
            <div className="py-16 text-center border border-dashed border-[var(--theme-border-strong)] rounded-2xl">
                <p className="text-4xl mb-3">📋</p>
                <p className="text-[var(--theme-text-secondary)] font-medium">No resources yet for {companyName}</p>
                <p className="text-gray-600 text-sm mt-1">Admin will add curated problems and links soon</p>
            </div>
        );
    }

    return (
        <div>
            {/* Progress bar */}
            <div className="mb-6">
                <div className="flex justify-between text-sm text-[var(--theme-text-secondary)] mb-1">
                    <span>Progress</span>
                    <span className="font-semibold text-white">{doneCount} / {totalCount} done</span>
                </div>
                <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
                    <div
                        className="h-full bg-green-500 rounded-full transition-all duration-500"
                        style={{ width: totalCount ? `${(doneCount / totalCount) * 100}%` : '0%' }}
                    />
                </div>
            </div>

            {/* Sections */}
            <div className="space-y-6">
                {Object.entries(sections).map(([sectionName, items]) => {
                    const secDone = items.filter(r => done.has(r._id)).length;
                    return (
                        <div key={sectionName}>
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="font-semibold text-sm text-[var(--theme-text-secondary)]">{sectionName}</h3>
                                <span className="text-xs text-[var(--theme-text-muted)]">{secDone}/{items.length}</span>
                            </div>
                            <div className="space-y-1">
                                {items.map(r => {
                                    const isDone = done.has(r._id);
                                    const plat = PLATFORM_ICONS[r.platform] || PLATFORM_ICONS.Other;
                                    return (
                                        <div
                                            key={r._id}
                                            className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-all ${isDone
                                                ? 'border-green-500/20 bg-green-500/5'
                                                : 'border-[var(--theme-border-strong)]/60 bg-[var(--theme-surface-2)]/30 hover:bg-gray-700/30'
                                                }`}
                                        >
                                            {/* Checkbox */}
                                            <button
                                                onClick={() => toggleDone(r._id)}
                                                className={`flex-shrink-0 w-5 h-5 rounded border-2 flex items-center justify-center transition-all cursor-pointer ${isDone ? 'border-green-500 bg-green-500' : 'border-[var(--theme-border)]'
                                                    }`}
                                            >
                                                {isDone && <span className="text-white text-xs">✓</span>}
                                            </button>

                                            {/* Platform icon */}
                                            <span className="text-lg" title={plat.label}>{plat.icon}</span>

                                            {/* Title — clickable link */}
                                            <a
                                                href={r.url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`flex-1 text-sm font-medium hover:text-blue-300 transition-colors ${isDone ? 'line-through text-[var(--theme-text-muted)]' : 'text-[var(--theme-text-primary)]'
                                                    }`}
                                            >
                                                {r.title}
                                            </a>

                                            {/* Topic tag */}
                                            {r.topic && (
                                                <span className="hidden sm:inline text-xs text-[var(--theme-text-muted)] bg-gray-700/50 px-2 py-0.5 rounded-full">
                                                    {r.topic}
                                                </span>
                                            )}

                                            {/* Difficulty */}
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${DIFFICULTY_STYLE[r.difficulty] || DIFFICULTY_STYLE['N/A']}`}>
                                                {r.difficulty}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default ResourceSheet;
