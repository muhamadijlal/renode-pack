# `src/errors/`

**Purpose:** error classes the app throws **on purpose**. Each class carries the right HTTP status code, so a service only has to `throw` and the error handler builds the response.

## Files

| File | What it does |
|---|---|
| `app-error.js` | `AppError` (base class) and one subclass per HTTP error. |

## Available errors

| Class | Status | Use when |
|---|---|---|
| `BadRequestError` | 400 | The request makes no sense (and it is not a validation problem) |
| `UnauthorizedError` | 401 | Not logged in / invalid or expired token |
| `ForbiddenError` | 403 | Logged in, but missing a permission |
| `NotFoundError` | 404 | The requested data does not exist |
| `ConflictError` | 409 | Duplicate data (e.g. email already registered) |
| `ValidationError` | 422 | Input is invalid (thrown by the `validate` middleware) |
| `TooManyRequestsError` | 429 | Rate limit reached |
| `AppError` | 500 (default) | Setup problems, e.g. a required seed has not been run |

Any error that is **not** an `AppError` (a bug, database down, ...) becomes a `500` with a generic message. Its details go to `storage/logs/error-*.log`, and in development the response also contains `debug.location`.

## Usage

```js
import { NotFoundError } from '../errors/app-error.js';

export async function getProduct(id) {
  const product = await productRepository.findProductById(id);
  if (!product) throw new NotFoundError('Product not found');
  return product;
}
```

Response:

```json
{ "success": false, "message": "Product not found" }
```

## Tutorial: add a new error class

Example: `PaymentRequiredError` (402).

```js
export class PaymentRequiredError extends AppError {
  constructor(message = 'Payment required') {
    super(message, 402);
  }
}
```

Use extra details (shown as `errors` in the response) when they help the client:

```js
throw new ForbiddenError(undefined, { missingPermissions: ['products.create'] });
```

## Rules

- Throw `Error` objects, never strings: `throw new NotFoundError(...)`, not `throw 'not found'`.
- Messages are for the API user: clear, short, no internal details (no SQL, no stack traces).
