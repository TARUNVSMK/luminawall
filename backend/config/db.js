const mongoose = require('mongoose');
const { buildMongoUri } = require('./mongoUri');

let connectionPromise = null;

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (connectionPromise) {
    await connectionPromise;
    return mongoose.connection;
  }

  try {
    const mongoUri = buildMongoUri(process.env);
    connectionPromise = mongoose.connect(mongoUri);
    const conn = await connectionPromise;
    connectionPromise = null;
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn.connection;
  } catch (error) {
    connectionPromise = null;
    console.error(`MongoDB connection error: ${error.message}`);
    throw error;
  }
};

module.exports = connectDB;
