const express = require('express');
const router = express.Router();
const Doubt = require('../models/Doubt');
const User = require('../models/User');

// Ask Doubt Page
router.get('/ask', (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') return res.redirect('/login');
    res.sendFile(require('path').join(__dirname, '../public/ask_doubt.html'));
});

// Submit Doubt
router.post('/ask', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') return res.redirect('/login');
    const { subject, topic, title, description } = req.body;
    await Doubt.create({
        studentName: req.session.user.name,
        studentEmail: req.session.user.email,
        subject,
        topic,
        title,
        description,
        answer: '',
        status: 'Open',
        createdAt: new Date()
    });
    res.redirect('/student');
});

// Student: View My Doubts
router.get('/my', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') return res.status(401).json([]);
    const doubts = await Doubt.find({ studentName: req.session.user.name }).sort({ createdAt: -1 });
    res.json(doubts);
});

// Teacher: View All Doubts
router.get('/all', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'teacher') return res.status(401).json([]);
    const doubts = await Doubt.find().sort({ createdAt: -1 });
    res.json(doubts);
});

// Teacher: Answer Doubt
router.post('/answer', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'teacher') return res.status(401).send('Unauthorized');
    const { id, answer } = req.body;
    await Doubt.findByIdAndUpdate(id, { answer, status: 'Resolved', answeredAt: new Date() });
    res.send('Answer submitted');
});

// ANALYTICS ENDPOINTS

// Student Analytics: Get student progress data
router.get('/analytics/student', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'student') return res.status(401).json({});
    
    const email = req.session.user.email;
    const userDoc = await User.findOne({ email });
    const doubts = await Doubt.find({ studentEmail: email });
    
    const resolved = doubts.filter(d => d.status === 'Resolved').length;
    const pending = doubts.filter(d => d.status === 'Open').length;
    const inProgress = doubts.filter(d => d.status === 'In Progress').length;
    
    // Calculate topic-wise performance
    const topicStats = {};
    doubts.forEach(d => {
        if (!topicStats[d.topic]) {
            topicStats[d.topic] = { total: 0, resolved: 0 };
        }
        topicStats[d.topic].total++;
        if (d.status === 'Resolved') topicStats[d.topic].resolved++;
    });
    
    // Convert to array and sort by weakness (lowest resolution rate)
    const topicsArray = Object.keys(topicStats).map(topic => ({
        topic,
        total: topicStats[topic].total,
        resolved: topicStats[topic].resolved,
        resolutionRate: ((topicStats[topic].resolved / topicStats[topic].total) * 100).toFixed(2)
    })).sort((a, b) => a.resolutionRate - b.resolutionRate);
    
    // Calculate averageResolutionTime
    const resolvedDoubts = doubts.filter(d => d.answeredAt);
    let avgResolutionTime = 0;
    if (resolvedDoubts.length > 0) {
        const totalTime = resolvedDoubts.reduce((sum, d) => {
            const diff = new Date(d.answeredAt) - new Date(d.createdAt);
            return sum + diff;
        }, 0);
        avgResolutionTime = Math.round(totalTime / resolvedDoubts.length / (1000 * 60)); // in minutes
    }
    
    res.json({
        learningStreak: userDoc ? userDoc.learningStreak : 0,
        totalDoubts: doubts.length,
        resolved,
        pending,
        inProgress,
        resolutionRate: doubts.length > 0 ? ((resolved / doubts.length) * 100).toFixed(2) : 0,
        avgResolutionTime,
        topicsArray,
        recentDoubts: doubts.slice(0, 5)
    });
});

// Teacher Analytics: Get engagement and performance data
router.get('/analytics/teacher', async (req, res) => {
    if (!req.session.user || req.session.user.role !== 'teacher') return res.status(401).json({});
    
    const doubts = await Doubt.find();
    const users = await User.find({ role: 'student' });
    
    // Student engagement stats
    const studentEngagement = {};
    users.forEach(user => {
        const studentDoubts = doubts.filter(d => d.studentEmail === user.email);
        studentEngagement[user.name] = {
            email: user.email,
            totalDoubts: studentDoubts.length,
            resolved: studentDoubts.filter(d => d.status === 'Resolved').length,
            pending: studentDoubts.filter(d => d.status === 'Open').length,
            lastActivity: studentDoubts.length > 0 ? studentDoubts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))[0].createdAt : null
        };
    });
    
    // Common error topics (topics with most pending doubts)
    const topicStats = {};
    doubts.forEach(d => {
        if (!topicStats[d.topic]) {
            topicStats[d.topic] = { total: 0, pending: 0, resolved: 0 };
        }
        topicStats[d.topic].total++;
        if (d.status === 'Open') topicStats[d.topic].pending++;
        if (d.status === 'Resolved') topicStats[d.topic].resolved++;
    });
    
    const commonTopics = Object.keys(topicStats).map(topic => ({
        topic,
        total: topicStats[topic].total,
        pending: topicStats[topic].pending,
        resolved: topicStats[topic].resolved
    })).sort((a, b) => b.pending - a.pending);
    
    // Response SLA - Average time to answer per topic
    const slaStats = {};
    doubts.filter(d => d.answeredAt).forEach(d => {
        if (!slaStats[d.topic]) {
            slaStats[d.topic] = { times: [], count: 0 };
        }
        const diffMinutes = (new Date(d.answeredAt) - new Date(d.createdAt)) / (1000 * 60);
        slaStats[d.topic].times.push(diffMinutes);
        slaStats[d.topic].count++;
    });
    
    const slaArray = Object.keys(slaStats).map(topic => ({
        topic,
        avgResponseTime: Math.round(slaStats[topic].times.reduce((a, b) => a + b, 0) / slaStats[topic].count),
        count: slaStats[topic].count
    })).sort((a, b) => b.avgResponseTime - a.avgResponseTime);
    
    const pendingDoubts = doubts.filter(d => d.status === 'Open' || d.status === 'In Progress');
    
    res.json({
        totalStudents: users.length,
        totalDoubts: doubts.length,
        resolvedDoubts: doubts.filter(d => d.status === 'Resolved').length,
        pendingDoubts: pendingDoubts.length,
        resolutionRate: doubts.length > 0 ? ((doubts.filter(d => d.status === 'Resolved').length / doubts.length) * 100).toFixed(2) : 0,
        studentEngagement: Object.values(studentEngagement),
        commonTopics,
        slaMetrics: slaArray,
        pendingDoubtsList: pendingDoubts.map(d => ({
            _id: d._id,
            title: d.title,
            studentName: d.studentName,
            topic: d.topic,
            createdAt: d.createdAt,
            status: d.status
        }))
    });
});

module.exports = router;
