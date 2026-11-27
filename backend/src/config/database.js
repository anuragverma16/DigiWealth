const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.DATABASE_URL);

    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    // Never exit the process from here; the caller decides what to do
    console.error('Database connection error:', error.message);
    return null;
  }
};

module.exports = connectDB;
