const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/aichatbot', {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`[MongoDB] Connected to Host: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`[MongoDB Warning] Could not connect to local/atlas MongoDB: ${error.message}`);
    console.warn('[MongoDB Warning] Operating with fallback memory handlers for endpoints if DB is offline.');
  }
};

module.exports = connectDB;
