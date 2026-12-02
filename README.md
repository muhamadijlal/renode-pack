# renode-pack

**Re**act + **Node** starter **pack**: create a backend, a frontend, or both, with one command.

| Part | Stack |
|---|---|
| **Backend** | Express 5, Knex (PostgreSQL), JWT + refresh token rotation, **Permission Based Access Control**, zod validation, centralized error handling, daily rotating logs (winston), rate limiting, CORS, helmet, migrations & seeds with clear error messages, `.env` validation, unit tests (Vitest) |
| **Frontend** | React 19, Vite, React Router, Redux Toolkit, axios (interceptors + automatic token refresh), Tailwind CSS, permission-aware routes and menus |

Current version: see [CHANGELOG.md](CHANGELOG.md) or run `npx renode-pack --version`.

## Usage

```bash
# Interactive: asks for the project name and what to create
npx github:muhamadijlal/renode-pack my-app

# Or choose directly
npx github:muhamadijlal/renode-pack my-app --both       # backend + frontend
npx github:muhamadijlal/renode-pack my-app --backend    # backend only
npx github:muhamadijlal/renode-pack my-app --frontend   # frontend only

# Add --install to run npm install right away
npx github:muhamadijlal/renode-pack my-app --both --install
```

Once published to npm, the command becomes `npx renode-pack my-app`.

Result:

```
--both                    --backend / --frontend
my-app/                   my-app/
├── backend/              ├── src/
└── frontend/             └── ...  (files directly in the project folder)
```

The CLI creates `.env` from `.env.example` and fills `JWT_ACCESS_SECRET` with a random value.

Then, for the backend:

```bash
cd my-app/backend
# set DB_* in .env and create the database first: CREATE DATABASE renode_db;
npm run migrate
npm run seed        # admin@example.com / admin12345
npm run dev
```

## Documentation recap

Every backend folder has its own README with: purpose, files, rules, a step-by-step tutorial (all using the same "products" example, so they connect), and common errors.

### Backend (`templates/backend/`)

| Folder | In one sentence | Tutorial inside |
|---|---|---|
| [`src/config/`](templates/backend/src/config/README.md) | Reads and validates `.env`; database, logger, CORS and rate limit settings | Add an environment variable, use the logger |
| [`src/constants/`](templates/backend/src/constants/README.md) | Permission and role names; explains how access control works | Add a permission, add a role |
| [`src/routes/`](templates/backend/src/routes/README.md) | Maps URLs to middleware + controllers | Add routes for a new module |
| [`src/middlewares/`](templates/backend/src/middlewares/README.md) | authenticate, authorize (permissions), validate, logging, errors | Write a middleware |
| [`src/validators/`](templates/backend/src/validators/README.md) | Input rules with zod (+ cheat sheet) | Add a validator |
| [`src/controllers/`](templates/backend/src/controllers/README.md) | HTTP only: input → service → response | Add a controller |
| [`src/services/`](templates/backend/src/services/README.md) | Business logic, throws errors when rules break | Add a service |
| [`src/repositories/`](templates/backend/src/repositories/README.md) | Knex queries only (+ cheat sheet) | Add a repository |
| [`src/errors/`](templates/backend/src/errors/README.md) | Error classes with HTTP status codes | Add an error class |
| [`src/utils/`](templates/backend/src/utils/README.md) | Small reusable helpers: tokens, passwords, cookies, responses | Add a util (with its test) |
| [`database/`](templates/backend/database/README.md) | Migrations, seeds, and the CLI that runs them | Add a table, add a column, add seed data |
| [`tests/unit/`](templates/backend/tests/unit/README.md) | Unit tests mirroring `src/` (+ Vitest cheat sheet) | Test a service |
| [`storage/`](templates/backend/storage/README.md) | Files written at runtime: daily logs | Find an error in the logs |

Start with the [backend README](templates/backend/README.md): quick start, request flow, a "new module" checklist, and a "where to look when something breaks" table.

### Frontend (`templates/frontend/`)

The [frontend README](templates/frontend/README.md) covers the folder structure, data flow, permissions in the UI, Redux Toolkit (with a new-slice tutorial), how login works, and common errors.

## Highlights

**`.env` validation**: the app refuses to start until every required variable is set, and lists all problems at once (secret values are never printed):

```
❌ Cannot start: the .env configuration has problems.

   Missing required variables:
     - DB_NAME            database name, e.g. renode_db

   Invalid values:
     - APP_PORT           must be a number (got "abc")
```

**Migrations & seeds**: each processed file is printed, and errors explain the problem and the fix:

```
▶ Running migrations on database "renode_db"...
  ✔ 20260101000001_create_roles_table.js
  ✔ 20260101000002_create_permissions_table.js

❌ Database command failed
   Problem : Database "renode_db" does not exist.
   Fix     : Create it first, for example in psql: CREATE DATABASE renode_db;
```

**Permission Based Access Control**: users get permissions through their role; routes check permissions (`authorize(PERMISSIONS.USERS_READ)`); changes in the database apply immediately.

## Versioning

This project follows [Semantic Versioning](https://semver.org): `MAJOR.MINOR.PATCH`.

- **MAJOR**: breaking changes (projects generated from an older version need manual changes)
- **MINOR**: new features, backwards compatible
- **PATCH**: bug fixes

Every release is listed in [CHANGELOG.md](CHANGELOG.md) and tagged in git (`v2.0.0`). To release:

```bash
# 1. update "version" in package.json and add a section to CHANGELOG.md
git commit -am "chore(release): v2.1.0"
git tag v2.1.0
git push && git push --tags
```

## Repository structure

```
renode-pack/
├── bin/index.js          # the CLI (no dependencies)
├── templates/
│   ├── backend/          # backend template
│   └── frontend/         # frontend template
├── CHANGELOG.md
└── package.json
```

To change a template, edit the files in `templates/`. Inside templates, `.gitignore` is stored as `_gitignore` because npm drops `.gitignore` files when publishing; the CLI renames it back.

## Publishing to npm (optional)

```bash
npm login
npm publish
```

If the name `renode-pack` is taken by then, use a scoped name in `package.json` (e.g. `@muhamadijlal/renode-pack`) and publish with `npm publish --access public`.
