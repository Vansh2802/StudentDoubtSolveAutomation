// Script to clear all data from the database
const mongoose = require('mongoose');
const User = require('./models/User');
const Doubt = require('./models/Doubt');

mongoose.connect('mongodb://localhost:27017/doubtapp', { useNewUrlParser: true, useUnifiedTopology: true });

async function clearDatabase() {
  try {
    console.log('Clearing database...');
    await User.deleteMany({});
    console.log('✓ Users cleared');
    
    await Doubt.deleteMany({});
    console.log('✓ Doubts cleared');
    
    console.log('✅ Database cleared successfully');
    mongoose.disconnect();
  } catch (err) {
    console.error('❌ Error clearing database:', err);
    mongoose.disconnect();
  }
}

clearDatabase();
