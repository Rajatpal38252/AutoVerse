import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';

import { env } from './config/env.js';
import { getDBStatus } from './config/db.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { sanitizeInput } from './middleware/sanitize.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import brandRoutes from './routes/brandRoutes.js';
import vehicleRoutes from './routes/vehicleRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import favouriteRoutes from './routes/favouriteRoutes.js';
import comparisonRoutes from './routes/comparisonRoutes.js';
import recommendationRoutes from './routes/recommendationRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import contactRoutes from './routes/contactRoutes.js';

const app = express();

app.set('trust proxy', 1);

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// CORS restriction (normalize trailing slashes to prevent silent origin mismatches)
const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    const normalized = origin.trim().replace(/\/+$/, '');
    if (env.clientOrigins.includes(normalized) || env.clientOrigins.includes('*')) {
      return callback(null, true);
    }
    if (!env.isProduction && /^http:\/\/localhost:\d+$/.test(normalized)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy: origin ${origin} is not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

app.use(compression());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
app.use(cookieParser());
app.use(sanitizeInput);

if (!env.isTest) {
  app.use(morgan(env.isProduction ? 'combined' : 'dev'));
}

// Root welcome route
app.get('/', (_req, res) => {
  res.json({
    success: true,
    name: 'AutoVerse API',
    tagline: 'Discover. Compare. Drive.',
    version: '1.0.0',
    docs: '/api/v1/health',
  });
});

// Rate limiter for API
app.use('/api/v1', apiLimiter);

// Health check endpoint
app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'AutoVerse API is running',
    data: {
      status: 'ok',
      environment: env.nodeEnv,
      database: getDBStatus(),
      uptimeSeconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    },
  });
});

// Versioned REST routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/brands', brandRoutes);
app.use('/api/v1/vehicles', vehicleRoutes);
app.use('/api/v1/reviews', reviewRoutes);
app.use('/api/v1/favourites', favouriteRoutes);
app.use('/api/v1/comparisons', comparisonRoutes);
app.use('/api/v1/recommendations', recommendationRoutes);
app.use('/api/v1/admin', adminRoutes);
app.use('/api/v1/contact', contactRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
