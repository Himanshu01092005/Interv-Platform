const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const RoundSchema = new Schema({
    company_id: { type: Schema.Types.ObjectId, ref: 'Company' },
    title: { type: String, default: '' },
    round_order: { type: Number },
    round_type: { type: String, enum: ['aptitude', 'technical_mcq', 'dsa', 'ai_interview'] },

    // ── External resource links (YouTube, GFG articles, etc.) ──
    resources: [{ title: String, link: String }],

    // ── Question sheet (Striver-style list, no code runner yet) ──
    questions: [{
        title: { type: String, required: true },
        difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard', 'N/A'], default: 'Medium' },
        topic: { type: String, default: '' },       // e.g. "Arrays", "DP", "Time & Work"
        url: { type: String, default: '' },       // optional external link (LeetCode/GFG)
        notes: { type: String, default: '' },       // hint / explanation (plain text)
        platform: { type: String, default: 'LeetCode' }, // for icon display
        created_at: { type: Date, default: Date.now },
    }],

    // ── MCQ quiz questions for aptitude/technical rounds ──
    quiz_questions: [{
        question: String,
        options: [String],
        correct_answer: Number,  // index (0-based)
        explanation: { type: String, default: '' },   // plain text explanation
    }],

    date: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Round', RoundSchema);
