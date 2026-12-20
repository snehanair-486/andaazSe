import fs from 'fs';
import { Router } from 'express';
import { AppError } from '../middleware/errorHandler.js';
import { resolveStoredImagePath } from '../services/recipeImageService.js';

const router = Router();

router.get('/:fileName', (req, res, next) => {
  try {
    const resolved = resolveStoredImagePath(req.params.fileName);
    if (!resolved) {
      throw new AppError('Invalid image filename.', 400, 'INVALID_IMAGE_FILENAME');
    }

    if (!fs.existsSync(resolved.fullPath)) {
      throw new AppError('Recipe cover image not found.', 404, 'IMAGE_NOT_FOUND');
    }

    res.set('Cache-Control', 'public, max-age=31536000, immutable');
    res.sendFile(resolved.fullPath, (err) => {
      if (err) next(err);
    });
  } catch (err) {
    next(err);
  }
});

export default router;
