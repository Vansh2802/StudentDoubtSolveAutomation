const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Login Page
router.get('/login', (req, res) => {
    res.sendFile(require('path').join(__dirname, '../public/login.html'));
});

// Login POST
router.post('/login', async (req, res) => {
    const { email, password, role } = req.body;
    const user = await User.findOne({ email, password, role });
    if (user) {
        req.session.user = { name: user.name, email: user.email, role: user.role };
        if (role === 'student') return res.redirect('/student');
        if (role === 'teacher') return res.redirect('/teacher');
    } else {
        res.send('<script>alert("Invalid credentials");window.location="/login";</script>');
    }
});

// Logout
router.get('/logout', (req, res) => {
    req.session.destroy(() => {
        res.redirect('/login');
    });
});

// Student Dashboard
router.get('/student', (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') return res.redirect('/login');
    res.sendFile(require('path').join(__dirname, '../public/student_dashboard.html'));
});

// Student: View Doubts Page
router.get('/view_doubts.html', (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') return res.redirect('/login');
    res.sendFile(require('path').join(__dirname, '../public/view_doubts.html'));
});

// Student: Analytics Page
router.get('/student/analytics', (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') return res.redirect('/login');
    res.sendFile(require('path').join(__dirname, '../public/student_analytics.html'));
});

// Teacher Dashboard
router.get('/teacher', (req, res) => {
    if (!req.session.user || req.session.user.role !== 'teacher') return res.redirect('/login');
    res.sendFile(require('path').join(__dirname, '../public/teacher_dashboard.html'));
});

// Teacher: Analytics Page
router.get('/teacher/analytics', (req, res) => {
    if (!req.session.user || req.session.user.role !== 'teacher') return res.redirect('/login');
    res.sendFile(require('path').join(__dirname, '../public/teacher_analytics.html'));
});

module.exports = router;
