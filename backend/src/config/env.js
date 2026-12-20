import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const BACKEND_ROOT = path.resolve(__dirname, '..', '..');
export const DATA_DIR = path.join(BACKEND_ROOT, 'data');
export const UPLOADS_DIR = path.join(BACKEND_ROOT, 'uploads');
export const IMAGES_DIR = path.join(UPLOADS_DIR, 'images');

// Load backend/.env explicitly so running from project root or backend/ both work
dotenv.config({ path: path.join(BACKEND_ROOT, '.env') });

export const env = {
  port: Number.parseInt(process.env.PORT || '5000', 10),
  frontendUrl: (process.env.FRONTEND_URL || 'http://localhost:5173').trim().replace(/\/$/, ''),
  groqApiKey: (process.env.GROQ_API_KEY || '').trim(),
  groqModel: (process.env.GROQ_MODEL || '').trim(),
  groqTranscriptionModel: (
    process.env.GROQ_TRANSCRIPTION_MODEL || 'whisper-large-v3-turbo'
  ).trim(),
  databasePath: path.join(DATA_DIR, 'andaaz_se.db'),
  maxAudioSizeBytes: 25 * 1024 * 1024, // 25 MB (matches Groq Whisper limit)
};

export function getEnvDiagnostics() {
  const warnings = [];
  if (!Number.isFinite(env.port) || env.port <= 0) {
    warnings.push('PORT must be a positive integer; defaulting to 5000.');
    env.port = 5000;
  }
  if (!env.groqApiKey) {
    warnings.push(
      'GROQ_API_KEY is not set in backend/.env. Transcription and recipe generation endpoints will return a configuration error until it is added.'
    );
  }
  if (!env.groqModel) {
    warnings.push(
      'GROQ_MODEL is not set in backend/.env. Recipe generation will return a configuration error until it is configured.'
    );
  }
  return {
    groqApiKeyConfigured: Boolean(env.groqApiKey),
    groqModelConfigured: Boolean(env.groqModel),
    transcriptionModel: env.groqTranscriptionModel,
    warnings,
  };
}
