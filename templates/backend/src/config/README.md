# `src/config/`

**Purpose:** every piece of configuration lives here, read once and reused everywhere. If a setting comes from `.env`, it is read in this folder and nowhere else.

## Files

| File | What it does |
|---|---|
| `env.js` | Reads and validates `.env`. Stops the app with a clear list of problems when a required variable is missing or a value is invalid. |
| `knexfile.js` | Knex settings: database connection, and where migrations, seeds and stubs live. |
| `database.js` | Creates the shared Knex instance `db` used by repositories. |
| `logger.js` | Winston logger with daily rotating files in `storage/logs/`. |
| `cors.js` | Which frontend origins may call the API (from `CORS_ORIGINS`). |
| `rate-limit.js` | `globalRateLimiter` (all `/api` routes) and `authRateLimiter` (login/register). |

## Rules

- **Never use `process.env` outside `env.js`.** Import `env` instead: `import { env } from '../config/env.js'`.
- Config files contain settings, not business logic.
- Secrets (passwords, keys) are never logged or printed.

## Tutorial: add a new environment variable

Example: `MAIL_FROM` (optional) and `MAIL_API_KEY` (required, secret).

1. Add them to `ENV_VARIABLES` in `env.js`:
   ```js
   MAIL_FROM: { schema: z.string(), default: 'noreply@example.com' },
   MAIL_API_KEY: { required: true, isSecret: true, schema: z.string(), hint: 'API key from your mail provider' },
   ```
   - `required: true` → the app refuses to start without it
   - no `required` → optional, `default` is used when empty
   - `isSecret: true` → its value is never printed in error messages
2. Document them in `.env.example`, marked `[required]` or `[optional]`.
3. Use them: `env.MAIL_FROM`.

## Tutorial: use the logger

```js
import { logger } from '../config/logger.js';

logger.info('Order created', { orderId: order.id });
logger.warn('Stock is low', { productId });
logger.error('Payment failed', { orderId, reason: error.message });
```

## Common errors

| Message | Fix |
|---|---|
| `❌ Cannot start: the .env configuration has problems.` | Read the list below the message: it names every missing or invalid variable. |
| `No .env file found` | `cp .env.example .env`, then fill in the values. |
| `JWT_ACCESS_SECRET must be at least 32 characters` | Generate one: `node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"` |
| `Origin http://... is not allowed by CORS` | Add the frontend URL to `CORS_ORIGINS` (comma-separated). |
