const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: String,
    email: String,
    password: String,
    role: String, // 'student' or 'teacher'
    createdAt: { type: Date, default: Date.now },
    learningStreak: { type: Number, default: 0 },
    lastActivityDate: { type: Date, default: null }
});

module.exports = mongoose.model('User', userSchema);
