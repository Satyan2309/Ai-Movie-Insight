const { scrapeReviews } = require('../../../../lib/scraper');
const { validateImdbId, normalizeImdbId } = require('../../../../lib/validators');

/**
 * GET /api/reviews/[id]
 * Scrapes audience reviews from IMDB for the given title ID.
 * Returns an empty array (not an error) if scraping fails — the AI handles the fallback.
 */
async function GET(request, { params }) {
  const imdbId = normalizeImdbId(params.id);

  const validation = validateImdbId(imdbId);
  if (!validation.valid) {
    return Response.json({ error: validation.error }, { status: 400 });
  }

  const reviews = await scrapeReviews(imdbId);

  return Response.json({
    imdbId,
    reviews,
    reviewCount: reviews.length,
    scraped: reviews.length > 0,
  });
}

module.exports = { GET };
