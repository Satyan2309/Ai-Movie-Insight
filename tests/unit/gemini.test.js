/**
 * Tests for Gemini service — focuses on fallback behavior,
 * since real API calls are mocked to keep tests fast and free.
 */

// Mock the @google/generative-ai module
jest.mock('@google/generative-ai', () => ({
  GoogleGenerativeAI: jest.fn().mockImplementation(() => ({
    getGenerativeModel: jest.fn().mockReturnValue({
      generateContent: jest.fn(),
    }),
  })),
}));

// Mock env config
jest.mock('../../src/config/env', () => ({
  GEMINI_API_KEY: 'test-key',
  OMDB_API_KEY: 'test-key',
}));

// Mock cache to always miss (so we always call the service)
jest.mock('../../src/lib/cache', () => ({
  cache: {
    get: jest.fn().mockReturnValue(null),
    set: jest.fn(),
  },
  cacheKey: (ns, id) => `${ns}:${id}`,
}));

const { GoogleGenerativeAI } = require('@google/generative-ai');
const { generateInsights } = require('../../src/lib/gemini');

const mockMovie = {
  imdbId: 'tt0133093',
  title: 'The Matrix',
  year: '1999',
  rating: '8.7',
  votes: '1,800,000',
  genre: 'Action, Sci-Fi',
  director: 'The Wachowskis',
  plot: 'A hacker discovers reality is a simulation.',
  awards: 'Won 4 Academy Awards',
};

describe('generateInsights', () => {
  let mockGenerateContent;

  beforeEach(() => {
    jest.clearAllMocks();
    const instance = new GoogleGenerativeAI();
    mockGenerateContent = instance.getGenerativeModel().generateContent;
  });

  test('returns parsed insights on successful Gemini response', async () => {
    const mockResponse = {
      summary: 'Audiences love this film.',
      sentiment: 'positive',
      sentimentScore: 90,
      highlights: ['Great VFX', 'Memorable story', 'Rewatchable'],
    };

    mockGenerateContent.mockResolvedValue({
      response: { text: () => JSON.stringify(mockResponse) },
    });

    const result = await generateInsights(mockMovie, []);

    expect(result.sentiment).toBe('positive');
    expect(result.sentimentScore).toBe(90);
    expect(result.highlights).toHaveLength(3);
    expect(result.summary).toBe('Audiences love this film.');
  });

  test('strips markdown fences from Gemini response', async () => {
    const mockResponse = {
      summary: 'Great film.',
      sentiment: 'positive',
      sentimentScore: 85,
      highlights: ['A', 'B', 'C'],
    };

    mockGenerateContent.mockResolvedValue({
      response: { text: () => `\`\`\`json\n${JSON.stringify(mockResponse)}\n\`\`\`` },
    });

    const result = await generateInsights(mockMovie, []);
    expect(result.sentiment).toBe('positive');
  });

  test('clamps sentimentScore between 0 and 100', async () => {
    mockGenerateContent.mockResolvedValue({
      response: {
        text: () =>
          JSON.stringify({ summary: 'x', sentiment: 'positive', sentimentScore: 150, highlights: [] }),
      },
    });

    const result = await generateInsights(mockMovie, []);
    expect(result.sentimentScore).toBe(100);
  });

  test('falls back to fallback insights on quota error', async () => {
    const quotaError = new Error('RESOURCE_EXHAUSTED: quota exceeded');
    quotaError.status = 429;
    mockGenerateContent.mockRejectedValue(quotaError);

    const result = await generateInsights(mockMovie, []);

    expect(result.fallback).toBe(true);
    expect(result.sentiment).toBe('positive'); // rating 8.7 → positive
    expect(result.summary).toContain('The Matrix');
  });

  test('falls back on invalid JSON response', async () => {
    mockGenerateContent.mockResolvedValue({
      response: { text: () => 'This is not JSON at all' },
    });

    const result = await generateInsights(mockMovie, []);
    expect(result.fallback).toBe(true);
  });

  test('derives negative sentiment for low-rated movie fallback', async () => {
    const quotaError = new Error('RESOURCE_EXHAUSTED');
    mockGenerateContent.mockRejectedValue(quotaError);

    const lowRatedMovie = { ...mockMovie, rating: '3.2', imdbId: 'tt9999999' };
    const result = await generateInsights(lowRatedMovie, []);

    expect(result.sentiment).toBe('negative');
  });

  test('defaults sentiment to mixed for unknown values', async () => {
    mockGenerateContent.mockResolvedValue({
      response: {
        text: () =>
          JSON.stringify({ summary: 'x', sentiment: 'unknown_value', sentimentScore: 50, highlights: [] }),
      },
    });

    const result = await generateInsights(mockMovie, []);
    expect(result.sentiment).toBe('mixed');
  });
});
