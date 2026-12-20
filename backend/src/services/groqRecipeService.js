import { getGroqClient, requireGroqChatModel } from '../config/groq.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  RECIPE_EXTRACTION_SYSTEM_PROMPT,
  buildRecipeExtractionUserPrompt,
} from '../utils/recipePrompt.js';
import { validateGeneratedRecipePayload } from '../utils/validators.js';

function extractJsonObject(rawContent) {
  if (typeof rawContent !== 'string' || !rawContent.trim()) {
    throw new SyntaxError('Empty model output.');
  }

  const trimmed = rawContent.trim();

  try {
    return JSON.parse(trimmed);
  } catch {
    // Attempt stripping accidental markdown fences if present
    const unfenced = trimmed
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();
    return JSON.parse(unfenced);
  }
}

export async function generateStructuredRecipe({
  transcript,
  contributorName,
  recipeName,
  language,
}) {
  const cleanTranscript = typeof transcript === 'string' ? transcript.trim() : '';
  if (!cleanTranscript) {
    throw new AppError(
      'A non-empty transcript is required to generate a structured recipe.',
      400,
      'TRANSCRIPT_REQUIRED'
    );
  }

  const groq = getGroqClient();
  const model = requireGroqChatModel();

  const fallbackMeta = {
    recipeName,
    contributorName: contributorName || 'Family Storyteller',
    originalTranscript: cleanTranscript,
    transcriptLanguage: language || 'English',
  };

  const baseMessages = [
    { role: 'system', content: RECIPE_EXTRACTION_SYSTEM_PROMPT },
    {
      role: 'user',
      content: buildRecipeExtractionUserPrompt({
        transcript: cleanTranscript,
        contributorName,
        recipeName,
        language,
      }),
    },
  ];

  let lastError = null;

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    const messages =
      attempt === 1
        ? baseMessages
        : [
            ...baseMessages,
            {
              role: 'user',
              content:
                'Your previous response could not be parsed as valid recipe JSON. Return ONLY a strictly valid JSON object following the exact required schema, with no extra text.',
            },
          ];

    const completion = await groq.chat.completions.create({
      model,
      temperature: attempt === 1 ? 0.2 : 0,
      response_format: { type: 'json_object' },
      messages,
    });

    const content = completion?.choices?.[0]?.message?.content;

    try {
      const parsed = extractJsonObject(content);
      return validateGeneratedRecipePayload(parsed, fallbackMeta);
    } catch (err) {
      lastError = err;
    }
  }

  throw new AppError(
    'Groq returned a malformed recipe structure after retrying. Please try generating again.',
    502,
    'MALFORMED_AI_JSON',
    process.env.NODE_ENV === 'development' ? { reason: lastError?.message } : undefined
  );
}
