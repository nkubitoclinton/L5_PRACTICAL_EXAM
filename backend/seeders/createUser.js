require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_school_attendance';

async function run() {
  await mongoose.connect(MONGO);
  const existing = await User.findOne({ email: 'cton2023@gmail.com' });
  if (existing) {
    console.log('User already exists:', existing);
  } else {
    const user = new User({
      name: 'CLIN TON',
      email: 'cton2023@gmail.com',
      password: 'CLINTON',
      role: 'admin',
    });
    await user.save();
    console.log('Created user:', user);
  }
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });
