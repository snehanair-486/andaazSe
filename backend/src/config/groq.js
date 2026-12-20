import Groq from 'groq-sdk';
import { env } from './env.js';
import { AppError } from '../middleware/errorHandler.js';

let groqClient = null;
let cachedKey = null;

export function getGroqClient() {
  if (!env.groqApiKey) {
    throw new AppError(
      'Groq API key is missing. Add GROQ_API_KEY to backend/.env and restart the backend server.',
      503,
      'GROQ_API_KEY_MISSING'
    );
  }

  if (!groqClient || cachedKey !== env.groqApiKey) {
    groqClient = new Groq({ apiKey: env.groqApiKey });
    cachedKey = env.groqApiKey;
  }

  return groqClient;
}

export function requireGroqChatModel() {
  if (!env.groqModel) {
    throw new AppError(
      'GROQ_MODEL is not configured. Set GROQ_MODEL (e.g., qwen/qwen3.8-27b) in backend/.env and restart the backend server.',
      503,
      'GROQ_MODEL_MISSING'
    );
  }
  return env.groqModel;
}

export function requireGroqTranscriptionModel() {
  return env.groqTranscriptionModel || 'whisper-large-v3-turbo';
}
