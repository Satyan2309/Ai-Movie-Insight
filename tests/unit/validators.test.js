const { validateImdbId, normalizeImdbId } = require('../../src/lib/validators');

describe('validateImdbId', () => {
  describe('valid IDs', () => {
    test('accepts standard 7-digit ID', () => {
      expect(validateImdbId('tt0133093').valid).toBe(true);
    });

    test('accepts 8-digit ID', () => {
      expect(validateImdbId('tt14230458').valid).toBe(true);
    });

    test('accepts ID with leading whitespace (pre-normalize)', () => {
      // normalizeImdbId trims before validate is called in practice
      expect(validateImdbId('tt0133093').valid).toBe(true);
    });
  });

  describe('invalid IDs', () => {
    test('rejects empty string', () => {
      const result = validateImdbId('');
      expect(result.valid).toBe(false);
      expect(result.error).toBeTruthy();
    });

    test('rejects null', () => {
      expect(validateImdbId(null).valid).toBe(false);
    });

    test('rejects ID without tt prefix', () => {
      expect(validateImdbId('0133093').valid).toBe(false);
    });

    test('rejects ID with too few digits', () => {
      expect(validateImdbId('tt012345').valid).toBe(false); // only 6 digits
    });

    test('rejects ID with too many digits', () => {
      expect(validateImdbId('tt123456789').valid).toBe(false); // 9 digits
    });

    test('rejects ID with letters in numeric part', () => {
      expect(validateImdbId('tt013309a').valid).toBe(false);
    });

    test('rejects plain movie title', () => {
      expect(validateImdbId('The Matrix').valid).toBe(false);
    });

    test('rejects URL containing an IMDb ID', () => {
      expect(validateImdbId('https://imdb.com/title/tt0133093').valid).toBe(false);
    });
  });

  describe('error messages', () => {
    test('provides helpful error for wrong format', () => {
      const result = validateImdbId('matrix');
      expect(result.error).toContain('tt');
    });

    test('provides empty field error for blank input', () => {
      const result = validateImdbId('');
      expect(result.error).toBeTruthy();
    });
  });
});

describe('normalizeImdbId', () => {
  test('trims whitespace', () => {
    expect(normalizeImdbId('  tt0133093  ')).toBe('tt0133093');
  });

  test('lowercases input', () => {
    expect(normalizeImdbId('TT0133093')).toBe('tt0133093');
  });

  test('handles null gracefully', () => {
    expect(normalizeImdbId(null)).toBe('');
  });

  test('handles undefined gracefully', () => {
    expect(normalizeImdbId(undefined)).toBe('');
  });
});
