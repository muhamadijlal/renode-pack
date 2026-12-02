# `src/validators/`

**Purpose:** rules for request input, written with [zod](https://zod.dev). The `validate` middleware applies them before the controller runs, so controllers and services always receive clean data.

## Files

| File | Schemas |
|---|---|
| `auth.validator.js` | `registerSchema`, `loginSchema` |
| `common.validator.js` | `paginationSchema` (`page`, `perPage`), `idParamSchema` (`:id`) — reused by many modules |

## How it works

```js
router.post('/', validate({ body: createProductSchema }), productController.createProduct);
```

- Valid → cleaned data (trimmed, converted, defaults filled) is in `req.validated.body`.
- Invalid → automatic `422` response:
  ```json
  { "success": false, "message": "The submitted data is invalid",
    "errors": [{ "field": "price", "message": "Price must be at least 0" }] }
  ```

You can validate `body`, `params` and `query` at once: `validate({ params: idParamSchema, body: updateProductSchema })`.

## Tutorial: add a validator

Example: `product.validator.js`.

```js
import { z } from 'zod';

const NAME_MAX_LENGTH = 100;

export const createProductSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(NAME_MAX_LENGTH),
  price: z.number({ error: 'Price must be a number' }).min(0, 'Price must be at least 0'),
  description: z.string().trim().optional(),
});

// For PATCH: every field becomes optional
export const updateProductSchema = createProductSchema.partial();
```

## zod cheat sheet

| Rule | zod |
|---|---|
| Required text | `z.string().trim().min(1, 'X is required')` |
| Email | `z.email('Invalid email format')` |
| Optional | `.optional()` |
| Default value | `.default(10)` |
| Number from query string (`?page=2`) | `z.coerce.number().int().min(1)` |
| One of a list | `z.enum(['draft', 'published'])` |
| Boolean from query string | `z.coerce.boolean()` |
| Array | `z.array(z.string()).min(1)` |
| Date | `z.coerce.date()` |

## Rules

- Validate **every** input coming from outside (body, params, query).
- Write error messages for the API user: `'Price must be at least 0'`, not `'Invalid'`.
- Reuse common schemas from `common.validator.js` instead of rewriting them.
