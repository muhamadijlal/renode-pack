/**
 * Turns raw database errors into a clear explanation + how to fix it.
 * Used by database/cli.js (migrate, rollback, seed).
 *
 * PostgreSQL error codes: https://www.postgresql.org/docs/current/errcodes-appendix.html
 */
import { env } from '../src/config/env.js';

function connectionTarget() {
  return `${env.DB_HOST}:${env.DB_PORT}`;
}

/**
 * Each entry: how to recognize the error -> what it means -> how to fix it.
 * Add new entries here when you meet an error that deserves a better message.
 */
const KNOWN_ERRORS = [
  {
    matches: (error) => error.code === 'ECONNREFUSED',
    explain: () => ({
      problem: `Cannot connect to PostgreSQL at ${connectionTarget()}.`,
      fix: 'Make sure PostgreSQL is running, and check DB_HOST and DB_PORT in .env.',
    }),
  },
  {
    matches: (error) => ['ENOTFOUND', 'EAI_AGAIN'].includes(error.code),
    explain: () => ({
      problem: `Database host "${env.DB_HOST}" was not found.`,
      fix: 'Check DB_HOST in .env (use 127.0.0.1 for a local database).',
    }),
  },
  {
    matches: (error) => error.code === 'ETIMEDOUT',
    explain: () => ({
      problem: `Connection to ${connectionTarget()} timed out.`,
      fix: 'Check that the database server is reachable (firewall, VPN, DB_HOST, DB_PORT).',
    }),
  },
  {
    matches: (error) => error.code === '28P01',
    explain: () => ({
      problem: `Login failed for database user "${env.DB_USER}" (wrong password).`,
      fix: 'Check DB_USER and DB_PASSWORD in .env.',
    }),
  },
  {
    matches: (error) => error.code === '28000',
    explain: () => ({
      problem: `Database user "${env.DB_USER}" does not exist or is not allowed to connect.`,
      fix: 'Check DB_USER in .env, or create the user in PostgreSQL.',
    }),
  },
  {
    matches: (error) => error.code === '3D000',
    explain: () => ({
      problem: `Database "${env.DB_NAME}" does not exist.`,
      fix: `Create it first, for example in psql: CREATE DATABASE ${env.DB_NAME};`,
    }),
  },
  {
    matches: (error) => error.code === '42P07',
    explain: () => ({
      problem: 'A table (or index) with this name already exists.',
      fix: 'The table may have been created manually or by another migration. Rename it, or drop the old table if it is not needed.',
    }),
  },
  {
    matches: (error) => error.code === '42P01',
    explain: () => ({
      problem: 'The query uses a table that does not exist.',
      fix: 'Run "npm run migrate" first, or check the table name / migration order (files run in filename order).',
    }),
  },
  {
    matches: (error) => error.code === '42703',
    explain: () => ({
      problem: 'The query uses a column that does not exist.',
      fix: 'Check the column name, or add the column with a new migration.',
    }),
  },
  {
    matches: (error) => error.code === '42601',
    explain: () => ({
      problem: 'SQL syntax error.',
      fix: 'Check the raw SQL (knex.raw) in the file.',
    }),
  },
  {
    matches: (error) => error.code === '23505',
    explain: () => ({
      problem: 'Duplicate value for a column that must be unique.',
      fix: 'The data already exists. Make the seed check before inserting, so it is safe to run more than once.',
    }),
  },
  {
    matches: (error) => error.code === '23503',
    explain: () => ({
      problem: 'Foreign key violation: the referenced row does not exist (or is still used).',
      fix: 'Insert the parent row first (seed files run in filename order: 01_..., 02_...).',
    }),
  },
  {
    matches: (error) => error.code === '23502',
    explain: () => ({
      problem: 'A required (NOT NULL) column was left empty.',
      fix: 'Fill in every required column in the insert.',
    }),
  },
  {
    matches: (error) => /migration directory is corrupt/i.test(error.message),
    explain: (error) => ({
      problem: 'A migration that already ran is missing from database/migrations.',
      fix: `Restore the deleted file (never delete or rename a migration that already ran). Details: ${error.message}`,
    }),
  },
  {
    matches: (error) => /must have both an up and down function/i.test(error.message),
    explain: () => ({
      problem: 'A migration file does not export both `up` and `down` functions.',
      fix: 'Every migration needs: export async function up(knex) {...} and export async function down(knex) {...}',
    }),
  },
  {
    matches: (error) => error instanceof SyntaxError || error.code === 'ERR_MODULE_NOT_FOUND',
    explain: (error) => ({
      problem: 'The file contains a JavaScript error and could not be loaded.',
      fix: `Fix the code in the file. Details: ${error.message}`,
    }),
  },
];

/**
 * Knex wraps some errors (e.g. seeds); the real PostgreSQL error is in `original`.
 */
function unwrapError(error) {
  return error.original ?? error;
}

/**
 * @returns {{ problem: string, fix: string, detail: string, isKnown: boolean }}
 */
export function explainDatabaseError(error) {
  const rootError = unwrapError(error);
  const knownError = KNOWN_ERRORS.find(({ matches }) => matches(rootError) || matches(error));
  const explanation = knownError
    ? knownError.explain(rootError)
    : { problem: 'Unexpected error.', fix: 'Read the detail below. The stack trace is shown when NODE_ENV=development.' };

  return { ...explanation, detail: rootError.message, isKnown: Boolean(knownError) };
}
