// Simple Student Doubt Solving Web Application
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bodyParser = require('body-parser');
const session = require('express-session');

const app = express();

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/doubtapp', { useNewUrlParser: true, useUnifiedTopology: true });

// Middleware
app.use(bodyParser.urlencoded({ extended: false }));
app.use(bodyParser.json());
app.use(session({
    secret: 'simple-secret',
    resave: false,
    saveUninitialized: true
}));
app.use(express.static(path.join(__dirname, 'public')));

// Routes
const userRoutes = require('./routes/user');
const doubtRoutes = require('./routes/doubt');

// Redirect root to /login
app.get('/', (req, res) => {
    res.redirect('/login');
});

app.use('/', userRoutes);
app.use('/doubt', doubtRoutes);

// Start server
const PORT = 3001;
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
