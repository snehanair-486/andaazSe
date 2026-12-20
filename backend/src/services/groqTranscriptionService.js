import fs from 'fs';
import { getGroqClient, requireGroqTranscriptionModel } from '../config/groq.js';
import { AppError } from '../middleware/errorHandler.js';
import { normalizeLanguageCode, normalizeLanguageLabel } from '../utils/validators.js';

export async function transcribeAudioFile({ filePath, language }) {
  if (!filePath || !fs.existsSync(filePath)) {
    throw new AppError('Audio file could not be found on the server.', 404, 'AUDIO_NOT_FOUND');
  }

  const stat = fs.statSync(filePath);
  if (stat.size === 0) {
    throw new AppError(
      'The uploaded audio file is empty. Please record or upload a valid audio clip.',
      400,
      'EMPTY_AUDIO_FILE'
    );
  }

  const groq = getGroqClient();
  const model = requireGroqTranscriptionModel();
  const isoLang = normalizeLanguageCode(language);

  const requestPayload = {
    file: fs.createReadStream(filePath),
    model,
    response_format: 'verbose_json',
    temperature: 0,
  };

  if (isoLang) {
    requestPayload.language = isoLang;
  }

  const transcription = await groq.audio.transcriptions.create(requestPayload);
  const transcriptText = typeof transcription?.text === 'string' ? transcription.text.trim() : '';

  if (!transcriptText) {
    throw new AppError(
      'No recognizable speech was detected in the recording. Please try speaking closer to the microphone or uploading a clearer audio file.',
      422,
      'EMPTY_TRANSCRIPT'
    );
  }

  return {
    transcript: transcriptText,
    detectedLanguage: normalizeLanguageLabel(transcription?.language || language || 'English'),
    duration: typeof transcription?.duration === 'number' ? transcription.duration : null,
    model,
  };
}
