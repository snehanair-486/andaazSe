import { AppError } from '../middleware/errorHandler.js';
import { removeUploadedFileQuietly, resolveStoredAudioPath } from '../middleware/upload.js';
import { generateStructuredRecipe } from '../services/groqRecipeService.js';
import { resolveRecipeCoverImage } from '../services/recipeImageService.js';
import {
  createRecipe,
  deleteRecipeById,
  getRecipeById,
  listAllRecipes,
  updateRecipeById,
} from '../services/recipeService.js';
import { validateRecipeWriteInput } from '../utils/validators.js';

export async function handleGenerateRecipe(req, res, next) {
  try {
    const { transcript, contributorName, recipeName, language, audioFileName } = req.body || {};

    if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
      throw new AppError(
        'Please provide a non-empty transcript before generating the recipe.',
        400,
        'TRANSCRIPT_REQUIRED'
      );
    }

    const structured = await generateStructuredRecipe({
      transcript: transcript.trim(),
      contributorName: typeof contributorName === 'string' ? contributorName.trim() : '',
      recipeName: typeof recipeName === 'string' ? recipeName.trim() : '',
      language: typeof language === 'string' ? language.trim() : 'English',
    });

    // Attach validated audioFileName if provided (do NOT save recipe to DB yet)
    if (audioFileName) {
      const resolved = resolveStoredAudioPath(audioFileName);
      structured.audioFileName = resolved ? resolved.fileName : null;
    } else {
      structured.audioFileName = null;
    }

    // Resolve a dish-appropriate cover image based on title, ingredients & transcript.
    // Returns null if no genuinely relevant image is found (never a random/generic photo).
    structured.image = await resolveRecipeCoverImage({
      recipeName: structured.recipeName,
      subtitle: structured.subtitle || '',
      ingredients: structured.ingredients || [],
      transcript: structured.originalTranscript || '',
    });

    res.status(200).json({
      success: true,
      data: structured,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleCreateRecipe(req, res, next) {
  try {
    const validated = validateRecipeWriteInput(req.body, { isUpdate: false });
    if (validated.audioFileName) {
      const resolved = resolveStoredAudioPath(validated.audioFileName);
      validated.audioFileName = resolved ? resolved.fileName : null;
    }
    // Only auto-resolve an image if the caller didn't explicitly supply one (including null)
    if (validated.image === undefined) {
      validated.image = await resolveRecipeCoverImage({
        recipeName: validated.recipeName,
        subtitle: validated.subtitle || '',
        ingredients: validated.ingredients || [],
        transcript: validated.originalTranscript || '',
      });
    }
    const created = createRecipe(validated);

    res.status(201).json({
      success: true,
      data: created,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleGetRecipes(_req, res, next) {
  try {
    const recipes = listAllRecipes();
    res.status(200).json({
      success: true,
      data: recipes,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleGetRecipeById(req, res, next) {
  try {
    const recipe = getRecipeById(req.params.id);
    if (!recipe) {
      throw new AppError('Recipe not found.', 404, 'RECIPE_NOT_FOUND');
    }
    res.status(200).json({
      success: true,
      data: recipe,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleUpdateRecipe(req, res, next) {
  try {
    const validated = validateRecipeWriteInput(req.body, { isUpdate: true });
    if (validated.audioFileName) {
      const resolved = resolveStoredAudioPath(validated.audioFileName);
      validated.audioFileName = resolved ? resolved.fileName : null;
    }
    const updated = updateRecipeById(req.params.id, validated);
    if (!updated) {
      throw new AppError('Recipe not found.', 404, 'RECIPE_NOT_FOUND');
    }
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleRefreshRecipeImage(req, res, next) {
  try {
    const existing = getRecipeById(req.params.id);
    if (!existing) {
      throw new AppError('Recipe not found.', 404, 'RECIPE_NOT_FOUND');
    }

    const matchedImage = await resolveRecipeCoverImage({
      recipeName: existing.recipeName,
      subtitle: existing.subtitle || '',
      ingredients: existing.ingredients || [],
      transcript: existing.originalTranscript || '',
    });

    const updated = updateRecipeById(existing.recipeId, { image: matchedImage });
    res.status(200).json({
      success: true,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}

export async function handleDeleteRecipe(req, res, next) {
  try {
    const deleted = deleteRecipeById(req.params.id);
    if (!deleted) {
      throw new AppError('Recipe not found.', 404, 'RECIPE_NOT_FOUND');
    }

    if (deleted.audioFileName) {
      const resolved = resolveStoredAudioPath(deleted.audioFileName);
      if (resolved) {
        removeUploadedFileQuietly(resolved.fullPath);
      }
    }

    res.status(200).json({
      success: true,
      data: {
        recipeId: deleted.recipeId,
        deleted: true,
      },
    });
  } catch (err) {
    next(err);
  }
}
