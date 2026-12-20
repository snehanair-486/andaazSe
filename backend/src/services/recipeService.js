import crypto from 'crypto';
import { getDatabase } from '../config/database.js';

function safeJsonParse(raw, fallback) {
  if (typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function mapRowToRecipe(row) {
  if (!row) return null;
  return {
    recipeId: row.recipeId,
    recipeName: row.recipeName,
    subtitle: row.subtitle ?? null,
    category: row.category ?? null,
    image: row.image ?? null,
    contributorName: row.contributorName,
    relation: row.relation ?? null,
    region: row.region ?? null,
    storyNote: row.storyNote ?? null,
    originalTranscript: row.originalTranscript,
    transcriptLanguage: row.transcriptLanguage,
    ingredients: safeJsonParse(row.ingredients, []),
    instructions: safeJsonParse(row.instructions, []),
    preparationTime: row.preparationTime ?? null,
    cookingTime: row.cookingTime ?? null,
    servings: row.servings ?? null,
    familyTips: safeJsonParse(row.familyTips, []),
    uncertainDetails: safeJsonParse(row.uncertainDetails, []),
    clarificationQuestions: safeJsonParse(row.clarificationQuestions, []),
    audioFileName: row.audioFileName ?? null,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

export function listAllRecipes() {
  const db = getDatabase();
  const rows = db
    .prepare('SELECT * FROM recipes ORDER BY createdAt DESC, rowid DESC')
    .all();
  return rows.map(mapRowToRecipe);
}

export function getRecipeById(recipeId) {
  const db = getDatabase();
  const row = db
    .prepare('SELECT * FROM recipes WHERE recipeId = ?')
    .get(recipeId);
  return mapRowToRecipe(row);
}

export function createRecipe(data) {
  const db = getDatabase();
  const now = new Date().toISOString();
  const recipeId = `rec-${crypto.randomUUID()}`;

  const record = {
    recipeId,
    recipeName: data.recipeName,
    subtitle: data.subtitle ?? null,
    category: data.category ?? null,
    image: data.image ?? null,
    contributorName: data.contributorName || 'Family Storyteller',
    relation: data.relation ?? null,
    region: data.region ?? null,
    storyNote: data.storyNote ?? null,
    originalTranscript: data.originalTranscript || '',
    transcriptLanguage: data.transcriptLanguage || 'English',
    ingredients: JSON.stringify(data.ingredients || []),
    instructions: JSON.stringify(data.instructions || []),
    preparationTime: data.preparationTime ?? null,
    cookingTime: data.cookingTime ?? null,
    servings: data.servings ?? null,
    familyTips: JSON.stringify(data.familyTips || []),
    uncertainDetails: JSON.stringify(data.uncertainDetails || []),
    clarificationQuestions: JSON.stringify(data.clarificationQuestions || []),
    audioFileName: data.audioFileName ?? null,
    createdAt: now,
    updatedAt: now,
  };

  db.prepare(`
    INSERT INTO recipes (
      recipeId,
      recipeName,
      subtitle,
      category,
      image,
      contributorName,
      relation,
      region,
      storyNote,
      originalTranscript,
      transcriptLanguage,
      ingredients,
      instructions,
      preparationTime,
      cookingTime,
      servings,
      familyTips,
      uncertainDetails,
      clarificationQuestions,
      audioFileName,
      createdAt,
      updatedAt
    ) VALUES (
      @recipeId,
      @recipeName,
      @subtitle,
      @category,
      @image,
      @contributorName,
      @relation,
      @region,
      @storyNote,
      @originalTranscript,
      @transcriptLanguage,
      @ingredients,
      @instructions,
      @preparationTime,
      @cookingTime,
      @servings,
      @familyTips,
      @uncertainDetails,
      @clarificationQuestions,
      @audioFileName,
      @createdAt,
      @updatedAt
    )
  `).run(record);

  return getRecipeById(recipeId);
}

export function updateRecipeById(recipeId, updates) {
  const db = getDatabase();
  const existing = getRecipeById(recipeId);
  if (!existing) return null;

  const merged = {
    recipeId,
    recipeName: updates.recipeName !== undefined ? updates.recipeName : existing.recipeName,
    subtitle: updates.subtitle !== undefined ? updates.subtitle : existing.subtitle,
    category: updates.category !== undefined ? updates.category : existing.category,
    image: updates.image !== undefined ? updates.image : existing.image,
    contributorName:
      updates.contributorName !== undefined ? updates.contributorName : existing.contributorName,
    relation: updates.relation !== undefined ? updates.relation : existing.relation,
    region: updates.region !== undefined ? updates.region : existing.region,
    storyNote: updates.storyNote !== undefined ? updates.storyNote : existing.storyNote,
    originalTranscript:
      updates.originalTranscript !== undefined
        ? updates.originalTranscript
        : existing.originalTranscript,
    transcriptLanguage:
      updates.transcriptLanguage !== undefined
        ? updates.transcriptLanguage
        : existing.transcriptLanguage,
    ingredients: JSON.stringify(
      updates.ingredients !== undefined ? updates.ingredients : existing.ingredients
    ),
    instructions: JSON.stringify(
      updates.instructions !== undefined ? updates.instructions : existing.instructions
    ),
    preparationTime:
      updates.preparationTime !== undefined ? updates.preparationTime : existing.preparationTime,
    cookingTime: updates.cookingTime !== undefined ? updates.cookingTime : existing.cookingTime,
    servings: updates.servings !== undefined ? updates.servings : existing.servings,
    familyTips: JSON.stringify(
      updates.familyTips !== undefined ? updates.familyTips : existing.familyTips
    ),
    uncertainDetails: JSON.stringify(
      updates.uncertainDetails !== undefined
        ? updates.uncertainDetails
        : existing.uncertainDetails
    ),
    clarificationQuestions: JSON.stringify(
      updates.clarificationQuestions !== undefined
        ? updates.clarificationQuestions
        : existing.clarificationQuestions
    ),
    audioFileName:
      updates.audioFileName !== undefined ? updates.audioFileName : existing.audioFileName,
    updatedAt: new Date().toISOString(),
  };

  db.prepare(`
    UPDATE recipes SET
      recipeName = @recipeName,
      subtitle = @subtitle,
      category = @category,
      image = @image,
      contributorName = @contributorName,
      relation = @relation,
      region = @region,
      storyNote = @storyNote,
      originalTranscript = @originalTranscript,
      transcriptLanguage = @transcriptLanguage,
      ingredients = @ingredients,
      instructions = @instructions,
      preparationTime = @preparationTime,
      cookingTime = @cookingTime,
      servings = @servings,
      familyTips = @familyTips,
      uncertainDetails = @uncertainDetails,
      clarificationQuestions = @clarificationQuestions,
      audioFileName = @audioFileName,
      updatedAt = @updatedAt
    WHERE recipeId = @recipeId
  `).run(merged);

  return getRecipeById(recipeId);
}

export function deleteRecipeById(recipeId) {
  const db = getDatabase();
  const existing = getRecipeById(recipeId);
  if (!existing) return null;

  db.prepare('DELETE FROM recipes WHERE recipeId = ?').run(recipeId);
  return existing;
}
