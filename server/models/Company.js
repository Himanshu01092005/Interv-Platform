const mongoose = require('mongoose');
const Schema = mongoose.Schema;

const CompanySchema = new Schema({
    name: { type: String, required: true },
    logo: { type: String },
    visiting_ymca: { type: Boolean },
    description: { type: String },
    rounds: [{ type: Schema.Types.ObjectId, ref: 'Round' }],
    date: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Company', CompanySchema);
