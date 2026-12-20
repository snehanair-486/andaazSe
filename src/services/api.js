// Frontend API client for Andaaz Se backend (no API keys ever stored in frontend)
export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/$/, '');

export class ApiError extends Error {
  constructor(message, status = 0, code = 'NETWORK_ERROR') {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function parseResponse(response) {
  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || payload?.success === false) {
    const message =
      payload?.error?.message ||
      `Request failed with status ${response.status}. Please try again.`;
    const code = payload?.error?.code || 'API_ERROR';
    throw new ApiError(message, response.status, code);
  }

  return payload?.data ?? payload;
}

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new ApiError(
      `Unable to reach the Andaaz Se backend at ${API_BASE_URL}. Make sure the backend server is running.`,
      0,
      'BACKEND_UNAVAILABLE'
    );
  }
  return parseResponse(response);
}

export function getAudioStreamUrl(audioFileName) {
  if (!audioFileName) return null;
  return `${API_BASE_URL}/api/audio/${encodeURIComponent(audioFileName)}`;
}

export function checkBackendHealth() {
  return request('/api/health');
}

export function uploadAudioFile(audioBlobOrFile, fileName) {
  const formData = new FormData();
  const safeName =
    fileName ||
    (audioBlobOrFile?.name ? audioBlobOrFile.name : `recording-${Date.now()}.webm`);
  formData.append('audio', audioBlobOrFile, safeName);

  return request('/api/audio/upload', {
    method: 'POST',
    body: formData,
  });
}

export function transcribeAudio({ audioId, language }) {
  return request('/api/audio/transcribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ audioId, language }),
  });
}

export function generateRecipeFromTranscript({
  transcript,
  contributorName,
  recipeName,
  language,
  audioFileName,
}) {
  return request('/api/recipes/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      transcript,
      contributorName,
      recipeName,
      language,
      audioFileName,
    }),
  });
}

export function fetchAllRecipes() {
  return request('/api/recipes');
}

export function fetchRecipeById(id) {
  return request(`/api/recipes/${encodeURIComponent(id)}`);
}

export function saveRecipeToDb(recipePayload) {
  return request('/api/recipes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(recipePayload),
  });
}

export function updateRecipeInDb(id, updates) {
  return request(`/api/recipes/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
}

export function deleteRecipeInDb(id) {
  return request(`/api/recipes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function refreshRecipeImageInDb(id) {
  return request(`/api/recipes/${encodeURIComponent(id)}/refresh-image`, {
    method: 'POST',
  });
}
