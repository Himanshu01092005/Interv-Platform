const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const RoundSchema = new Schema({
    company_id: { type: Schema.Types.ObjectId, ref: 'Company' },
    round_order: { type: Number },
    round_type: { type: String, enum: ['aptitude', 'technical_mcq', 'dsa', 'ai_interview'] },
    resources: [{ title: String, link: String }],
    questions: [{ title: String, link: String }],
    // MCQ quiz questions for aptitude/technical rounds
    quiz_questions: [{
        question: String,
        options: [String],
        correct_answer: Number  // index of the correct option (0-based)
    }],
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Round', RoundSchema);
