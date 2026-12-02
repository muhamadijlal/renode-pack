import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    // Every test starts with clean mocks (nothing leaks from the previous test)
    mockReset: true,
    // Test-only environment: no real database or .env file needed
    env: {
      NODE_ENV: 'test',
      DB_HOST: 'localhost',
      DB_USER: 'test',
      DB_PASSWORD: 'test',
      DB_NAME: 'test',
      JWT_ACCESS_SECRET: 'unit-test-secret-that-is-long-enough-123',
      JWT_ACCESS_EXPIRES_IN: '15m',
      REFRESH_TOKEN_EXPIRES_DAYS: '7',
    },
  },
});
