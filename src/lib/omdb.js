const env = require('../config/env');
const { cache, cacheKey } = require('./cache');

const OMDB_BASE_URL = 'https://www.omdbapi.com';

/**
 * Normalizes raw OMDB response into a clean internal shape.
 * Keeps the rest of the app decoupled from the OMDB API contract.
 */
function normalizeMovie(raw) {
  return {
    imdbId: raw.imdbID,
    title: raw.Title,
    year: raw.Year,
    rating: raw.imdbRating !== 'N/A' ? raw.imdbRating : null,
    votes: raw.imdbVotes !== 'N/A' ? raw.imdbVotes : null,
    poster: raw.Poster !== 'N/A' ? raw.Poster : null,
    plot: raw.Plot !== 'N/A' ? raw.Plot : null,
    genre: raw.Genre !== 'N/A' ? raw.Genre : null,
    director: raw.Director !== 'N/A' ? raw.Director : null,
    runtime: raw.Runtime !== 'N/A' ? raw.Runtime : null,
    language: raw.Language !== 'N/A' ? raw.Language : null,
    country: raw.Country !== 'N/A' ? raw.Country : null,
    awards: raw.Awards !== 'N/A' ? raw.Awards : null,
    metascore: raw.Metascore !== 'N/A' ? raw.Metascore : null,
    rated: raw.Rated !== 'N/A' ? raw.Rated : null,
    cast: parseCast(raw.Actors, raw.Director),
  };
}

/**
 * Parses the Actors string from OMDB into a structured array.
 * OMDB returns actors as a comma-separated string.
 */
function parseCast(actorsString, directorString) {
  const cast = [];

  if (actorsString && actorsString !== 'N/A') {
    actorsString.split(',').forEach((name) => {
      cast.push({ name: name.trim(), role: 'Actor' });
    });
  }

  // Prepend director with a distinct role label
  if (directorString && directorString !== 'N/A') {
    const directors = directorString.split(',').map((d) => ({
      name: d.trim(),
      role: 'Director',
    }));
    return [...directors, ...cast];
  }

  return cast;
}

/**
 * Fetches full movie details from OMDB by IMDb ID.
 * Results are cached to avoid redundant API calls.
 *
 * @param {string} imdbId - e.g., "tt0133093"
 * @returns {Promise<Object>} Normalized movie object
 * @throws {Error} If the movie is not found or the API call fails
 */
async function fetchMovieById(imdbId) {
  const key = cacheKey('movie', imdbId);
  const cached = cache.get(key);
  if (cached) return cached;

  const url = new URL(OMDB_BASE_URL);
  url.searchParams.set('i', imdbId);
  url.searchParams.set('plot', 'full');
  url.searchParams.set('apikey', env.OMDB_API_KEY);

  const response = await fetch(url.toString(), {
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`OMDB API error: HTTP ${response.status}`);
  }

  const data = await response.json();

  if (data.Response === 'False') {
    const message =
      data.Error === 'Movie not found!'
        ? `No movie found with IMDb ID "${imdbId}". Please check the ID and try again.`
        : `OMDB error: ${data.Error}`;
    throw new Error(message);
  }

  const movie = normalizeMovie(data);
  cache.set(key, movie);
  return movie;
}

module.exports = { fetchMovieById };
