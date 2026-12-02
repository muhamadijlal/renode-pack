/**
 * The ONLY place that reads the .env file.
 *
 * Other files must not use process.env directly. Import from here instead:
 *   import { env } from '../config/env.js';
 *   env.APP_PORT
 *
 * Every variable is either:
 *   - required : the app refuses to start when it is missing or empty
 *   - optional : uses its default value when missing or empty
 * When something is wrong, the app stops BEFORE starting the server and lists every problem.
 */
import { existsSync } from 'node:fs';
import { z } from 'zod';

// Friendlier messages than zod's defaults
const positiveInteger = () => z.coerce.number({ error: 'must be a number' }).int('must be a whole number').positive('must be greater than 0');
const oneOf = (values) => z.enum(values, { error: `must be one of: ${values.join(', ')}` });

const ENV_FILE = '.env';
const JWT_SECRET_PLACEHOLDER = 'change-me-to-a-long-random-string';
const JWT_SECRET_MIN_LENGTH = 32;

// Built-in Node.js feature (>= 20.12), no dotenv needed.
// Values already set in the environment (e.g. by the hosting provider) are NOT overwritten.
const hasEnvFile = existsSync(ENV_FILE);
if (hasEnvFile) process.loadEnvFile(ENV_FILE);

const ENV_VARIABLES = {
  // App
  NODE_ENV: { schema: oneOf(['development', 'production', 'test']), default: 'development', hint: 'development | production | test' },
  APP_NAME: { schema: z.string(), default: 'renode-pack-api' },
  APP_PORT: { schema: positiveInteger(), default: 3000, hint: 'a port number, e.g. 3000' },

  // Database
  DB_HOST: { required: true, schema: z.string(), hint: 'database host, e.g. 127.0.0.1' },
  DB_PORT: { schema: positiveInteger(), default: 5432 },
  DB_USER: { required: true, schema: z.string(), hint: 'database user, e.g. postgres' },
  DB_PASSWORD: { required: true, allowEmpty: true, isSecret: true, schema: z.string(), hint: 'database password (the line must exist, the value may be empty)' },
  DB_NAME: { required: true, schema: z.string(), hint: 'database name, e.g. renode_db' },

  // Auth
  JWT_ACCESS_SECRET: {
    required: true,
    isSecret: true,
    schema: z.string().min(JWT_SECRET_MIN_LENGTH, `must be at least ${JWT_SECRET_MIN_LENGTH} characters`),
    hint: `random string, at least ${JWT_SECRET_MIN_LENGTH} characters`,
  },
  JWT_ACCESS_EXPIRES_IN: { schema: z.string(), default: '15m' },
  REFRESH_TOKEN_EXPIRES_DAYS: { schema: positiveInteger(), default: 7 },

  // CORS
  CORS_ORIGINS: { schema: z.string(), default: 'http://localhost:5173' },

  // Rate limit
  RATE_LIMIT_WINDOW_MINUTES: { schema: positiveInteger(), default: 15 },
  RATE_LIMIT_MAX_REQUESTS: { schema: positiveInteger(), default: 100 },
  AUTH_RATE_LIMIT_MAX_REQUESTS: { schema: positiveInteger(), default: 10 },

  // Logging
  LOG_LEVEL: { schema: oneOf(['error', 'warn', 'info', 'debug']), default: 'info', hint: 'error | warn | info | debug' },
  LOG_RETENTION_DAYS: { schema: positiveInteger(), default: 14 },
};

function readVariables() {
  const values = {};
  const missing = [];
  const invalid = [];

  for (const [name, rule] of Object.entries(ENV_VARIABLES)) {
    const rawValue = process.env[name];
    const isEmpty = rawValue === undefined || (!rule.allowEmpty && rawValue.trim() === '');

    if (isEmpty) {
      if (rule.required) missing.push({ name, hint: rule.hint });
      else values[name] = rule.default;
      continue;
    }

    const result = rule.schema.safeParse(rawValue.trim());
    if (result.success) values[name] = result.data;
    // Never print secret values (passwords, keys) to the terminal
    else invalid.push({ name, hint: rule.hint, message: result.error.issues[0].message, rawValue: rule.isSecret ? undefined : rawValue });
  }

  const isUsingPlaceholderSecret = values.JWT_ACCESS_SECRET === JWT_SECRET_PLACEHOLDER;
  if (values.NODE_ENV === 'production' && isUsingPlaceholderSecret) {
    invalid.push({ name: 'JWT_ACCESS_SECRET', message: 'still uses the example value, change it in production' });
  }

  return { values, missing, invalid };
}

function printProblemsAndExit({ missing, invalid }) {
  const nameWidth = Math.max(...[...missing, ...invalid].map(({ name }) => name.length));
  const line = (name, text) => console.error(`     - ${name.padEnd(nameWidth)}  ${text}`);

  console.error('\n❌ Cannot start: the .env configuration has problems.\n');
  if (!hasEnvFile) {
    console.error(`   No ${ENV_FILE} file found. Create one from the example:  cp .env.example .env\n`);
  }
  if (missing.length > 0) {
    console.error('   Missing required variables:');
    missing.forEach(({ name, hint }) => line(name, hint ?? ''));
    console.error('');
  }
  if (invalid.length > 0) {
    console.error('   Invalid values:');
    invalid.forEach(({ name, message, rawValue, hint }) => {
      const received = rawValue === undefined ? '' : ` (got "${rawValue}")`;
      line(name, `${message}${received}`);
    });
    console.error('');
  }
  console.error('   Optional variables can be left empty: they use their default value.');
  console.error('   See .env.example for every variable.\n');
  process.exit(1);
}

const { values, missing, invalid } = readVariables();
if (missing.length > 0 || invalid.length > 0) printProblemsAndExit({ missing, invalid });

export const env = Object.freeze({
  ...values,
  isDevelopment: values.NODE_ENV === 'development',
  isProduction: values.NODE_ENV === 'production',
  isTest: values.NODE_ENV === 'test',
  corsOrigins: values.CORS_ORIGINS.split(',').map((origin) => origin.trim()),
});
