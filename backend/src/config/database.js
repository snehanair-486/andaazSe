import fs from 'fs';
import Database from 'better-sqlite3';
import { DATA_DIR, env } from './env.js';
import { INITIAL_SEED_RECIPES } from '../data/seedRecipes.js';

let dbInstance = null;

const OPTIONAL_METADATA_COLUMNS = [
  { name: 'subtitle', def: 'TEXT' },
  { name: 'category', def: 'TEXT' },
  { name: 'relation', def: 'TEXT' },
  { name: 'region', def: 'TEXT' },
  { name: 'storyNote', def: 'TEXT' },
  { name: 'image', def: 'TEXT' },
];

export function getDatabase() {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  dbInstance = new Database(env.databasePath);
  dbInstance.pragma('journal_mode = WAL');
  dbInstance.pragma('foreign_keys = ON');

  initializeSchema(dbInstance);
  return dbInstance;
}

function ensureOptionalColumns(db) {
  const existingCols = new Set(
    db
      .prepare('PRAGMA table_info(recipes)')
      .all()
      .map((col) => col.name)
  );

  for (const col of OPTIONAL_METADATA_COLUMNS) {
    if (!existingCols.has(col.name)) {
      db.exec(`ALTER TABLE recipes ADD COLUMN ${col.name} ${col.def}`);
    }
  }
}

function seedInitialRecipesIfNeeded(db) {
  const seedKey = 'initial_seed_v1';
  const alreadySeeded = db
    .prepare('SELECT value FROM app_meta WHERE key = ?')
    .get(seedKey);

  if (alreadySeeded) {
    return;
  }

  const recipeCount = db.prepare('SELECT COUNT(*) AS count FROM recipes').get().count;

  const insertRecipe = db.prepare(`
    INSERT OR IGNORE INTO recipes (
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
  `);

  const markSeeded = db.prepare(
    'INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)'
  );

  const runSeedTx = db.transaction(() => {
    // Only seed when the database has never been seeded AND currently holds zero rows,
    // so existing user data is never overwritten or reset.
    if (recipeCount === 0) {
      for (const r of INITIAL_SEED_RECIPES) {
        insertRecipe.run({
          recipeId: r.recipeId,
          recipeName: r.recipeName,
          subtitle: r.subtitle ?? null,
          category: r.category ?? null,
          image: r.image ?? null,
          contributorName: r.contributorName || 'Family Storyteller',
          relation: r.relation ?? null,
          region: r.region ?? null,
          storyNote: r.storyNote ?? null,
          originalTranscript: r.originalTranscript || '',
          transcriptLanguage: r.transcriptLanguage || 'English',
          ingredients: JSON.stringify(r.ingredients || []),
          instructions: JSON.stringify(r.instructions || []),
          preparationTime: r.preparationTime ?? null,
          cookingTime: r.cookingTime ?? null,
          servings: r.servings ?? null,
          familyTips: JSON.stringify(r.familyTips || []),
          uncertainDetails: JSON.stringify(r.uncertainDetails || []),
          clarificationQuestions: JSON.stringify(r.clarificationQuestions || []),
          audioFileName: r.audioFileName ?? null,
          createdAt: r.createdAt,
          updatedAt: r.updatedAt,
        });
      }
    }
    markSeeded.run(seedKey, '1');
  });

  runSeedTx();
}

function initializeSchema(db) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS recipes (
      recipeId TEXT PRIMARY KEY,
      recipeName TEXT NOT NULL,
      contributorName TEXT NOT NULL DEFAULT 'Family Storyteller',
      originalTranscript TEXT NOT NULL DEFAULT '',
      transcriptLanguage TEXT NOT NULL DEFAULT 'English',
      ingredients TEXT NOT NULL DEFAULT '[]',
      instructions TEXT NOT NULL DEFAULT '[]',
      preparationTime TEXT,
      cookingTime TEXT,
      servings TEXT,
      familyTips TEXT NOT NULL DEFAULT '[]',
      uncertainDetails TEXT NOT NULL DEFAULT '[]',
      clarificationQuestions TEXT NOT NULL DEFAULT '[]',
      audioFileName TEXT,
      createdAt TEXT NOT NULL,
      updatedAt TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_recipes_created_at ON recipes (createdAt DESC);
  `);

  ensureOptionalColumns(db);
  seedInitialRecipesIfNeeded(db);
}

export function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
