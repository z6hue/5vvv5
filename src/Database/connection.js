const mongoose = require('mongoose');
const logger = require('../Utils/logger');

module.exports = {
  async connect() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
      throw new Error('MONGODB_URI is not set in .env');
    }

    mongoose.set('strictQuery', true);

    try {
      await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 15000,
      });
      logger.info('✅ Connected to MongoDB successfully.');
    } catch (error) {
      logger.error(`❌ MongoDB connection failed: ${error.message}`);
      throw error;
    }

    mongoose.connection.on('error', (err) => {
      logger.error(`MongoDB connection error: ${err.message}`);
    });

    mongoose.connection.on('disconnected', () => {
      logger.warn('MongoDB disconnected. Reconnecting...');
    });

    return mongoose.connection;
  },

  async disconnect() {
    await mongoose.disconnect();
    logger.info('MongoDB disconnected.');
  },
};
