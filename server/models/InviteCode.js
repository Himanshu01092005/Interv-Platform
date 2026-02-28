const mongoose = require('mongoose');

/**
 * InviteCode — admin-generated unique codes for beta access.
 * Each code can be single-use or multi-use (admin's choice).
 * On register, user must provide a valid unused code.
 */
const InviteCodeSchema = new mongoose.Schema({
    code: { type: String, required: true, unique: true, uppercase: true },
    label: { type: String, default: '' },          // e.g. "Rahul's code", "Batch 2025"
    max_uses: { type: Number, default: 1 },           // 1 = single use, 0 = unlimited
    used_count: { type: Number, default: 0 },
    is_active: { type: Boolean, default: true },
    created_by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    used_by: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    created_at: { type: Date, default: Date.now },
    expires_at: { type: Date, default: null },           // null = no expiry
});

// Is this code still valid to use?
InviteCodeSchema.methods.isValid = function () {
    if (!this.is_active) return false;
    if (this.max_uses > 0 && this.used_count >= this.max_uses) return false;
    if (this.expires_at && new Date() > this.expires_at) return false;
    return true;
};

module.exports = mongoose.model('InviteCode', InviteCodeSchema);
