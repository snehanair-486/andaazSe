import multer from 'multer';

export class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
  }
}

export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route not found: ${req.method} ${req.originalUrl}`,
    },
  });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, _next) {
  // Handle Multer upload errors cleanly
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        error: {
          code: 'FILE_TOO_LARGE',
          message: 'Audio file exceeds the 25 MB upload limit. Please choose a smaller recording.',
        },
      });
    }
    return res.status(400).json({
      success: false,
      error: {
        code: 'UPLOAD_ERROR',
        message: err.message || 'Unable to process the uploaded audio file.',
      },
    });
  }

  // Handle malformed JSON request bodies
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: {
        code: 'INVALID_JSON',
        message: 'Request body contains invalid JSON.',
      },
    });
  }

  // Handle known operational application errors
  if (err instanceof AppError || err?.isOperational) {
    return res.status(err.statusCode || 500).json({
      success: false,
      error: {
        code: err.code || 'APP_ERROR',
        message: err.message,
        ...(err.details ? { details: err.details } : {}),
      },
    });
  }

  // Map common Groq SDK API errors safely without exposing keys or internals
  const groqStatus = err?.status || err?.statusCode;
  if (groqStatus === 401) {
    return res.status(502).json({
      success: false,
      error: {
        code: 'GROQ_AUTH_FAILED',
        message:
          'Groq rejected the configured API key. Double-check GROQ_API_KEY in backend/.env and restart the backend.',
      },
    });
  }
  if (groqStatus === 429) {
    return res.status(429).json({
      success: false,
      error: {
        code: 'GROQ_RATE_LIMIT',
        message: 'Groq rate limit reached. Please wait a few seconds and try again.',
      },
    });
  }
  if (groqStatus === 404 && String(err?.message || '').toLowerCase().includes('model')) {
    return res.status(502).json({
      success: false,
      error: {
        code: 'GROQ_MODEL_NOT_FOUND',
        message:
          'The configured Groq model could not be found. Check GROQ_MODEL (chat extraction) and GROQ_TRANSCRIPTION_MODEL (audio transcription) in backend/.env, then restart the backend.',
      },
    });
  }

  // Log unexpected server error safely (never printing secrets)
  console.error('[Server Error]', {
    method: req.method,
    url: req.originalUrl,
    name: err?.name,
    message: err?.message,
  });

  return res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected server error occurred. Please try again.',
    },
  });
}
