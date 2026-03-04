const cheerio = require('cheerio');
const { cache, cacheKey } = require('./cache');

/**
 * Browser-like headers to reduce the chance of being blocked.
 * IMDB serves server-rendered HTML, so cheerio can parse it directly.
 */
const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9',
  'Accept-Encoding': 'gzip, deflate, br',
  Connection: 'keep-alive',
  'Cache-Control': 'no-cache',
};

/**
 * Parses reviews from IMDB HTML using cheerio.
 * Tries two selectors — IMDB's DOM structure has changed over the years,
 * so we try the newer data-testid structure first, then the legacy class structure.
 *
 * @param {string} html - Raw HTML from IMDB reviews page
 * @returns {Array<{author, rating, text}>}
 */
function parseReviewsFromHtml(html) {
  const $ = cheerio.load(html);
  const reviews = [];

  // Strategy 1: New IMDB structure (2023+) using data-testid attributes
  $('[data-testid="review-card-parent"]').each((_, el) => {
    const text =
      $(el).find('[data-testid="review-summary"]').text().trim() ||
      $(el).find('.ipc-html-content-inner-div').text().trim();

    if (text && text.length > 20) {
      reviews.push({
        author: $(el).find('[data-testid="review-card-reviewer-name"]').text().trim() || 'Anonymous',
        rating: $(el).find('[data-testid="review-card-user-rating"]').text().trim() || null,
        text: text.substring(0, 600),
      });
    }
  });

  if (reviews.length > 0) return reviews;

  // Strategy 2: Legacy IMDB structure (pre-2023)
  $('.lister-item.mode-detail').each((_, el) => {
    const text = $(el).find('.text.show-more__control').text().trim();

    if (text && text.length > 20) {
      reviews.push({
        author: $(el).find('.display-name-link a').text().trim() || 'Anonymous',
        rating: $(el).find('.rating-other-user-rating span').first().text().trim() || null,
        text: text.substring(0, 600),
      });
    }
  });

  return reviews;
}

/**
 * Fetches and parses up to 15 audience reviews from IMDB for a given title.
 * Returns an empty array on failure — the AI will fall back to using movie metadata.
 *
 * @param {string} imdbId
 * @returns {Promise<Array<{author, rating, text}>>}
 */
async function scrapeReviews(imdbId) {
  const key = cacheKey('reviews', imdbId);
  const cached = cache.get(key);
  if (cached) return cached;

  try {
    const url = `https://www.imdb.com/title/${imdbId}/reviews`;
    const response = await fetch(url, {
      headers: BROWSER_HEADERS,
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`IMDB returned HTTP ${response.status}`);
    }

    const html = await response.text();
    const reviews = parseReviewsFromHtml(html).slice(0, 15);

    cache.set(key, reviews);
    return reviews;
  } catch (error) {
    // Non-fatal — log and return empty so the AI insights still run with movie metadata
    console.warn(`[scraper] Could not fetch reviews for ${imdbId}: ${error.message}`);
    return [];
  }
}

module.exports = { scrapeReviews };
