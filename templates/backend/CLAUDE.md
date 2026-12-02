# Project rules (for Claude Code)

Express 5 + Knex (PostgreSQL) backend, JavaScript ESM. Code must be easy to read for a beginner developer: simple, consistent, with short English comments that explain *why*, not *what*. Every folder has a README.md with its rules and tutorials; read the relevant one before changing code in that folder.

## Structure & layers

Request flow: `routes → middlewares → controllers → services → repositories`. Each layer only calls the layer below it.

- `routes/`: URLs + middleware chain. Register new routers in `routes/index.js`.
- `validators/`: zod schemas for body/params/query, applied with `validate({ body, params, query })`.
- `controllers/`: HTTP only. Read input from `req.validated`, call a service, reply with `sendSuccess()`. No try/catch, no queries.
- `services/`: business logic. No `req`/`res`. On failure `throw` a class from `errors/app-error.js`.
- `repositories/`: Knex queries only. No business rules.
- `config/`: the only place that reads env (`config/env.js`). Never use `process.env` elsewhere. New variables go in `ENV_VARIABLES` (mark `required` / `isSecret`) and `.env.example`.
- `utils/`: small pure reusable helpers.
- `database/`: migrations, seeds, and `cli.js`. Never edit a migration that already ran; add a new one.

## Access control (Permission Based)

- Users have one role; roles have permissions (`roles`, `permissions`, `role_permissions`). Users get permissions ONLY through their role.
- Protect routes with `authenticate` + `authorize(PERMISSIONS.X)`. Never check `user.role` in code.
- New permission: add it to `constants/permissions.js` (+ description), assign it to roles in `database/seeds/01_roles_and_permissions.js`, and mirror it in `frontend/src/constants/permissions.js`.

## Conventions

- Files kebab-case + layer: `product.service.js`, `refresh-token.repository.js`.
- Functions camelCase, starting with a verb. `find*` may return `undefined`, `get*` returns a value or throws.
- Booleans start with `is/has/can`. Constants UPPER_SNAKE_CASE. Database columns snake_case.
- Maximum 3 parameters; use an object for more (`createUser({ name, email, roleId })`).
- Named exports only.
- Use `logger` from `config/logger.js`, never `console.log` in app code. Never log passwords or tokens.
- No magic numbers/strings: use named constants.
- All text (comments, messages, docs) in English.

## REQUIRED: unit tests for every new function

Whenever you create or change an exported function in `src/services/`, `src/utils/` or `src/middlewares/`, write its unit tests (Vitest). See `tests/unit/README.md`.

1. Test file mirrors `src/`: `src/services/product.service.js` → `tests/unit/services/product.service.test.js`.
2. One `describe` per function, one `it` per scenario. Titles describe the behaviour: `it('throws NotFoundError when the product does not exist', ...)`.
3. Cover the success path and every `throw` in the function.
4. Mock repositories/other services with `vi.mock('<path>')` and set results with `vi.mocked(repo.fn).mockResolvedValue(...)`.
5. Arrange → Act → Assert.
6. Before saying you are done, run `npm test` and make sure everything passes.

## New module order

migration → permissions (+ seed) → validator → repository → service (+ unit tests) → controller → routes → register in `routes/index.js`. The step-by-step tutorial for each part is in that folder's README.

## Commands

- `npm run dev`: start the server (auto restart)
- `npm test`: run all unit tests
- `npm run migrate`, `npm run migrate:rollback`, `npm run migrate:status`, `npm run migrate:make <name>`
- `npm run seed`, `npm run seed:make <name>`
