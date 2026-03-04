const nextJest = require('next/jest');

const createJestConfig = nextJest({ dir: './' });

const customJestConfig = {
  setupFilesAfterFramework: ['<rootDir>/jest.setup.js'],
  testEnvironment: 'jest-environment-jsdom',
  moduleNameMapper: {
    '^@/(.*)$': '<rootDir>/src/$1',
  },
  testPathPattern: ['<rootDir>/tests/**/*.test.js'],
  setupFilesAfterFramework: ['@testing-library/jest-dom'],
};

module.exports = createJestConfig(customJestConfig);
