import dotenv from 'dotenv';

dotenv.config();

const normalizeOrigin = (origin) => origin.trim().replace(/\/+$/, '');

const parseOrigins = (value) => {
  if (!value) return ['http://localhost:5173'];
  return value
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
  port: Number(process.env.PORT) || 5000,
  mongodbUri: (process.env.MONGODB_URI || '').trim(),
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'test' ? 'test-jwt-secret-key-min-32-chars-long' : ''),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientOrigins: parseOrigins(process.env.CLIENT_URL),
  rateLimitWindowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  rateLimitMax: Number(process.env.RATE_LIMIT_MAX) || 200,
};

export function validateEnv() {
  const missing = [];
  if (!env.mongodbUri && !env.isTest) {
    missing.push('MONGODB_URI');
  } else if (
    env.mongodbUri &&
    !env.isTest &&
    !/^mongodb(\+srv)?:\/\//i.test(env.mongodbUri)
  ) {
    missing.push('MONGODB_URI (must start with mongodb:// or mongodb+srv://)');
  }
  if (!env.jwtSecret || env.jwtSecret.length < 16) missing.push('JWT_SECRET (min 16 chars)');

  if (missing.length > 0 && env.isProduction) {
    throw new Error(`Missing or invalid required environment variables: ${missing.join(', ')}`);
  }

  if (missing.length > 0 && !env.isTest) {
    console.warn(`[env] Warning: missing environment variables: ${missing.join(', ')}`);
  }
}
