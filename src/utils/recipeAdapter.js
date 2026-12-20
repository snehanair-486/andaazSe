import { API_BASE_URL, getAudioStreamUrl } from '../services/api';

/**
 * Resolves a stored recipe image URL into a browser-ready URL.
 * - Backend-cached cover images (`/api/images/...`) are prefixed with API_BASE_URL.
 * - Frontend public images (`/images/...`) and external `https://...` URLs stay as-is.
 * - Missing/null values stay `null` so components render a clean default placeholder
 *   instead of an unrelated or random food photograph.
 */
export function resolveDisplayImageUrl(rawImage) {
  if (!rawImage || typeof rawImage !== 'string') return null;
  const trimmed = rawImage.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/api/')) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return trimmed;
}

export function formatRecipeSubtitle(recipe) {
  const ingCount = Array.isArray(recipe.ingredients) ? recipe.ingredients.length : 0;
  const stepCount = Array.isArray(recipe.instructions) ? recipe.instructions.length : 0;
  const parts = [];
  if (ingCount > 0) parts.push(`${ingCount} ingredient${ingCount === 1 ? '' : 's'}`);
  if (stepCount > 0) parts.push(`${stepCount} step${stepCount === 1 ? '' : 's'}`);
  return parts.length > 0
    ? `Preserved family recipe · ${parts.join(' · ')}`
    : `Shared by ${recipe.contributorName || 'Family Storyteller'}`;
}

/**
 * Normalizes a backend SQLite recipe into a clean UI-friendly shape while
 * preserving every canonical Phase 2 backend field untouched.
 */
export function normalizeBackendRecipe(raw) {
  if (!raw) return null;

  const ingredients = Array.isArray(raw.ingredients)
    ? raw.ingredients.map((item) => ({
        name: item?.name || item?.item || '',
        quantity: item?.quantity || '',
        notes: item?.notes || item?.originalCue || '',
      }))
    : [];

  const instructions = Array.isArray(raw.instructions)
    ? raw.instructions.map((stepObj, idx) => ({
        step: stepObj?.step || idx + 1,
        description: stepObj?.description || stepObj?.instruction || '',
      }))
    : [];

  const recipeName = raw.recipeName || 'Untitled Family Recipe';
  const contributorName = raw.contributorName || 'Family Storyteller';
  const transcriptLanguage = raw.transcriptLanguage || 'English';

  return {
    // Canonical backend fields
    recipeId: raw.recipeId || raw.id,
    recipeName,
    subtitle: raw.subtitle || formatRecipeSubtitle({ ingredients, instructions, contributorName }),
    category: raw.category || null,
    contributorName,
    relation: raw.relation || null,
    region: raw.region || null,
    storyNote: raw.storyNote || null,
    originalTranscript: raw.originalTranscript || '',
    transcriptLanguage,
    ingredients,
    instructions,
    preparationTime: raw.preparationTime ?? null,
    cookingTime: raw.cookingTime ?? null,
    servings: raw.servings ?? null,
    familyTips: Array.isArray(raw.familyTips) ? raw.familyTips : [],
    uncertainDetails: Array.isArray(raw.uncertainDetails) ? raw.uncertainDetails : [],
    clarificationQuestions: Array.isArray(raw.clarificationQuestions)
      ? raw.clarificationQuestions
      : [],
    audioFileName: raw.audioFileName ?? null,
    audioUrl: raw.audioFileName ? getAudioStreamUrl(raw.audioFileName) : null,
    createdAt: raw.createdAt || null,
    updatedAt: raw.updatedAt || null,

    // UI convenience aliases used by shared card/cooking mode components
    id: raw.recipeId || raw.id,
    title: recipeName,
    sharedBy: contributorName,
    language: transcriptLanguage,
    prepTime: raw.preparationTime || 'Not specified',
    cookTime: raw.cookingTime || 'Not specified',
    rawImage: raw.image || null,
    image: resolveDisplayImageUrl(raw.image),
    fallbackGradient: 'from-[#C66B45] to-[#78866B]',
    steps: instructions.map((s) => ({
      title: `Step ${s.step}`,
      instruction: s.description,
      tip: '',
      duration: '',
    })),
  };
}

/**
 * Extracts only the canonical Phase 2 backend write payload for POST/PUT /api/recipes.
 */
export function toBackendRecipePayload(formData) {
  const rawImageVal =
    formData.rawImage !== undefined ? formData.rawImage : formData.image;
  const normalizedImage =
    rawImageVal === undefined
      ? undefined
      : rawImageVal && String(rawImageVal).trim()
      ? String(rawImageVal).trim().startsWith(API_BASE_URL + '/api/')
        ? String(rawImageVal).trim().slice(API_BASE_URL.length)
        : String(rawImageVal).trim()
      : null;

  return {
    recipeName: (formData.recipeName || formData.title || '').trim(),
    subtitle: formData.subtitle ? String(formData.subtitle).trim() : undefined,
    category: formData.category ? String(formData.category).trim() : undefined,
    image: normalizedImage,
    contributorName: (formData.contributorName || formData.sharedBy || 'Family Storyteller').trim(),
    relation: formData.relation ? String(formData.relation).trim() : undefined,
    region: formData.region ? String(formData.region).trim() : undefined,
    storyNote: formData.storyNote ? String(formData.storyNote).trim() : undefined,
    originalTranscript: (formData.originalTranscript || '').trim(),
    transcriptLanguage: (formData.transcriptLanguage || formData.language || 'English').trim(),
    ingredients: (formData.ingredients || [])
      .map((i) => ({
        name: (i.name || i.item || '').trim(),
        quantity: (i.quantity || '').trim(),
        notes: (i.notes || i.originalCue || '').trim(),
      }))
      .filter((i) => i.name.length > 0 || i.quantity.length > 0),
    instructions: (formData.instructions || formData.steps || [])
      .map((s, idx) => ({
        step: idx + 1,
        description: (s.description || s.instruction || '').trim(),
      }))
      .filter((s) => s.description.length > 0),
    preparationTime:
      formData.preparationTime && String(formData.preparationTime).trim()
        ? String(formData.preparationTime).trim()
        : null,
    cookingTime:
      formData.cookingTime && String(formData.cookingTime).trim()
        ? String(formData.cookingTime).trim()
        : null,
    servings:
      formData.servings !== null &&
      formData.servings !== undefined &&
      String(formData.servings).trim() !== ''
        ? String(formData.servings).trim()
        : null,
    familyTips: (formData.familyTips || []).map((t) => String(t).trim()).filter(Boolean),
    uncertainDetails: (formData.uncertainDetails || [])
      .map((t) => String(t).trim())
      .filter(Boolean),
    clarificationQuestions: (formData.clarificationQuestions || [])
      .map((t) => String(t).trim())
      .filter(Boolean),
    audioFileName: formData.audioFileName || null,
  };
}
