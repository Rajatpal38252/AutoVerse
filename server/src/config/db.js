import mongoose from 'mongoose';
import { env } from './env.js';

let listenersRegistered = false;

function registerConnectionListeners() {
  if (listenersRegistered || env.isTest) return;
  listenersRegistered = true;

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected.');
  });
  mongoose.connection.on('reconnected', () => {
    console.log('[db] MongoDB reconnected.');
  });
  mongoose.connection.on('error', (err) => {
    console.error('[db] MongoDB connection error:', err.message);
  });
}

export async function connectDB(uri = env.mongodbUri) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured. Please check your environment variables.');
  }

  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  mongoose.set('strictQuery', true);
  registerConnectionListeners();

  const conn = await mongoose.connect(uri, {
    autoIndex: true,
    serverSelectionTimeoutMS: 15000,
  });

  if (!env.isTest) {
    console.log(`[db] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  }
  return conn.connection;
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
}

export function getDBStatus() {
  const states = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };
  return states[mongoose.connection.readyState] || 'unknown';
}
