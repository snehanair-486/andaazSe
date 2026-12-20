import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { UPLOADS_DIR, env } from '../config/env.js';
import { AppError } from './errorHandler.js';

export const ALLOWED_EXTENSIONS = new Set([
  '.webm',
  '.wav',
  '.mp3',
  '.m4a',
  '.ogg',
  '.mp4',
  '.mpeg',
  '.mpga',
  '.flac',
  '.aac',
  '.opus',
]);

const MIME_TO_EXT = {
  'audio/webm': '.webm',
  'video/webm': '.webm', // Chrome MediaRecorder sometimes emits video/webm for audio-only blobs
  'audio/wav': '.wav',
  'audio/x-wav': '.wav',
  'audio/wave': '.wav',
  'audio/mpeg': '.mp3',
  'audio/mp3': '.mp3',
  'audio/mp4': '.m4a',
  'audio/x-m4a': '.m4a',
  'audio/m4a': '.m4a',
  'audio/aac': '.aac',
  'audio/ogg': '.ogg',
  'audio/opus': '.ogg',
  'audio/flac': '.flac',
  'audio/x-flac': '.flac',
};

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function resolveSafeExtension(file) {
  const originalExt = path.extname(file.originalname || '').toLowerCase();
  if (ALLOWED_EXTENSIONS.has(originalExt)) {
    return originalExt;
  }
  const normalizedMime = (file.mimetype || '').split(';')[0].trim().toLowerCase();
  return MIME_TO_EXT[normalizedMime] || null;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = resolveSafeExtension(file) || '.webm';
    const uniqueName = `recipe-${crypto.randomUUID()}${ext}`;
    cb(null, uniqueName);
  },
});

function fileFilter(_req, file, cb) {
  const normalizedMime = (file.mimetype || '').split(';')[0].trim().toLowerCase();
  const ext = resolveSafeExtension(file);
  const validMime =
    normalizedMime.startsWith('audio/') || normalizedMime === 'video/webm' || !normalizedMime;

  if (!ext || !validMime) {
    return cb(
      new AppError(
        'Unsupported audio format. Please upload MP3, WAV, M4A, WebM, OGG, FLAC, or AAC.',
        400,
        'UNSUPPORTED_AUDIO_FORMAT'
      )
    );
  }

  return cb(null, true);
}

export const audioUploadMiddleware = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.maxAudioSizeBytes,
    files: 1,
  },
});

export function removeUploadedFileQuietly(filePath) {
  if (!filePath) return;
  try {
    const resolved = path.resolve(filePath);
    if (resolved.startsWith(UPLOADS_DIR) && fs.existsSync(resolved)) {
      fs.unlinkSync(resolved);
    }
  } catch {
    // Ignore cleanup errors
  }
}

const SAFE_AUDIO_FILENAME_RE = /^recipe-[a-f0-9-]{36}\.[a-z0-9]{2,5}$/i;

export function resolveStoredAudioPath(audioIdOrFileName) {
  if (typeof audioIdOrFileName !== 'string') {
    return null;
  }
  const baseName = path.basename(audioIdOrFileName.trim());
  if (!SAFE_AUDIO_FILENAME_RE.test(baseName)) {
    return null;
  }
  const resolvedPath = path.resolve(UPLOADS_DIR, baseName);
  if (!resolvedPath.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }
  return { fileName: baseName, fullPath: resolvedPath };
}
