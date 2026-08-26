require('dotenv').config();
const mongoose = require('mongoose');

beforeAll(async () => {
  if (mongoose.connection.readyState === 0) {
    try {
      let testUri = process.env.TEST_MONGO_URI;
      if (!testUri) {
        const baseUri =
          process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/';
        try {
          const u = new URL(baseUri);
          u.pathname = '/jest_smart_school_test';
          testUri = u.toString();
        } catch (_) {
          testUri = 'mongodb://127.0.0.1:27017/jest_smart_school_test';
        }
      }
      await mongoose.connect(testUri, {
        serverSelectionTimeoutMS: 5000,
      });
    } catch (e) {
      console.warn(
        'MongoDB connection failed - DB tests will be skipped: ' + e.message
      );
    }
  }
});

afterAll(async () => {
  if (mongoose.connection.readyState !== 0) {
    try {
      await mongoose.connection.dropDatabase();
    } catch (e) {}
    await mongoose.connection.close();
  }
});
