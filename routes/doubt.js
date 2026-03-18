const express = require('express');
const router = express.Router();
const Doubt = require('../models/Doubt');

// Ask Doubt Page
router.get('/ask', (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') return res.redirect('/login');
    res.sendFile(require('path').join(__dirname, '../public/ask_doubt.html'));
});

// Submit Doubt
router.post('/ask', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') return res.redirect('/login');
    const { subject, title, description } = req.body;
    await Doubt.create({
        studentName: req.session.user.name,
        subject,
        title,
        description,
        answer: ''
    });
    res.redirect('/student');
});

// Student: View My Doubts
router.get('/my', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') return res.status(401).json([]);
    const doubts = await Doubt.find({ studentName: req.session.user.name });
    res.json(doubts);
});

// Teacher: View All Doubts
router.get('/all', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'teacher') return res.status(401).json([]);
    const doubts = await Doubt.find();
    res.json(doubts);
});

// Teacher: Answer Doubt
router.post('/answer', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'teacher') return res.status(401).send('Unauthorized');
    const { id, answer } = req.body;
    await Doubt.findByIdAndUpdate(id, { answer });
    res.send('Answer submitted');
});

module.exports = router;
