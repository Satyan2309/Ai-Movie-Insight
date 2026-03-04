const { LRUCache } = require('lru-cache');
const { CACHE_TTL_MS, CACHE_MAX_ITEMS } = require('./constants');

/**
 * Shared LRU cache for OMDB + Gemini responses.
 * Prevents repeated calls for the same IMDb ID within the TTL window.
 * Cache lives in the Node.js process — resets on cold start (fine for free tier hosting).
 */
const cache = new LRUCache({
  max: CACHE_MAX_ITEMS,
  ttl: CACHE_TTL_MS,
});

/**
 * Returns a namespaced cache key to avoid collisions between different data types.
 * @param {'movie'|'reviews'|'insights'} namespace
 * @param {string} imdbId
 */
function cacheKey(namespace, imdbId) {
  return `${namespace}:${imdbId}`;
}

module.exports = { cache, cacheKey };
