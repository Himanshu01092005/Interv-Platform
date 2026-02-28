const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CompanySchema = new Schema({
    // ─── Core ───
    name: { type: String, required: true },
    icon: { type: String, default: '🏢' },
    description: { type: String, default: '' },
    logo: { type: String, default: '' },

    // ─── Classification ───
    is_off_campus: { type: Boolean, default: false },
    visiting_ymca: { type: Boolean, default: true },
    is_visible: { type: Boolean, default: true },
    company_type: { type: String, default: 'Product' },
    badge: { type: String, default: '' },
    badge_color: { type: String, default: 'bg-gray-500/20 text-gray-400' },
    color: { type: String, default: 'from-gray-700/20 to-gray-600/20' },
    border: { type: String, default: 'border-gray-600/30' },

    // ─── Off-campus enrichment ───
    location: { type: String, default: '' },
    salary: { type: String, default: '' },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard', ''], default: '' },
    apply_link: { type: String, default: '' },
    process: [{ step: String, desc: String }],
    skills: [{ type: String }],
    tips: [{ type: String }],

    // ─── On-campus specific fields ───
    senior_tips: [{ type: String }],                      // experiences from placed seniors
    ctc_package: { type: String, default: '' },           // e.g. "₹6–12 LPA"
    roles_offered: [{ type: String }],                    // ["SDE", "Analyst", "SRE"]
    cutoff_cgpa: { type: String, default: '' },           // e.g. "7.0+"
    cutoff_branches: [{ type: String }],                  // ["CSE", "IT", "ECE"]
    visit_month: { type: String, default: '' },           // e.g. "October–November"
    visit_year: { type: String, default: '' },            // e.g. "2025"
    bond: { type: String, default: '' },                  // e.g. "2 years" or "None"
    work_mode: { type: String, default: '' },             // "On-site / Hybrid / Remote"

    // ─── Quick Interview config ───
    quick_interview: {
        role: { type: String, default: 'backend' },
        level: { type: String, default: 'junior' },
        difficulty: { type: String, default: 'medium' },
    },

    // ─── Rounds ───
    rounds: [{ type: Schema.Types.ObjectId, ref: 'Round' }],

    date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Company', CompanySchema);
