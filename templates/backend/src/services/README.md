# `src/services/`

**Purpose:** the business logic, the "rules" of the app. Services decide what is allowed and what happens, then use repositories to read/write data.

```
controller → SERVICE → repository
```

## Files

| File | What it does |
|---|---|
| `auth.service.js` | Register, login, refresh token rotation, logout, profile (with permissions) |
| `user.service.js` | List users with pagination |
| `permission.service.js` | Get a user's permissions (used by the `authorize` middleware) |

## Rules

- Know nothing about HTTP: no `req`, no `res`, no status codes. Receive plain values, return plain values.
- When a rule is broken, `throw` an error from `src/errors/` (`NotFoundError`, `ConflictError`, ...).
- Call repositories for data, never `db(...)` directly.
- Every exported function needs unit tests in `tests/unit/services/` (see `tests/unit/README.md`).
- Run independent calls in parallel: `await Promise.all([a(), b()])`.

## Tutorial: add a service

Example: `product.service.js`.

```js
import { ConflictError, NotFoundError } from '../errors/app-error.js';
import * as productRepository from '../repositories/product.repository.js';

export async function listProducts({ page, perPage }) {
  const [products, total] = await Promise.all([
    productRepository.findManyProducts({ limit: perPage, offset: (page - 1) * perPage }),
    productRepository.countProducts(),
  ]);
  return { products, meta: { page, perPage, total, totalPages: Math.ceil(total / perPage) } };
}

/**
 * @throws {NotFoundError}
 */
export async function getProduct(id) {
  const product = await productRepository.findProductById(id);
  if (!product) throw new NotFoundError('Product not found');
  return product;
}

/**
 * @throws {ConflictError} when the name is already used
 */
export async function createProduct({ name, price }) {
  const existingProduct = await productRepository.findProductByName(name);
  if (existingProduct) throw new ConflictError('Product name is already used');
  return productRepository.createProduct({ name, price });
}
```

Then write its tests: `tests/unit/services/product.service.test.js`.

## Naming

- `get*` must return a value or throw (`getProduct` → `NotFoundError`).
- `find*` may return `undefined` (repositories use this).
- `list*` for paginated lists, `create*`, `update*`, `delete*` for changes.
