require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const MONGO = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart_school_attendance';

async function run() {
  await mongoose.connect(MONGO);
  const users = await User.find({}).select('+password').lean();
  console.log('Users:', users);
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });
