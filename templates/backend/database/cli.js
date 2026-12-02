/**
 * Database command line tool (wraps Knex with clear output and error messages).
 *
 *   npm run migrate                  -> run all pending migrations
 *   npm run migrate:rollback         -> undo the last batch of migrations
 *   npm run migrate:rollback:all     -> undo ALL migrations
 *   npm run migrate:status           -> list completed / pending migrations
 *   npm run migrate:make <name>      -> create a new migration file
 *   npm run seed                     -> run all seed files
 *   npm run seed:make <name>         -> create a new seed file
 *
 * Every command prints the files it processed, and explains errors
 * (what went wrong + how to fix it) instead of showing a raw stack trace.
 */
import path from 'node:path';
import knex from 'knex';
import { env } from '../src/config/env.js';
import { knexConfig } from '../src/config/knexfile.js';
import { explainDatabaseError } from './explain-error.js';

const FILE_NAME_PATTERN = /^[a-z0-9_]+$/;
const FAILED_MIGRATION_PATTERN = /migration file "(.+?)" failed/;
const FAILED_SEED_PATTERN = /Error while executing "(.+?)" seed/;

// Knex reports the failing migration file through its logger. Capture it instead of printing it.
const capturedLog = { failedMigration: null };
const knexLogger = {
  warn(message) {
    const failedFile = String(message).match(FAILED_MIGRATION_PATTERN)?.[1];
    if (failedFile) capturedLog.failedMigration = failedFile;
  },
  error() {},
  debug() {},
  deprecate() {},
};

const db = knex({ ...knexConfig, log: knexLogger });

const print = {
  title: (text) => console.log(`\n▶ ${text}`),
  file: (symbol, fileName) => console.log(`  ${symbol} ${path.basename(fileName)}`),
  success: (text) => console.log(`\n✅ ${text}\n`),
  info: (text) => console.log(`\nℹ️  ${text}\n`),
};

// ===================== COMMANDS =====================

async function runMigrations() {
  print.title(`Running migrations on database "${env.DB_NAME}"...`);
  const [batchNumber, migratedFiles] = await db.migrate.latest();

  if (migratedFiles.length === 0) return print.info('Nothing to migrate. The database is already up to date.');
  migratedFiles.forEach((fileName) => print.file('✔', fileName));
  print.success(`Batch ${batchNumber}: ${migratedFiles.length} migration(s) completed.`);
}

async function rollbackMigrations({ isAll }) {
  print.title(isAll ? 'Rolling back ALL migrations...' : 'Rolling back the last batch...');
  const [batchNumber, rolledBackFiles] = await db.migrate.rollback(undefined, isAll);

  if (rolledBackFiles.length === 0) return print.info('Nothing to roll back.');
  rolledBackFiles.forEach((fileName) => print.file('↩', fileName));
  const batchLabel = isAll ? 'All batches' : `Batch ${batchNumber}`;
  print.success(`${batchLabel}: ${rolledBackFiles.length} migration(s) rolled back.`);
}

async function showMigrationStatus() {
  const [completedMigrations, pendingMigrations] = await db.migrate.list();

  print.title(`Migration status for database "${env.DB_NAME}"`);
  completedMigrations.forEach(({ name }) => print.file('✔ done   ', name));
  pendingMigrations.forEach(({ file }) => print.file('… pending', file));
  print.info(`${completedMigrations.length} completed, ${pendingMigrations.length} pending.`);
}

async function runSeeds() {
  print.title(`Running seeds on database "${env.DB_NAME}"...`);
  const [seededFiles] = await db.seed.run();

  if (seededFiles.length === 0) return print.info('No seed files found in database/seeds.');
  seededFiles.forEach((fileName) => print.file('✔', fileName));
  print.success(`${seededFiles.length} seed file(s) completed.`);
}

function getRequiredName(commandName) {
  const name = process.argv[3];
  if (!name) {
    throw new UsageError(`Please give a name, for example: npm run ${commandName} create_products_table`);
  }
  if (!FILE_NAME_PATTERN.test(name)) {
    throw new UsageError(`Name "${name}" is not valid. Use lowercase letters, numbers and underscores only (snake_case).`);
  }
  return name;
}

async function makeMigration() {
  const filePath = await db.migrate.make(getRequiredName('migrate:make'));
  print.success(`Migration created: database/migrations/${path.basename(filePath)}`);
}

async function makeSeed() {
  const filePath = await db.seed.make(getRequiredName('seed:make'));
  print.success(`Seed created: database/seeds/${path.basename(filePath)}`);
}

const COMMANDS = {
  migrate: runMigrations,
  rollback: () => rollbackMigrations({ isAll: process.argv.includes('--all') }),
  status: showMigrationStatus,
  make: makeMigration,
  seed: runSeeds,
  'seed:make': makeSeed,
};

// ===================== ERROR OUTPUT =====================

class UsageError extends Error {}

function findFailedFile(error) {
  return capturedLog.failedMigration ?? error.message.match(FAILED_SEED_PATTERN)?.[1] ?? null;
}

function printError(error) {
  if (error instanceof UsageError) {
    console.error(`\n❌ ${error.message}\n`);
    return;
  }

  const { problem, fix, detail, isKnown } = explainDatabaseError(error);
  const failedFile = findFailedFile(error);

  console.error('\n❌ Database command failed\n');
  if (failedFile) console.error(`   File    : ${path.basename(failedFile)}`);
  console.error(`   Problem : ${problem}`);
  console.error(`   Fix     : ${fix}`);
  console.error(`   Detail  : ${detail}`);
  if (capturedLog.failedMigration) {
    console.error('\n   Nothing was changed: the whole batch was rolled back.');
  }
  // Unknown errors: show the stack trace in development to help find the cause
  if (!isKnown && env.isDevelopment) console.error(`\n${error.stack}`);
  console.error('');
}

// ===================== MAIN =====================

async function main() {
  const commandName = process.argv[2];
  const command = COMMANDS[commandName];

  if (!command) {
    throw new UsageError(`Unknown command "${commandName}". Available: ${Object.keys(COMMANDS).join(', ')}`);
  }
  await command();
}

try {
  await main();
} catch (error) {
  printError(error);
  process.exitCode = 1;
} finally {
  await db.destroy();
}
