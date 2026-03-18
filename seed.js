// Script to add sample users to the database
const mongoose = require('mongoose');
const User = require('./models/User');

mongoose.connect('mongodb://localhost:27017/doubtapp', { useNewUrlParser: true, useUnifiedTopology: true });

const users = [
  { name: 'Student', email: 'student@gmail.com', password: '123456', role: 'student' },
  { name: 'Teacher', email: 'teacher@gmail.com', password: '123456', role: 'teacher' }
];

User.insertMany(users)
  .then(() => {
    console.log('Sample users added');
    mongoose.disconnect();
  })
  .catch(err => {
    console.error(err);
    mongoose.disconnect();
  });
