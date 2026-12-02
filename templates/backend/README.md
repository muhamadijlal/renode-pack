# Backend: Express + Knex + JWT + Permission Based Access Control

REST API with authentication (register, login, refresh token), permission based access control, centralized error handling, daily log files, migrations with clear error messages, rate limiting and unit tests.

## Quick start

Requires **Node.js 22.12+** and **PostgreSQL**.

```bash
npm install
# 1. Create an empty database, e.g. in psql:  CREATE DATABASE renode_db;
# 2. Fill in .env (copy from .env.example if it does not exist)
npm run migrate      # create the tables
npm run seed         # roles, permissions and an admin: admin@example.com / admin12345
npm run dev          # http://localhost:3000
```

If `.env` is missing a required value, the app does not start and lists exactly what to fix.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Start the server, restart on file changes |
| `npm start` | Start the server (production) |
| `npm test` | Run all unit tests |
| `npm run migrate` | Run pending migrations (prints each file) |
| `npm run migrate:rollback` | Undo the last batch |
| `npm run migrate:rollback:all` | Undo all migrations |
| `npm run migrate:status` | List done / pending migrations |
| `npm run migrate:make <name>` | Create a migration file |
| `npm run seed` | Run seed files (prints each file) |
| `npm run seed:make <name>` | Create a seed file |

## Folder guide

Every folder has its own README explaining what it is for, its rules, a step-by-step tutorial and common errors.

| Folder | Purpose | Read |
|---|---|---|
| `src/config/` | Settings: `.env` validation, database, logger, CORS, rate limit | [README](src/config/README.md) |
| `src/constants/` | Fixed values: permission and role names | [README](src/constants/README.md) |
| `src/routes/` | URLs + middleware chain + controller | [README](src/routes/README.md) |
| `src/middlewares/` | authenticate, authorize (permissions), validate, error handler | [README](src/middlewares/README.md) |
| `src/validators/` | Input rules (zod) | [README](src/validators/README.md) |
| `src/controllers/` | HTTP only: read input, call a service, respond | [README](src/controllers/README.md) |
| `src/services/` | Business logic | [README](src/services/README.md) |
| `src/repositories/` | Database queries (Knex) | [README](src/repositories/README.md) |
| `src/errors/` | Error classes with HTTP status codes | [README](src/errors/README.md) |
| `src/utils/` | Small reusable helpers (tokens, passwords, cookies, responses) | [README](src/utils/README.md) |
| `database/` | Migrations, seeds, and the database CLI | [README](database/README.md) |
| `tests/unit/` | Unit tests (Vitest), mirroring `src/` | [README](tests/unit/README.md) |
| `storage/` | Files written at runtime (daily logs) | [README](storage/README.md) |

Other files: `src/app.js` (builds the Express app), `src/server.js` (checks the database, starts the server), `CLAUDE.md` (project rules for Claude Code).

## How a request flows

```
Request
  → app.js        helmet, cors, json, request log, rate limit
  → routes/       which URL, which middleware
  → middlewares/  authenticate → authorize(permission) → validate
  → controllers/  read input, call the service, send the response
  → services/     business rules, throw an error when a rule is broken
  → repositories/ database queries
  ← any thrown error ends in middlewares/error-handler.js
```

**Each layer only calls the layer below it.** Controllers never query the database; repositories never touch `req`/`res`.

## Access control (permissions)

```
users.role_id ──► roles ──► role_permissions ──► permissions
```

- Each user has one role; a role has many permissions; users get permissions **only through their role**.
- Routes check **permissions**, never roles: `authorize(PERMISSIONS.USERS_READ)`.
- Permissions are read from the database on every request, so changes apply immediately.
- Login, refresh and `/me` return `user.permissions` so the frontend can show/hide UI.
- Seeded roles: `admin` (all permissions), `user` (none).

To add a permission or role, see [src/constants/README.md](src/constants/README.md).

## Add a new module (checklist)

Example: products. Each step links to the tutorial.

1. Table → `npm run migrate:make create_products_table` ([database](database/README.md#tutorial-add-a-table))
2. Permissions → `PRODUCTS_READ`, `PRODUCTS_CREATE` + seed ([constants](src/constants/README.md#tutorial-add-a-new-permission))
3. Validator → `product.validator.js` ([validators](src/validators/README.md#tutorial-add-a-validator))
4. Repository → `product.repository.js` ([repositories](src/repositories/README.md#tutorial-add-a-repository))
5. Service → `product.service.js` ([services](src/services/README.md#tutorial-add-a-service))
6. Unit tests → `tests/unit/services/product.service.test.js` ([tests](tests/unit/README.md#tutorial-test-a-service))
7. Controller → `product.controller.js` ([controllers](src/controllers/README.md#tutorial-add-a-controller))
8. Routes → `product.routes.js` + register in `routes/index.js` ([routes](src/routes/README.md#tutorial-add-routes-for-a-new-module))
9. `npm run migrate && npm run seed && npm test`

## When something breaks, where to look

In development, a 500 response contains `debug.location` (the file and line that failed). Every error is also written to `storage/logs/error-YYYY-MM-DD.log`.

| Symptom | Likely cause | Look at |
|---|---|---|
| `❌ Cannot start: the .env configuration has problems` | Missing/invalid variable | The list in the message, `.env`, `src/config/env.js` |
| `❌ Database command failed` | Migration/seed problem | The `File`, `Problem` and `Fix` lines in the message |
| `Cannot connect to the database` (on start) | PostgreSQL down / wrong DB_* | `.env` DATABASE section |
| `relation "x" does not exist` | Migrations not run / wrong table name | `npm run migrate`, then `src/repositories/` |
| 422 `The submitted data is invalid` | Input breaks a rule | `src/validators/` |
| 401 `Please log in first` / `Token has expired` | Missing or expired access token | Frontend / call `POST /api/auth/refresh` |
| 403 with `missingPermissions` | The role lacks a permission | `database/seeds/01_roles_and_permissions.js`, then `npm run seed` |
| 403 `Origin ... is not allowed by CORS` | Frontend URL not allowed | `CORS_ORIGINS` in `.env` |
| 404 `Endpoint ... not found` | Wrong URL / router not registered | `src/routes/index.js` |
| 409 `Email is already registered` | Business rule | `src/services/` |
| 429 Too many requests | Rate limit | `RATE_LIMIT_*` in `.env` |
| 500 with `debug.location` | Bug | The file and line in `debug.location` |

## Endpoints

| Method | URL | Access | Notes |
|---|---|---|---|
| GET | `/api/health` | Public | Server is up |
| POST | `/api/auth/register` | Public | `{ name, email, password }` → role `user` |
| POST | `/api/auth/login` | Public | `{ email, password }` → `accessToken` + refresh cookie + `user.permissions` |
| POST | `/api/auth/refresh` | Cookie | New access token (refresh token rotation) |
| POST | `/api/auth/logout` | Cookie | Ends the session |
| GET | `/api/auth/me` | Logged in | Current user with permissions |
| GET | `/api/users?page=1&perPage=10` | `users.read` | List users |

Every response has the same shape:

```json
{ "success": true, "message": "OK", "data": {}, "meta": {} }
{ "success": false, "message": "The submitted data is invalid", "errors": [{ "field": "email", "message": "..." }] }
```

## Conventions

| Thing | Rule | Example |
|---|---|---|
| Files | kebab-case + layer | `user.service.js`, `refresh-token.repository.js` |
| Functions | camelCase, start with a verb | `findUserByEmail`, `createUser` |
| `find*` | may return `undefined` | `findUserById` |
| `get*` | returns a value or throws | `getProfile` |
| Booleans | `is/has/can` prefix | `isPasswordMatch`, `hasAccess` |
| Constants | UPPER_SNAKE_CASE | `SALT_ROUNDS`, `PERMISSIONS.USERS_READ` |
| Database columns | snake_case | `password_hash`, `role_id` |
| Permissions | `<resource>.<action>` | `users.read`, `products.create` |

## Working with Claude Code

`CLAUDE.md` holds the project rules: layers, naming, permission checks, and **unit tests are required for every new function**. Claude Code reads it automatically.
