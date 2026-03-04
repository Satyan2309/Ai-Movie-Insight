const { GoogleGenerativeAI } = require('@google/generative-ai');
const env = require('../config/env');
const { cache, cacheKey } = require('./cache');
const { SENTIMENT } = require('./constants');

const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);

const MAX_RETRIES = 3;
const BASE_RETRY_DELAY_MS = 1000;

/** Exponential backoff sleep */
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Determines whether an error is a Gemini quota/rate-limit error.
 * Covers both HTTP 429 and the RESOURCE_EXHAUSTED gRPC status code.
 */
function isQuotaError(error) {
  return (
    error?.status === 429 ||
    error?.message?.includes('RESOURCE_EXHAUSTED') ||
    error?.message?.includes('quota') ||
    error?.message?.includes('rate limit')
  );
}

/**
 * Builds the prompt for Gemini.
 * Uses structured JSON output instruction so the response is always parseable.
 */
function buildPrompt(movie, reviews) {
  const reviewBlock =
    reviews.length > 0
      ? reviews.map((r, i) => `${i + 1}. "${r.text}"`).join('\n')
      : 'No audience reviews available — base your analysis on the movie metadata above.';

  return `You are an expert film critic and audience sentiment analyst.

MOVIE DATA:
Title: "${movie.title}" (${movie.year})
Genre: ${movie.genre || 'Unknown'}
IMDb Rating: ${movie.rating ? `${movie.rating}/10 (${movie.votes || 'N/A'} votes)` : 'N/A'}
Director: ${movie.director || 'Unknown'}
Plot: ${movie.plot || 'No plot available'}
Awards: ${movie.awards || 'None listed'}

AUDIENCE REVIEWS (${reviews.length} total):
${reviewBlock}

Analyze the above and return a JSON object with EXACTLY this structure. No markdown, no code blocks, no explanation — raw JSON only:
{
  "summary": "<2-3 sentences summarizing the overall audience reception>",
  "sentiment": "<exactly one of: positive, mixed, negative>",
  "sentimentScore": <integer 0-100, where 100 = overwhelmingly positive>,
  "highlights": [
    "<what audiences loved most>",
    "<the most common criticism or concern>",
    "<a surprising or nuanced observation about this film>"
  ]
}`;
}

/**
 * Parses and validates the raw text response from Gemini.
 * Strips markdown fences if the model adds them despite instructions.
 */
function parseGeminiResponse(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '');

  const parsed = JSON.parse(cleaned);

  return {
    summary: String(parsed.summary || ''),
    sentiment: Object.values(SENTIMENT).includes(parsed.sentiment)
      ? parsed.sentiment
      : SENTIMENT.MIXED,
    sentimentScore: Math.min(100, Math.max(0, parseInt(parsed.sentimentScore) || 50)),
    highlights: Array.isArray(parsed.highlights)
      ? parsed.highlights.slice(0, 3).map(String)
      : [],
  };
}

/**
 * Derives a fallback insight from OMDB rating when Gemini is unavailable.
 * Ensures the UI always shows something meaningful rather than a blank card.
 */
function buildFallbackInsights(movie) {
  const rating = parseFloat(movie.rating) || 5;
  let sentiment = SENTIMENT.MIXED;
  let sentimentScore = 50;

  if (rating >= 7.5) {
    sentiment = SENTIMENT.POSITIVE;
    sentimentScore = Math.min(95, 60 + (rating - 7.5) * 14);
  } else if (rating < 5.5) {
    sentiment = SENTIMENT.NEGATIVE;
    sentimentScore = Math.max(5, 40 - (5.5 - rating) * 10);
  }

  return {
    summary: `"${movie.title}" carries an IMDb rating of ${movie.rating || 'N/A'}/10. Detailed AI sentiment analysis is temporarily unavailable — the score above is derived from the IMDb rating. Please retry in a moment for full AI insights.`,
    sentiment,
    sentimentScore: Math.round(sentimentScore),
    highlights: [
      `IMDb score: ${movie.rating || 'N/A'}/10 from ${movie.votes || 'an unknown number of'} voters`,
      movie.awards && movie.awards !== 'N/A' ? `Awards: ${movie.awards}` : `Genre: ${movie.genre || 'Unknown'}`,
      'Full AI analysis temporarily unavailable — quota limit reached. Retrying will work once the limit resets.',
    ],
    fallback: true,
  };
}

/**
 * Generates AI-powered audience sentiment insights using Gemini 1.5 Flash.
 *
 * Features:
 * - Retry with exponential backoff on transient errors
 * - Graceful fallback insight on quota exhaustion (no crash, no empty card)
 * - LRU cache to avoid redundant calls for the same movie
 *
 * @param {Object} movie - Normalized movie object from omdb.js
 * @param {Array}  reviews - Array of scraped reviews (may be empty)
 * @returns {Promise<Object>} Insight object with summary, sentiment, score, highlights
 */
async function generateInsights(movie, reviews) {
  const key = cacheKey('insights', movie.imdbId);
  const cached = cache.get(key);
  if (cached) return cached;

  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
  const prompt = buildPrompt(movie, reviews);

  for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      const rawText = result.response.text();
      const insights = parseGeminiResponse(rawText);

      cache.set(key, insights);
      return insights;
    } catch (error) {
      const isQuota = isQuotaError(error);

      if (isQuota && attempt < MAX_RETRIES - 1) {
        // Exponential backoff: 1s, 2s, 4s
        const delay = BASE_RETRY_DELAY_MS * Math.pow(2, attempt);
        console.warn(`[gemini] Quota hit, retrying in ${delay}ms (attempt ${attempt + 1})`);
        await sleep(delay);
        continue;
      }

      if (isQuota) {
        console.warn('[gemini] Quota exhausted after retries — using fallback insights');
        return buildFallbackInsights(movie);
      }

      // For JSON parse errors or unexpected issues, also fall back gracefully
      console.error(`[gemini] Unexpected error: ${error.message}`);
      return buildFallbackInsights(movie);
    }
  }

  // Should not reach here, but safety net
  return buildFallbackInsights(movie);
}

module.exports = { generateInsights };
