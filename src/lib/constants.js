const SENTIMENT = {
  POSITIVE: 'positive',
  MIXED: 'mixed',
  NEGATIVE: 'negative',
};

const SENTIMENT_CONFIG = {
  [SENTIMENT.POSITIVE]: {
    label: 'Positive',
    color: 'text-green-400',
    bg: 'bg-green-400/10',
    border: 'border-green-400/30',
    barColor: '#4ade80',   // green-400 hex — safe from Tailwind purge
    emoji: '🟢',
  },
  [SENTIMENT.MIXED]: {
    label: 'Mixed',
    color: 'text-amber-400',
    bg: 'bg-amber-400/10',
    border: 'border-amber-400/30',
    barColor: '#fbbf24',   // amber-400 hex
    emoji: '🟡',
  },
  [SENTIMENT.NEGATIVE]: {
    label: 'Negative',
    color: 'text-red-400',
    bg: 'bg-red-400/10',
    border: 'border-red-400/30',
    barColor: '#f87171',   // red-400 hex
    emoji: '🔴',
  },
};

const CACHE_TTL_MS = 60 * 60 * 1000;
const CACHE_MAX_ITEMS = 100;

const EXAMPLE_MOVIE_IDS = [
  { id: 'tt0133093', label: 'The Matrix' },
  { id: 'tt0816692', label: 'Interstellar' },
  { id: 'tt1375666', label: 'Inception' },
  { id: 'tt0468569', label: 'The Dark Knight' },
  { id: 'tt6751668', label: 'Parasite' },
];

const MAX_REVIEWS_FOR_AI = 15;

const API_ROUTES = {
  MOVIE: (id) => `/api/movie/${id}`,
  REVIEWS: (id) => `/api/reviews/${id}`,
  INSIGHTS: '/api/insights',
};

module.exports = {
  SENTIMENT,
  SENTIMENT_CONFIG,
  CACHE_TTL_MS,
  CACHE_MAX_ITEMS,
  EXAMPLE_MOVIE_IDS,
  MAX_REVIEWS_FOR_AI,
  API_ROUTES,
};