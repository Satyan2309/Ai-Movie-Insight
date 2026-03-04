const { fetchMovieById } = require('../../../../lib/omdb');
const { validateImdbId, normalizeImdbId } = require('../../../../lib/validators');

/**
 * GET /api/movie/[id]
 * Returns normalized movie metadata from OMDB.
 */
async function GET(request, { params }) {
  const imdbId = normalizeImdbId(params.id);

  const validation = validateImdbId(imdbId);
  if (!validation.valid) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  try {
    const movie = await fetchMovieById(imdbId);
    return Response.json(movie);
  } catch (error) {
    const isNotFound = error.message.includes('No movie found');
    return Response.json(
      { error: error.message },
      { status: isNotFound ? 404 : 502 }
    );
  }
}

module.exports = { GET };
