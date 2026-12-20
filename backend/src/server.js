import fs from 'fs';
import { DATA_DIR, UPLOADS_DIR, env, getEnvDiagnostics } from './config/env.js';
import { closeDatabase, getDatabase } from './config/database.js';
import app from './app.js';

// Ensure required local storage directories exist
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Initialize SQLite schema immediately at startup
getDatabase();

const diagnostics = getEnvDiagnostics();

const server = app.listen(env.port, () => {
  console.log(`\nAndaaz Se backend listening on http://localhost:${env.port}`);
  console.log(`CORS allowed origin: ${env.frontendUrl}`);
  console.log(`SQLite database: ${env.databasePath}`);
  console.log(`Local audio uploads: ${UPLOADS_DIR}`);
  console.log(
    `Groq status: API key ${diagnostics.groqApiKeyConfigured ? 'configured' : 'MISSING'}, ` +
      `chat model ${diagnostics.groqModelConfigured ? 'configured' : 'MISSING'}, ` +
      `transcription model=${diagnostics.transcriptionModel}`
  );
  if (diagnostics.warnings.length > 0) {
    console.warn('\nConfiguration warnings:');
    diagnostics.warnings.forEach((w) => console.warn(`  - ${w}`));
  }
  console.log('');
});

function gracefulShutdown(signal) {
  console.log(`\nReceived ${signal}. Closing server and SQLite database...`);
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
}

process.on('SIGINT', () => gracefulShutdown('SIGINT'));
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
