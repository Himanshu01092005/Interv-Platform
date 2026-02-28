const mongoose = require('mongoose');
const Schema = mongoose.Schema;

/**
 * Resource — a curated external link (problem/video/article) for a company
 *
 * Admin adds these via the Admin Dashboard.
 * Students consume them on the Company Detail page as a practice sheet.
 */
const ResourceSchema = new Schema({
    // Which company this belongs to (MongoDB _id as string, or company name slug)
    company: { type: String, required: false, index: true, default: '' },

    // Optional: scope to a specific round (for round-level practice resources)
    round_id: { type: Schema.Types.ObjectId, ref: 'Round', index: true, default: null },

    // Optional section header, e.g. "Arrays & Hashing", "System Design Basics"
    section: { type: String, default: 'General' },

    // The problem/resource title shown to the student
    title: { type: String, required: true },

    // External URL (LeetCode / GFG / YouTube / etc.)
    url: { type: String, required: true },

    // Platform for icon display
    platform: {
        type: String,
        enum: ['LeetCode', 'GeeksForGeeks', 'HackerRank', 'Codeforces', 'YouTube', 'Article', 'Other'],
        default: 'LeetCode',
    },

    difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard', 'N/A'], default: 'Medium' },
    topic: { type: String, default: '' },       // e.g. "Arrays", "DP", "Graphs"
    order: { type: Number, default: 0 },        // for manual ordering within a section
    added_by: { type: Schema.Types.ObjectId, ref: 'User' },
    created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Resource', ResourceSchema);
