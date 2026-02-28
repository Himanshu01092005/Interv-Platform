const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const InterviewResultSchema = new Schema({
    user_id: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    round_id: { type: Schema.Types.ObjectId, ref: 'Round', default: null },  // null for Quick Interview
    session_id: { type: String, required: true },
    label: { type: String, default: 'Practice Interview' },  // e.g. "Frontend • Junior • Hard"
    scores: {
        communication: { type: Number, min: 0, max: 10 },
        technical_knowledge: { type: Number, min: 0, max: 10 },
        problem_solving: { type: Number, min: 0, max: 10 },
        confidence: { type: Number, min: 0, max: 10 },
        overall: { type: Number, min: 0, max: 10 },
    },
    strengths: [String],
    weaknesses: [String],
    verdict: { type: String },
    summary: { type: String },
    chat_history: [{ role: String, text: String }],
    created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('InterviewResult', InterviewResultSchema);
