const mongoose = require('mongoose');

const doubtSchema = new mongoose.Schema({
    studentName: String,
    studentEmail: String,
    subject: String,
    topic: String,
    title: String,
    description: String,
    answer: { type: String, default: '' },
    status: { type: String, enum: ['Open', 'In Progress', 'Resolved', 'Closed'], default: 'Open' },
    createdAt: { type: Date, default: Date.now },
    answeredAt: { type: Date, default: null }
});

module.exports = mongoose.model('Doubt', doubtSchema);
