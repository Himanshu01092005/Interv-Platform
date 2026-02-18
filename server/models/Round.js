const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const RoundSchema = new Schema({
    company_id: { type: Schema.Types.ObjectId, ref: 'Company' },
    round_order: { type: Number },
    round_type: { type: String, enum: ['aptitude', 'technical_mcq', 'dsa', 'ai_interview'] },
    resources: { type: Array, of: { title: String, link: String } },
    questions: { type: Array, of: { title: String, link: String } },
    date: { type: Date, default: Date.now }
})


module.exports = mongoose.model('Round', RoundSchema);
