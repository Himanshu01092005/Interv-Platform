const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const InterviewResultSchema = new Schema({
    round_id: { type: Schema.Types.ObjectId, ref: 'Round', required: true },
    session_id: { type: String, required: true },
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
    chat_history: [{
        role: { type: String },
        text: { type: String },
    }],
    created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('InterviewResult', InterviewResultSchema);
