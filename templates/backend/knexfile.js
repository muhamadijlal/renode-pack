/**
 * Konfigurasi Knex.
 * Dipakai oleh 2 hal sekaligus (DRY):
 *   1. Aplikasi  -> src/config/database.js
 *   2. CLI knex  -> npm run migrate, npm run migrate:rollback, npm run seed
 */
import { env } from './src/config/env.js';

export default {
  client: 'pg',
  connection: {
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
  },
  pool: { min: 0, max: 10 },
  // Di development, error query menunjukkan baris repository yang memanggilnya
  asyncStackTraces: env.isDevelopment,
  migrations: {
    directory: './database/migrations',
    tableName: 'knex_migrations',
    loadExtensions: ['.js'],
  },
  seeds: {
    directory: './database/seeds',
    loadExtensions: ['.js'],
  },
};
