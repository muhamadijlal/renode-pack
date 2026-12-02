# `src/repositories/`

**Purpose:** talk to the database. A repository contains **queries only**, written with the Knex query builder.

```
service → REPOSITORY → database
```

## Files

| File | Table(s) |
|---|---|
| `user.repository.js` | `users` (joined with `roles` to return the role name) |
| `role.repository.js` | `roles` |
| `permission.repository.js` | `users → role_permissions → permissions` (a user's permission names) |
| `refresh-token.repository.js` | `refresh_tokens` |

## Rules

- **No business rules** ("email already exists?" belongs in a service).
- Know nothing about HTTP (`req`, `res`).
- Never return `password_hash` unless it is truly needed (only `findUserByEmail`, for login).
- Naming: `find*` may return `undefined`, `create*`, `update*`, `delete*`, `count*`.

## Knex cheat sheet

| Goal | Knex |
|---|---|
| One row | `db('products').where({ id }).first()` |
| Many rows | `db('products').where('price', '>', 1000).orderBy('name')` |
| Pick columns | `db('products').select('id', 'name')` |
| Insert & return | `db('products').insert(data).returning('*')` |
| Update | `db('products').where({ id }).update(data)` |
| Delete | `db('products').where({ id }).delete()` |
| Count | `db('products').count({ total: '*' }).first()` |
| Join | `db('users').join('roles', 'roles.id', 'users.role_id')` |
| Array of one column | `db('permissions').pluck('name')` |
| Pagination | `.limit(perPage).offset((page - 1) * perPage)` |
| Transaction | `await db.transaction(async (trx) => { await trx('a').insert(...); await trx('b').insert(...); })` |

Docs: https://knexjs.org/guide/query-builder.html

## Tutorial: add a repository

Example: `product.repository.js` (the table must exist first, see `database/README.md`).

```js
import { db } from '../config/database.js';

const TABLE = 'products';

export function findProductById(id) {
  return db(TABLE).where({ id }).first();
}

export function findProductByName(name) {
  return db(TABLE).where({ name }).first();
}

export function findManyProducts({ limit, offset }) {
  return db(TABLE).orderBy('id', 'desc').limit(limit).offset(offset);
}

export async function countProducts() {
  const { total } = await db(TABLE).count({ total: '*' }).first();
  return Number(total);
}

export async function createProduct({ name, price }) {
  const [product] = await db(TABLE).insert({ name, price }).returning('*');
  return product;
}
```

## Common errors

| Error | Fix |
|---|---|
| `relation "products" does not exist` | The table is missing: run `npm run migrate` |
| `column "x" does not exist` | Wrong column name, or add the column with a new migration |
| `count` returns a string like `"25"` | PostgreSQL returns counts as strings: wrap with `Number(...)` |

In development, a failing query's 500 response includes `debug.location`, pointing to the repository line that ran it.
