const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const ExperienceSchema = new Schema({
    company_name: { type: String, required: true },
    company_id: { type: Schema.Types.ObjectId, ref: 'Company' },
    role: { type: String, required: true },
    type: { type: String, default: 'On-campus' },
    location: { type: String },
    stipend_or_ctc: { type: String },
    num_rounds: { type: Number },

    // AI Parsed clean data
    details: {
        round_breakdown: [
            {
                round_name: String,
                description: String,
            }
        ],
        project_focus: { type: String },
        hr_questions: [String],
        technical_questions: [String]
    },

    difficultyLevel: { type: Number, min: 1, max: 10 },
    pro_tip: { type: String },
    resources_used: { type: String },
    pass_out_year: { type: String },
    branch: { type: String },

    // Raw original text (for backup/reference)
    raw_experience_text: { type: String },

    created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Experience', ExperienceSchema);
