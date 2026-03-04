/**
 * Client-safe validators — no server imports.
 * Validates IMDb IDs before making any network requests.
 */

const IMDB_ID_PATTERN = /^tt\d{7,8}$/;

/**
 * Validates an IMDb title ID (e.g., tt0133093, tt14230458)
 * @param {string} id
 * @returns {{ valid: boolean, error?: string }}
 */
function validateImdbId(id) {
  if (!id || typeof id !== 'string') {
    return { valid: false, error: 'Please enter an IMDb movie ID.' };
  }

  const trimmed = id.trim();

  if (!trimmed) {
    return { valid: false, error: 'IMDb ID cannot be empty.' };
  }

  if (!IMDB_ID_PATTERN.test(trimmed)) {
    return {
      valid: false,
      error: 'Invalid format. IMDb IDs look like tt0133093 — start with "tt" followed by 7–8 digits.',
    };
  }

  return { valid: true };
}

/**
 * Sanitizes and normalizes an IMDb ID input
 * @param {string} id
 * @returns {string}
 */
function normalizeImdbId(id) {
  return (id || '').trim().toLowerCase();
}

module.exports = { validateImdbId, normalizeImdbId, IMDB_ID_PATTERN };
