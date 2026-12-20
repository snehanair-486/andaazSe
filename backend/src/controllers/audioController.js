import fs from 'fs';
import { AppError } from '../middleware/errorHandler.js';
import {
  removeUploadedFileQuietly,
  resolveStoredAudioPath,
} from '../middleware/upload.js';
import { transcribeAudioFile } from '../services/groqTranscriptionService.js';

export async function handleUploadAudio(req, res, next) {
  try {
    if (!req.file) {
      throw new AppError(
        'No audio file was received. Please record or select an audio file.',
        400,
        'AUDIO_FILE_REQUIRED'
      );
    }

    if (req.file.size === 0) {
      removeUploadedFileQuietly(req.file.path);
      throw new AppError(
        'The uploaded audio file is empty. Please try recording again.',
        400,
        'EMPTY_AUDIO_FILE'
      );
    }

    res.status(201).json({
      success: true,
      data: {
        audioId: req.file.filename,
        audioFileName: req.file.filename,
        mimeType: req.file.mimetype,
        size: req.file.size,
      },
    });
  } catch (err) {
    if (req.file?.path) {
      removeUploadedFileQuietly(req.file.path);
    }
    next(err);
  }
}

export async function handleTranscribeAudio(req, res, next) {
  const uploadedFile = req.file;
  try {
    const language = req.body?.language;
    let targetFilePath = null;
    let audioId = null;

    if (uploadedFile) {
      targetFilePath = uploadedFile.path;
      audioId = uploadedFile.filename;
    } else if (req.body?.audioId || req.body?.audioFileName) {
      const requestedId = req.body.audioId || req.body.audioFileName;
      const resolved = resolveStoredAudioPath(requestedId);
      if (!resolved) {
        throw new AppError('Invalid audio identifier provided.', 400, 'INVALID_AUDIO_ID');
      }
      targetFilePath = resolved.fullPath;
      audioId = resolved.fileName;
    } else {
      throw new AppError(
        'Provide either an uploaded audio file or an audioId from a previous upload.',
        400,
        'AUDIO_SOURCE_REQUIRED'
      );
    }

    const result = await transcribeAudioFile({
      filePath: targetFilePath,
      language,
    });

    res.status(200).json({
      success: true,
      data: {
        audioId,
        audioFileName: audioId,
        transcript: result.transcript,
        detectedLanguage: result.detectedLanguage,
        duration: result.duration,
        model: result.model,
      },
    });
  } catch (err) {
    next(err);
  }
}

export async function handleGetAudio(req, res, next) {
  try {
    const resolved = resolveStoredAudioPath(req.params.fileName);
    if (!resolved) {
      throw new AppError('Invalid audio filename.', 400, 'INVALID_AUDIO_FILENAME');
    }

    if (!fs.existsSync(resolved.fullPath)) {
      throw new AppError('Audio recording not found.', 404, 'AUDIO_NOT_FOUND');
    }

    res.sendFile(resolved.fullPath, (err) => {
      if (err) next(err);
    });
  } catch (err) {
    next(err);
  }
}
