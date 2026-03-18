const mongoose = require('mongoose');

const doubtSchema = new mongoose.Schema({
    studentName: String,
    subject: String,
    title: String,
    description: String,
    answer: { type: String, default: '' }
});

module.exports = mongoose.model('Doubt', doubtSchema);
