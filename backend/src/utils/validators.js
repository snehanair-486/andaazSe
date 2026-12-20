import { AppError } from '../middleware/errorHandler.js';

export const LANGUAGE_TO_ISO = {
  english: 'en',
  en: 'en',
  hindi: 'hi',
  hi: 'hi',
  tamil: 'ta',
  ta: 'ta',
};

export const ISO_TO_LANGUAGE_LABEL = {
  en: 'English',
  english: 'English',
  hi: 'Hindi',
  hindi: 'Hindi',
  ta: 'Tamil',
  tamil: 'Tamil',
};

export function normalizeLanguageCode(language) {
  if (!language || typeof language !== 'string') return undefined;
  const key = language.trim().toLowerCase();
  if (key === 'auto' || key === 'detect') return undefined;
  return LANGUAGE_TO_ISO[key] || undefined;
}

export function normalizeLanguageLabel(language) {
  if (!language || typeof language !== 'string') return 'English';
  const key = language.trim().toLowerCase();
  return ISO_TO_LANGUAGE_LABEL[key] || language.trim();
}

function asTrimmedString(val, fallback = '') {
  if (val === null || val === undefined) return fallback;
  return String(val).trim();
}

function asNullableString(val) {
  if (val === null || val === undefined) return null;
  const str = String(val).trim();
  return str.length > 0 && str.toLowerCase() !== 'null' ? str : null;
}

function asStringArray(val) {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === 'string' ? item.trim() : asTrimmedString(item)))
    .filter((item) => item.length > 0);
}

export function normalizeIngredients(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === 'string') {
        return { name: item.trim(), quantity: '', notes: '' };
      }
      if (!item || typeof item !== 'object') return null;
      return {
        name: asTrimmedString(item.name || item.item),
        quantity: asTrimmedString(item.quantity),
        notes: asTrimmedString(item.notes || item.originalCue),
      };
    })
    .filter((item) => item && (item.name.length > 0 || item.quantity.length > 0));
}

export function normalizeInstructions(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((stepObj, idx) => {
      if (typeof stepObj === 'string') {
        return { step: idx + 1, description: stepObj.trim() };
      }
      if (!stepObj || typeof stepObj !== 'object') return null;
      const description = asTrimmedString(stepObj.description || stepObj.instruction);
      if (!description) return null;
      return {
        step: idx + 1,
        description,
      };
    })
    .filter(Boolean);
}

export function validateGeneratedRecipePayload(parsed, fallbackMeta = {}) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new AppError(
      'AI response was not a valid JSON object.',
      502,
      'INVALID_AI_RESPONSE'
    );
  }

  const ingredients = normalizeIngredients(parsed.ingredients);
  const instructions = normalizeInstructions(parsed.instructions);

  if (instructions.length === 0 && ingredients.length === 0) {
    throw new AppError(
      'AI could not extract ingredients or instructions from the transcript.',
      502,
      'EMPTY_AI_EXTRACTION'
    );
  }

  return {
    recipeName:
      asTrimmedString(parsed.recipeName) ||
      asTrimmedString(fallbackMeta.recipeName) ||
      'Untitled Family Recipe',
    contributorName:
      asTrimmedString(parsed.contributorName) ||
      asTrimmedString(fallbackMeta.contributorName) ||
      'Family Storyteller',
    originalTranscript:
      asTrimmedString(fallbackMeta.originalTranscript) ||
      asTrimmedString(parsed.originalTranscript),
    transcriptLanguage: normalizeLanguageLabel(
      parsed.transcriptLanguage || fallbackMeta.transcriptLanguage || 'English'
    ),
    ingredients,
    instructions,
    preparationTime: asNullableString(parsed.preparationTime),
    cookingTime: asNullableString(parsed.cookingTime),
    servings:
      parsed.servings === null || parsed.servings === undefined || parsed.servings === ''
        ? null
        : typeof parsed.servings === 'number'
        ? parsed.servings
        : asNullableString(parsed.servings),
    familyTips: asStringArray(parsed.familyTips),
    uncertainDetails: asStringArray(parsed.uncertainDetails),
    clarificationQuestions: asStringArray(parsed.clarificationQuestions),
  };
}

export function validateRecipeWriteInput(body, { isUpdate = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError('Invalid recipe payload.', 400, 'INVALID_RECIPE_PAYLOAD');
  }

  const recipeName = asTrimmedString(body.recipeName);
  if (!isUpdate && !recipeName) {
    throw new AppError('Recipe name is required.', 400, 'RECIPE_NAME_REQUIRED');
  }
  if (isUpdate && body.recipeName !== undefined && !recipeName) {
    throw new AppError('Recipe name cannot be empty.', 400, 'RECIPE_NAME_REQUIRED');
  }

  const normalized = {};

  if (body.recipeName !== undefined) normalized.recipeName = recipeName;
  if (body.subtitle !== undefined) normalized.subtitle = asNullableString(body.subtitle);
  if (body.category !== undefined) normalized.category = asNullableString(body.category);
  if (body.image !== undefined) normalized.image = asNullableString(body.image);
  if (body.contributorName !== undefined) {
    normalized.contributorName = asTrimmedString(body.contributorName, 'Family Storyteller');
  }
  if (body.relation !== undefined) normalized.relation = asNullableString(body.relation);
  if (body.region !== undefined) normalized.region = asNullableString(body.region);
  if (body.storyNote !== undefined) normalized.storyNote = asNullableString(body.storyNote);
  if (body.originalTranscript !== undefined) {
    normalized.originalTranscript = asTrimmedString(body.originalTranscript);
  }
  if (body.transcriptLanguage !== undefined) {
    normalized.transcriptLanguage = normalizeLanguageLabel(body.transcriptLanguage);
  }
  if (body.ingredients !== undefined) {
    if (!Array.isArray(body.ingredients)) {
      throw new AppError('Ingredients must be an array.', 400, 'INVALID_INGREDIENTS');
    }
    normalized.ingredients = normalizeIngredients(body.ingredients);
  }
  if (body.instructions !== undefined) {
    if (!Array.isArray(body.instructions)) {
      throw new AppError('Instructions must be an array.', 400, 'INVALID_INSTRUCTIONS');
    }
    normalized.instructions = normalizeInstructions(body.instructions);
  }
  if (body.preparationTime !== undefined) {
    normalized.preparationTime = asNullableString(body.preparationTime);
  }
  if (body.cookingTime !== undefined) {
    normalized.cookingTime = asNullableString(body.cookingTime);
  }
  if (body.servings !== undefined) {
    normalized.servings =
      body.servings === null || body.servings === ''
        ? null
        : asNullableString(body.servings);
  }
  if (body.familyTips !== undefined) {
    normalized.familyTips = asStringArray(body.familyTips);
  }
  if (body.uncertainDetails !== undefined) {
    normalized.uncertainDetails = asStringArray(body.uncertainDetails);
  }
  if (body.clarificationQuestions !== undefined) {
    normalized.clarificationQuestions = asStringArray(body.clarificationQuestions);
  }
  if (body.audioFileName !== undefined) {
    normalized.audioFileName = asNullableString(body.audioFileName);
  }

  return normalized;
}
