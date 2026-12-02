import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.js'],
    // Setiap test mulai dengan mock yang bersih (tidak terbawa dari test sebelumnya)
    mockReset: true,
    // Env khusus test: tidak butuh database / file .env sungguhan
    env: {
      NODE_ENV: 'test',
      DB_HOST: 'localhost',
      DB_USER: 'test',
      DB_PASSWORD: 'test',
      DB_NAME: 'test',
      JWT_ACCESS_SECRET: 'secret-khusus-unit-test-123',
      JWT_ACCESS_EXPIRES_IN: '15m',
      REFRESH_TOKEN_EXPIRES_DAYS: '7',
    },
  },
});
