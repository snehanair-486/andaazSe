import { Router } from 'express';
import {
  handleGetAudio,
  handleTranscribeAudio,
  handleUploadAudio,
} from '../controllers/audioController.js';
import { audioUploadMiddleware } from '../middleware/upload.js';

const router = Router();

// Upload audio file locally into backend/uploads/
router.post('/upload', audioUploadMiddleware.single('audio'), handleUploadAudio);

// Transcribe an uploaded audio file or an existing audioId using Groq Whisper
router.post('/transcribe', (req, res, next) => {
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('multipart/form-data')) {
    return audioUploadMiddleware.single('audio')(req, res, (err) => {
      if (err) return next(err);
      return handleTranscribeAudio(req, res, next);
    });
  }
  return handleTranscribeAudio(req, res, next);
});

// Stream a stored audio recording with strict filename/path validation
router.get('/:fileName', handleGetAudio);

export default router;
