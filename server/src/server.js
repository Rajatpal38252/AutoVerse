import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env, validateEnv } from './config/env.js';

validateEnv();

let server;

async function startServer() {
  try {
    await connectDB();
    server = app.listen(env.port, '0.0.0.0', () => {
      console.log(`[server] AutoVerse API running on 0.0.0.0:${env.port} (${env.nodeEnv})`);
    });
  } catch (err) {
    console.error('[server] Failed to start server:', err.message);
    process.exit(1);
  }
}

const shutdown = async (signal) => {
  console.log(`[server] ${signal} received. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  } else {
    await disconnectDB();
    process.exit(0);
  }
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
