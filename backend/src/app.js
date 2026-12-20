import express from 'express';
import cors from 'cors';
import { env, getEnvDiagnostics } from './config/env.js';
import { getDatabase } from './config/database.js';
import audioRoutes from './routes/audioRoutes.js';
import imageRoutes from './routes/imageRoutes.js';
import recipeRoutes from './routes/recipeRoutes.js';
import { AppError, errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

// Restrict CORS to the local frontend origin (supporting localhost & 127.0.0.1 variants)
const allowedOrigins = new Set([
  env.frontendUrl,
  env.frontendUrl.replace('localhost', '127.0.0.1'),
]);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow same-origin/non-browser tools (curl, health checks) and configured frontend origin
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }
      return callback(new AppError('CORS origin not allowed.', 403, 'CORS_BLOCKED'));
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

app.use(express.json({ limit: '2mb' }));

// Health check endpoint (never exposes secrets)
app.get('/api/health', (_req, res) => {
  const diagnostics = getEnvDiagnostics();
  let dbHealthy = false;
  try {
    getDatabase().prepare('SELECT 1').get();
    dbHealthy = true;
  } catch {
    dbHealthy = false;
  }

  res.status(dbHealthy ? 200 : 500).json({
    success: dbHealthy,
    data: {
      status: dbHealthy ? 'ok' : 'degraded',
      database: dbHealthy ? 'connected' : 'error',
      groqApiKeyConfigured: diagnostics.groqApiKeyConfigured,
      groqModelConfigured: diagnostics.groqModelConfigured,
      transcriptionModel: diagnostics.transcriptionModel,
    },
  });
});

app.use('/api/audio', audioRoutes);
app.use('/api/images', imageRoutes);
app.use('/api/recipes', recipeRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
