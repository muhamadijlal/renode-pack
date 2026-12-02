# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com), and this project follows [Semantic Versioning](https://semver.org).

## [2.0.0] - 2026-12-02

### ⚠️ Breaking changes

- **Access control is now permission based** (was role based). Routes use `authorize(PERMISSIONS.X)` instead of `authorize(ROLES.X)`. Users get permissions only through their role.
- **New database schema:** `roles`, `permissions`, `role_permissions` tables; `users.role` (text) replaced by `users.role_id` (foreign key). Migrations were reorganized.
- **`knexfile.js` moved** from the backend root to `src/config/knexfile.js`.
- **Database npm scripts** now run `database/cli.js` instead of the Knex CLI.
- **All text is now in English:** API messages, validation messages, log messages, UI text, CLI output, comments and docs.
- **Frontend:** `ProtectedRoute` takes `requiredPermissions` instead of `allowedRoles`; the admin page moved from `/admin/users` to `/users`; `constants/roles.js` replaced by `constants/permissions.js`.
- Removed the `test:watch` script.

### Added

- `database/cli.js`: migrate, rollback, status, make and seed commands that print every processed file.
- Clear database error messages with **File / Problem / Fix / Detail** (connection refused, wrong password, missing database, duplicate table, missing table, duplicate key, broken migration file, ...). A failed migration batch is fully rolled back and reported.
- ESM stubs for `migrate:make` and `seed:make`, plus name validation (snake_case).
- `.env` validation with **required** and **optional** variables: the app does not start while a required variable is missing or a value is invalid, and every problem is listed at once. Secret values are never printed. The example JWT secret is rejected in production.
- `.env.example` marks every variable `[required]` or `[optional]` with its default.
- Permission Based Access Control: `constants/permissions.js`, `permission.repository.js`, `role.repository.js`, `permission.service.js`, an idempotent roles & permissions seed, and `user.permissions` in login / refresh / `/me` responses.
- Frontend `hasPermissions()` helper; menus and routes are shown based on permissions.
- README in every backend folder (`config`, `constants`, `controllers`, `errors`, `middlewares`, `repositories`, `routes`, `services`, `utils`, `validators`, `database`, `tests/unit`, `storage`) with rules, tutorials and common errors, and a recap in the root README.
- Unit tests for `authorize` middleware and `permission.service` (34 tests in total).
- `renode-pack --version`.
- This changelog.

## [1.0.0] - 2026-12-02

### Added

- CLI to create a backend, frontend, or both (`--backend`, `--frontend`, `--both`, `--install`).
- Backend: Express 5, Knex + PostgreSQL, JWT access token + refresh token rotation (httpOnly cookie), role based access control, zod validation, centralized error handling with `debug.location` in development, daily rotating logs, rate limiting, CORS, helmet, migrations & seeds, unit tests with Vitest.
- Frontend: React 19, Vite, React Router, Redux Toolkit, axios with automatic token refresh, Tailwind CSS.

[2.0.0]: https://github.com/muhamadijlal/renode-pack/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/muhamadijlal/renode-pack/releases/tag/v1.0.0
