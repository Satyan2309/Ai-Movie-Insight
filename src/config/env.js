/**
 * Validates and exports required environment variables.
 * App will throw a clear error on startup if any key is missing —
 * fail fast, never at runtime inside a request.
 */

const REQUIRED_VARS = ['OMDB_API_KEY', 'GEMINI_API_KEY'];

function validateEnv() {
  const missing = REQUIRED_VARS.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}\n` +
        'Copy .env.local.example to .env.local and fill in the values.'
    );
  }
}

// Only validate in server context (not during static analysis)
if (typeof window === 'undefined') {
  validateEnv();
}

const env = {
  OMDB_API_KEY: process.env.OMDB_API_KEY,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
};

module.exports = env;
