const mongoose = require('mongoose');

/**
 * Note — admin-written important notes for a company.
 * Students see these as expandable cards on the CompanyDetail page.
 * Level can be 'Intern', 'Junior', 'Senior', or 'General'.
 */
const NoteSchema = new mongoose.Schema({
    company: { type: String, required: true, index: true }, // matches offCampusCompanies.js id
    level: { type: String, enum: ['General', 'Intern', 'Junior', 'Senior'], default: 'General' },
    title: { type: String, required: true },              // e.g. "Samsung 2024 Experience"
    content: { type: String, required: true },              // plain text
    source: { type: String, default: '' },                 // e.g. "Shared by Priya (Senior 2023)"
    is_pinned: { type: Boolean, default: false },             // pinned notes appear first
    added_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Note', NoteSchema);
