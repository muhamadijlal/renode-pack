# `database/`

**Purpose:** everything that shapes the database: migrations (table structure), seeds (initial data), and the command line tool that runs them.

## Contents

| Path | What it is |
|---|---|
| `migrations/` | Table structure changes, run in filename order |
| `seeds/` | Initial / sample data, run in filename order |
| `stubs/` | Templates used by `migrate:make` and `seed:make` |
| `cli.js` | Runs the commands below with clear output |
| `explain-error.js` | Turns database errors into "Problem / Fix" messages |

## Commands

| Command | What it does |
|---|---|
| `npm run migrate` | Run all pending migrations |
| `npm run migrate:rollback` | Undo the last batch |
| `npm run migrate:rollback:all` | Undo every migration |
| `npm run migrate:status` | List done / pending migrations |
| `npm run migrate:make <name>` | Create a migration file |
| `npm run seed` | Run all seed files |
| `npm run seed:make <name>` | Create a seed file |

Every command prints the files it processed:

```
▶ Running migrations on database "renode_db"...
  ✔ 20260101000001_create_roles_table.js
  ✔ 20260101000002_create_permissions_table.js

✅ Batch 1: 2 migration(s) completed.
```

When something fails, you get the file, the problem and how to fix it:

```
❌ Database command failed

   File    : 20261202093000_create_products_table.js
   Problem : A table (or index) with this name already exists.
   Fix     : The table may have been created manually or by another migration. ...
   Detail  : relation "products" already exists

   Nothing was changed: the whole batch was rolled back.
```

## Current tables

```
roles ──< role_permissions >── permissions
  │
  └──< users ──< refresh_tokens
```

## Tutorial: add a table

1. `npm run migrate:make create_products_table`
2. Edit the new file in `migrations/`:
   ```js
   export async function up(knex) {
     await knex.schema.createTable('products', (table) => {
       table.increments('id').primary();
       table.string('name', 100).notNullable().unique();
       table.integer('price').notNullable().defaultTo(0);
       table.text('description').nullable();
       table.timestamps(true, true); // created_at, updated_at
     });
   }

   export async function down(knex) {
     await knex.schema.dropTableIfExists('products');
   }
   ```
3. `npm run migrate`

## Tutorial: add a column to an existing table

Never edit a migration that already ran. Create a new one:

```bash
npm run migrate:make add_stock_to_products
```

```js
export async function up(knex) {
  await knex.schema.alterTable('products', (table) => {
    table.integer('stock').notNullable().defaultTo(0);
  });
}

export async function down(knex) {
  await knex.schema.alterTable('products', (table) => {
    table.dropColumn('stock');
  });
}
```

## Tutorial: add seed data

1. `npm run seed:make 03_products` (the number keeps the order: roles → admin → products)
2. Make it safe to run twice:
   ```js
   export async function seed(knex) {
     await knex('products')
       .insert([{ name: 'Coffee', price: 15000 }, { name: 'Tea', price: 10000 }])
       .onConflict('name')
       .ignore();
   }
   ```
3. `npm run seed`

## Rules

- **Never edit or delete a migration that already ran** (locally or in production). Add a new migration instead.
- `down` must undo exactly what `up` does.
- Seeds must be safe to run more than once.
- Migration names are snake_case and describe the change: `create_products_table`, `add_stock_to_products`.

## Common errors

| Problem | Fix |
|---|---|
| `Database "x" does not exist` | `CREATE DATABASE x;` in psql |
| `Cannot connect to PostgreSQL` | Start PostgreSQL, check `DB_HOST` / `DB_PORT` |
| `Login failed ... (wrong password)` | Check `DB_USER` / `DB_PASSWORD` |
| `The query uses a table that does not exist` (during seed) | Run `npm run migrate` before `npm run seed` |
| `A migration that already ran is missing` | Restore the deleted migration file |
