import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { IMAGES_DIR } from '../config/env.js';
import { getGroqClient, requireGroqChatModel } from '../config/groq.js';

const USER_AGENT = 'AndaazSeRecipeApp/1.0 (https://andaazse.local; dev@andaazse.local)';

// Only exact, verified dish photographs stored locally in frontend /public/images/
// NOTE: Generic photos like spices-story.jpg are intentionally EXCLUDED so unrelated
// dishes never receive a random spice/ingredient collage.
const LOCAL_VERIFIED_DISHES = [
  {
    image: '/images/gajar-3.jpg',
    titleHints: ['gajar ka halwa', 'gajar halwa', 'carrot halwa', 'gajrela'],
    requiredAny: ['gajar', 'carrot'],
  },
  {
    image: '/images/paratha-2.jpg',
    titleHints: ['aloo paratha', 'alu paratha', 'aloo ka paratha'],
    requiredAny: ['paratha'],
  },
  {
    image: '/images/paneer-butter-masala.jpg',
    titleHints: ['paneer butter masala', 'paneer makhani', 'butter paneer', 'makhani paneer'],
    requiredAny: ['paneer'],
  },
  {
    image: '/images/sambar.jpg',
    titleHints: ['south indian sambar', 'sambar', 'idli sambar', 'madurai sambar'],
    requiredAny: ['sambar'],
  },
  {
    image: '/images/kheer.jpg',
    titleHints: ['kheer', "grandma's special kheer", 'rice kheer', 'chawal ki kheer'],
    requiredAny: ['kheer', 'payasam'],
  },
  {
    image: '/images/dal-tadka.jpg',
    titleHints: ['dal tadka', 'ghar ki dal tadka', 'tadka dal', 'yellow dal tadka'],
    requiredAny: ['dal'],
  },
];

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'with', 'in', 'on', 'for', 'to', 'by', 'from',
  'my', 'our', 'your', 'grandmas', "grandma's", 'dadis', "dadi's", 'nanis', "nani's",
  'paatis', "paati's", 'moms', "mom's", 'homemade', 'special', 'classic', 'easy',
  'simple', 'quick', 'best', 'authentic', 'traditional', 'family', 'recipe', 'style',
  'ghar', 'ki', 'ka', 'ke', 'wala', 'wali', 'how', 'make', 'dish',
]);

const MEAT_TERMS = [
  'chicken', 'beef', 'pork', 'lamb', 'mutton', 'turkey', 'duck', 'bacon',
  'ham', 'sausage', 'pepperoni', 'shrimp', 'prawn', 'fish', 'salmon', 'tuna',
  'crab', 'lobster', 'anchovy', 'meat', 'salami', 'prosciutto', 'veal', 'steak',
];

const NON_FOOD_DESC_TERMS = [
  'restaurant', 'person', 'actor', 'singer', 'author', 'politician', 'film',
  'movie', 'album', 'song', 'band', 'company', 'brand', 'franchise', 'chain',
  'history of', 'list of', 'disambiguation', 'topics referred to', 'city in',
  'town in', 'municipality', 'village', 'novel', 'book', 'television', 'character',
  'mythology', 'river', 'mountain', 'region in', 'province', 'district', 'festival',
];

const NON_FOOD_IMAGE_TERMS = [
  'logo', 'icon', 'flag', 'map', 'coat_of_arms', 'seal', 'sign', 'menu',
  'building', 'storefront', 'restaurant_exterior', 'portrait', 'drawing',
  'illustration', 'diagram', 'chart', 'poster', 'packaging', 'label', 'raw_',
];

const SAFE_IMAGE_FILENAME_RE = /^cover-[a-f0-9]{16,40}\.(jpg|jpeg|png|webp)$/i;

function tokenize(text = '') {
  return String(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !STOP_WORDS.has(w));
}

function getIngredientNamesText(ingredients = []) {
  return (ingredients || [])
    .map((i) => (typeof i === 'string' ? i : `${i?.name || ''} ${i?.notes || ''}`))
    .join(' ')
    .toLowerCase();
}

function isRecipeVegetarian(title = '', ingredientsText = '') {
  const combined = `${title} ${ingredientsText}`.toLowerCase();
  return !MEAT_TERMS.some((term) => new RegExp(`\\b${term}\\b`, 'i').test(combined));
}

function matchLocalVerifiedDish(recipeName = '') {
  const lower = recipeName.toLowerCase().trim();
  if (!lower) return null;

  for (const entry of LOCAL_VERIFIED_DISHES) {
    if (entry.titleHints.some((hint) => lower === hint || lower.includes(hint))) {
      if (entry.requiredAny.some((req) => lower.includes(req))) {
        return entry.image;
      }
    }
  }
  return null;
}

/**
 * Infers culinary characteristics from title + ingredients + description
 * so search queries and candidate scoring understand the actual dish style.
 */
function buildHeuristicProfile({ recipeName, subtitle, ingredients, transcript }) {
  const titleLower = (recipeName || '').toLowerCase();
  const ingText = getIngredientNamesText(ingredients);
  const fullContext = `${titleLower} ${subtitle || ''} ${ingText} ${(transcript || '').slice(0, 400)}`.toLowerCase();
  const isVeg = isRecipeVegetarian(titleLower, ingText);

  const isCreamyWhitePasta =
    /\bpasta|fettuccine|penne|spaghetti|linguine|tagliatelle|macaroni\b/.test(titleLower) &&
    /\bcreamy|white sauce|alfredo|garlic|milk|cream|bechamel|butter|cheese\b/.test(fullContext) &&
    !/\btomato sauce|marinara|arrabbiata|bolognese|red sauce|pesto\b/.test(fullContext);

  const isTomatoPasta =
    /\bpasta|spaghetti|penne|fusilli\b/.test(titleLower) &&
    /\btomato|marinara|arrabbiata|red sauce|pomodoro\b/.test(fullContext);

  const isMargheritaPizza =
    /\bpizza\b/.test(titleLower) && /\bmargherita|margarita|neapolitan|basil|mozzarella\b/.test(fullContext);

  const queries = [recipeName.trim()];

  if (isCreamyWhitePasta) {
    queries.push('Fettuccine Alfredo', 'creamy garlic white sauce pasta');
  } else if (isTomatoPasta) {
    queries.push('spaghetti tomato sauce pasta', 'penne arrabbiata');
  } else if (isMargheritaPizza) {
    queries.push('Pizza Margherita', 'Margherita pizza');
  }

  return {
    titleLower,
    titleTokens: tokenize(recipeName),
    ingText,
    fullContext,
    isVeg,
    isCreamyWhitePasta,
    isTomatoPasta,
    isMargheritaPizza,
    queries: [...new Set(queries.filter(Boolean))],
  };
}

/**
 * Optionally uses the already-configured Groq model to generate concise,
 * visually accurate dish search queries (e.g. turning "Creamy Garlic Pasta"
 * into ["Fettuccine Alfredo", "creamy white sauce garlic pasta"]).
 * Gracefully falls back to deterministic heuristic queries if Groq fails.
 */
async function expandImageSearchQueries({ recipeName, subtitle, ingredients, transcript, cuisine }) {
  const profile = buildHeuristicProfile({ recipeName, subtitle, ingredients, transcript });

  try {
    const groq = getGroqClient();
    const model = requireGroqChatModel();

    const ingList = (ingredients || [])
      .slice(0, 12)
      .map((i) => (typeof i === 'string' ? i : i?.name || ''))
      .filter(Boolean)
      .join(', ');

    const completion = await groq.chat.completions.create({
      model,
      temperature: 0,
      max_tokens: 160,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content:
            'You return concise, visually accurate dish search terms for looking up a real photograph of a recipe on Wikipedia and TheMealDB. Return ONLY valid JSON: {"cuisine":"string","queries":["string","string","string"],"avoid":["string"]}. Prefer canonical dish names that accurately match the exact sauce/color/style/dietary type (e.g. for vegetarian creamy white-sauce garlic pasta with butter/milk/cheese -> ["Fettuccine Alfredo", "Creamy Garlic Pasta", "White Sauce Pasta"], avoid ["carbonara","tomato","marinara","bolognese","chicken"]). Never include unrelated dishes.',
        },
        {
          role: 'user',
          content: [
            `Recipe title: ${recipeName}`,
            cuisine ? `Cuisine: ${cuisine}` : '',
            subtitle ? `Description: ${subtitle}` : '',
            ingList ? `Key ingredients: ${ingList}` : '',
            transcript ? `Context snippet: ${transcript.slice(0, 260)}` : '',
          ]
            .filter(Boolean)
            .join('\n'),
        },
      ],
    });

    const raw = completion?.choices?.[0]?.message?.content;
    const parsed = JSON.parse(raw);

    const extraQueries = Array.isArray(parsed?.queries)
      ? parsed.queries
          .map((q) => String(q || '').trim())
          .filter((q) => q.length >= 3 && q.length <= 60)
      : [];

    const avoidTerms = Array.isArray(parsed?.avoid)
      ? parsed.avoid.map((t) => String(t || '').trim().toLowerCase()).filter(Boolean)
      : [];

    return {
      ...profile,
      cuisine: typeof parsed?.cuisine === 'string' ? parsed.cuisine.trim() : cuisine || '',
      queries: [...new Set([...extraQueries, ...profile.queries])].slice(0, 5),
      avoidTerms,
    };
  } catch {
    return {
      ...profile,
      cuisine: cuisine || '',
      avoidTerms: [],
    };
  }
}

async function fetchMealDbCandidates(query) {
  try {
    const url = `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(query)}`;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    return (data?.meals || [])
      .filter((m) => m?.strMealThumb && m?.strMeal)
      .map((m) => ({
        source: 'themealdb',
        title: m.strMeal,
        description: `${m.strArea || ''} ${m.strCategory || ''} dish`.trim(),
        category: m.strCategory || '',
        imageUrl: m.strMealThumb,
        sourceBonus: 35, // Curated, studio-quality, logo-free food photography
      }));
  } catch {
    return [];
  }
}

async function fetchWikipediaCandidates(query) {
  try {
    const url =
      'https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=' +
      encodeURIComponent(query) +
      '&gsrlimit=6&prop=pageimages|description&piprop=thumbnail&pithumbsize=1000&format=json';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      headers: { 'User-Agent': USER_AGENT },
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    const pages = data?.query?.pages ? Object.values(data.query.pages) : [];
    return pages
      .filter((p) => p?.thumbnail?.source && p?.title)
      .map((p) => ({
        source: 'wikipedia',
        title: p.title,
        description: p.description || '',
        category: '',
        imageUrl: p.thumbnail.source,
        sourceRank: p.index || 10,
        sourceBonus: 0,
      }));
  } catch {
    return [];
  }
}

function scoreCandidate(candidate, profile) {
  const cTitle = (candidate.title || '').toLowerCase();
  const cDesc = (candidate.description || '').toLowerCase();
  const cUrl = (candidate.imageUrl || '').toLowerCase();
  const combined = `${cTitle} ${cDesc}`;

  // Hard reject non-image / vector / low-quality / watermarked / non-food images
  if (!/^https?:\/\//.test(cUrl)) return -999;
  if (/\.(svg|gif|ico|tif|tiff)(\?|$)/i.test(cUrl)) return -999;
  if (NON_FOOD_IMAGE_TERMS.some((term) => cUrl.includes(term))) return -999;
  if (NON_FOOD_DESC_TERMS.some((term) => cDesc.includes(term))) return -999;

  let score = candidate.sourceBonus || 0;

  // Strongly penalize meat dishes when the recipe is vegetarian
  if (profile.isVeg && MEAT_TERMS.some((t) => new RegExp(`\\b${t}\\b`, 'i').test(combined))) {
    score -= 80;
  }

  // Penalize explicitly avoided terms returned by Groq query planner
  if (Array.isArray(profile.avoidTerms)) {
    for (const bad of profile.avoidTerms) {
      if (bad.length >= 3 && combined.includes(bad)) {
        score -= 40;
      }
    }
  }

  // Check exact title match or overlap with original recipe tokens
  const cleanTitle = profile.titleLower.trim();
  if (cTitle === cleanTitle) score += 65;
  else if (cleanTitle.length >= 4 && cTitle.includes(cleanTitle)) score += 45;

  const cTokens = tokenize(cTitle);
  let tokenMatches = 0;
  for (const t of profile.titleTokens) {
    if (cTokens.includes(t) || combined.includes(t)) {
      tokenMatches += 1;
    }
  }
  score += tokenMatches * 14;

  // Check overlap with expanded canonical queries (e.g. "Fettuccine Alfredo")
  for (const q of profile.queries) {
    const qLower = q.toLowerCase();
    if (cTitle === qLower) {
      score += 48;
      break;
    }
    if (qLower.length >= 5 && cTitle.includes(qLower)) {
      score += 28;
    }
  }

  // Dish-specific visual accuracy safeguards
  if (profile.isCreamyWhitePasta) {
    if (/\balfredo|white sauce|bechamel|creamy pasta|cream\b/.test(combined)) {
      score += 35;
    }
    if (/\bcarbonara|bolognese|marinara|arrabbiata|pesto|lasagna|ravioli|baked|soup\b/.test(combined)) {
      score -= 60;
    }
  }

  if (profile.isTomatoPasta) {
    if (/\btomato|marinara|arrabbiata|pomodoro\b/.test(combined)) {
      score += 28;
    }
    if (/\balfredo|white sauce|pesto\b/.test(combined)) {
      score -= 45;
    }
  }

  if (profile.isMargheritaPizza) {
    if (/\bmargherita\b/.test(combined)) score += 45;
    else if (/\bneapolitan\b/.test(combined)) score += 25;
    if (/\bhawaiian|barbecue|bbq|deep.dish|chicago|detroit\b/.test(combined)) score -= 50;
  }

  // Reward food-related Wikipedia descriptions
  if (/\b(dish|food|curry|stew|pasta|pizza|bread|flatbread|dessert|pudding|soup|salad|rice|noodle|cake|sweet|snack|breakfast|sauce)\b/.test(cDesc)) {
    score += 12;
  }

  // Penalize Wikipedia photos that are likely restaurant plates with branding/logos
  if (candidate.source === 'wikipedia' && /\b(original|restaurant|cafe|bistro|trattoria)\b/i.test(cUrl)) {
    score -= 12;
  }

  // Slight tie-break for Wikipedia search rank
  if (candidate.source === 'wikipedia' && candidate.sourceRank) {
    score += Math.max(0, 6 - candidate.sourceRank);
  }

  // Require at least some semantic connection to the recipe
  const matchedAnyQueryWord = profile.queries.some((q) =>
    tokenize(q).some((w) => combined.includes(w))
  );
  if (!matchedAnyQueryWord) {
    score -= 100;
  }

  return score;
}

function detectImageExtension(contentType = '', url = '') {
  const ct = contentType.toLowerCase();
  if (ct.includes('image/jpeg') || ct.includes('image/jpg')) return 'jpg';
  if (ct.includes('image/png')) return 'png';
  if (ct.includes('image/webp')) return 'webp';
  const match = url.match(/\.(jpg|jpeg|png|webp)(\?|$)/i);
  if (match) {
    const ext = match[1].toLowerCase();
    return ext === 'jpeg' ? 'jpg' : ext;
  }
  return null;
}

function hasValidImageMagicBytes(buf) {
  if (!buf || buf.length < 16) return false;
  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  // PNG: 89 50 4E 47
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  // WebP: RIFF....WEBP
  if (
    buf.slice(0, 4).toString('ascii') === 'RIFF' &&
    buf.slice(8, 12).toString('ascii') === 'WEBP'
  ) {
    return true;
  }
  return false;
}

async function downloadAndPersistImage(imageUrl) {
  try {
    if (!fs.existsSync(IMAGES_DIR)) {
      fs.mkdirSync(IMAGES_DIR, { recursive: true });
    }

    const hash = crypto.createHash('sha256').update(imageUrl).digest('hex').slice(0, 20);
    // Reuse already-cached identical image URL instead of duplicating files
    for (const ext of ['jpg', 'png', 'webp']) {
      const existingName = `cover-${hash}.${ext}`;
      const existingPath = path.join(IMAGES_DIR, existingName);
      if (fs.existsSync(existingPath)) {
        return `/api/images/${existingName}`;
      }
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(imageUrl, {
      headers: { 'User-Agent': USER_AGENT },
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!res.ok) return null;

    const contentType = res.headers.get('content-type') || '';
    const ext = detectImageExtension(contentType, imageUrl);
    if (!ext) return null;

    const buf = Buffer.from(await res.arrayBuffer());
    // Reject tiny broken icons/thumbnails (< 15 KB) or excessively large files (> 8 MB)
    if (buf.length < 15 * 1024 || buf.length > 8 * 1024 * 1024) return null;
    if (!hasValidImageMagicBytes(buf)) return null;

    const fileName = `cover-${hash}.${ext}`;
    const fullPath = path.join(IMAGES_DIR, fileName);
    fs.writeFileSync(fullPath, buf);

    return `/api/images/${fileName}`;
  } catch {
    return null;
  }
}

export function resolveStoredImagePath(fileName) {
  if (typeof fileName !== 'string') return null;
  const baseName = path.basename(fileName.trim());
  if (!SAFE_IMAGE_FILENAME_RE.test(baseName)) return null;
  const fullPath = path.resolve(IMAGES_DIR, baseName);
  if (!fullPath.startsWith(IMAGES_DIR + path.sep)) return null;
  return { fileName: baseName, fullPath };
}

/**
 * Resolves the most relevant, high-quality cover image for a recipe based on
 * its title, cuisine, ingredients, and description.
 * Returns null if no genuinely relevant image is found — NEVER assigns a random photo.
 */
export async function resolveRecipeCoverImage({
  recipeName,
  subtitle = '',
  ingredients = [],
  transcript = '',
  cuisine = '',
}) {
  const cleanTitle = String(recipeName || '').trim();
  if (!cleanTitle || cleanTitle.toLowerCase() === 'untitled family recipe') {
    return null;
  }

  // 1. Exact local verified dish match (fast, offline-reliable, guaranteed relevant)
  const localMatch = matchLocalVerifiedDish(cleanTitle);
  if (localMatch) {
    return localMatch;
  }

  // 2. Build descriptive search queries from actual recipe metadata
  const profile = await expandImageSearchQueries({
    recipeName: cleanTitle,
    subtitle,
    ingredients,
    transcript,
    cuisine,
  });

  // 3. Query free food photography APIs in parallel (TheMealDB + Wikipedia pageimages)
  const queryTasks = [];
  for (const q of profile.queries.slice(0, 4)) {
    queryTasks.push(fetchMealDbCandidates(q));
    queryTasks.push(fetchWikipediaCandidates(q));
  }
  const results = await Promise.all(queryTasks);

  // Deduplicate candidates by normalized URL
  const seenUrls = new Set();
  const candidates = [];
  for (const group of results) {
    for (const item of group) {
      const normalizedUrl = item.imageUrl.split('?')[0];
      if (!seenUrls.has(normalizedUrl)) {
        seenUrls.add(normalizedUrl);
        candidates.push({ ...item, imageUrl: item.imageUrl });
      }
    }
  }

  // 4. Score strictly and enforce a high relevance floor
  const scored = candidates
    .map((candidate) => ({
      ...candidate,
      score: scoreCandidate(candidate, profile),
    }))
    .filter((c) => c.score >= 38)
    .sort((a, b) => b.score - a.score);

  // 5. Try top verified candidates until one downloads cleanly with valid image bytes
  for (const winner of scored.slice(0, 4)) {
    const localApiUrl = await downloadAndPersistImage(winner.imageUrl);
    if (localApiUrl) {
      return localApiUrl;
    }
  }

  // 6. Clean fallback: return null so the UI displays a tasteful default placeholder
  return null;
}
