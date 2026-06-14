import mongoose from 'mongoose';
import { config } from './config.js';

export const connectDatabase = async () => {
  if (!config.mongoUri) {
    console.warn('MONGODB_URI is not set. Using in-memory fallback mode.');
    return false;
  }

  await mongoose.connect(config.mongoUri);
  return true;
};

export const isMongoConnected = () => mongoose.connection.readyState === 1;
