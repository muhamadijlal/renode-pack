/**
 * Knex configuration (database connection + where migrations and seeds live).
 *
 * Used by:
 *   1. The app                -> src/config/database.js
 *   2. The database CLI       -> database/cli.js (npm run migrate, npm run seed, ...)
 *
 * Paths are resolved from this file's location, so commands work no matter
 * which folder you run them from.
 */
import { fileURLToPath } from 'node:url';
import { env } from './env.js';

function resolveFromHere(relativePath) {
  return fileURLToPath(new URL(relativePath, import.meta.url));
}

export const knexConfig = {
  client: 'pg',
  connection: {
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
  },
  pool: { min: 0, max: 10 },
  // In development, query errors point to the repository line that ran the query
  asyncStackTraces: env.isDevelopment,
  migrations: {
    directory: resolveFromHere('../../database/migrations'),
    tableName: 'knex_migrations',
    loadExtensions: ['.js'],
    stub: resolveFromHere('../../database/stubs/migration.stub'),
  },
  seeds: {
    directory: resolveFromHere('../../database/seeds'),
    loadExtensions: ['.js'],
    stub: resolveFromHere('../../database/stubs/seed.stub'),
  },
};
