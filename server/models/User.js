const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const UserSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    phone: { type: String, default: '' },
    password: { type: String, required: true },
    college: { type: String, default: 'YMCA' },
    credits: { type: Number, default: 0 },
    resume_url: { type: String, default: '' },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    interview_history: [{ type: Schema.Types.ObjectId, ref: 'InterviewResult' }],
    followed_companies: [{ type: Schema.Types.ObjectId, ref: 'Company' }],
    created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', UserSchema);
