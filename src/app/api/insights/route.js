const { generateInsights } = require('../../../lib/gemini');
const { validateImdbId } = require('../../../lib/validators');

/**
 * POST /api/insights
 * Accepts movie metadata + reviews, returns AI-generated sentiment insights.
 *
 * Body: { movie: Object, reviews: Array }
 */
async function POST(request) {
  let body;

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const { movie, reviews } = body;

  if (!movie?.imdbId) {
    return Response.json({ error: 'Missing required field: movie.imdbId' }, { status: 400 });
  }

  const validation = validateImdbId(movie.imdbId);
  if (!validation.valid) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  if (!Array.isArray(reviews)) {
    return Response.json({ error: 'reviews must be an array.' }, { status: 400 });
  }

  try {
    const insights = await generateInsights(movie, reviews);
    return Response.json(insights);
  } catch (error) {
    console.error('[/api/insights] Unhandled error:', error.message);
    return Response.json(
      { error: 'Failed to generate insights. Please try again.' },
      { status: 502 }
    );
  }
}

module.exports = { POST };
