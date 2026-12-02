# `src/controllers/`

**Purpose:** handle the HTTP part of a request, and nothing else.

A controller does exactly three things:
1. read input from `req.validated` (already checked by the `validate` middleware)
2. call a service
3. send the response with `sendSuccess()`

```
route → middleware → CONTROLLER → service → repository → database
```

## Files

| File | Endpoints |
|---|---|
| `auth.controller.js` | register, login, refresh, logout, me |
| `user.controller.js` | list users |

## Rules

- **No database queries** (that is the repository's job).
- **No business rules** (that is the service's job).
- **No try/catch.** Express 5 forwards thrown errors to `middlewares/error-handler.js` automatically.
- Read input from `req.validated.body / params / query`, not `req.body`, so you always get clean, validated data.
- Always respond with `sendSuccess()` so every response has the same shape.

## Tutorial: add a controller

Example: `product.controller.js`.

```js
import * as productService from '../services/product.service.js';
import { sendSuccess } from '../utils/response.js';

export async function listProducts(req, res) {
  const { products, meta } = await productService.listProducts(req.validated.query);
  sendSuccess(res, { data: products, meta });
}

export async function getProduct(req, res) {
  const product = await productService.getProduct(req.validated.params.id);
  sendSuccess(res, { data: product });
}

export async function createProduct(req, res) {
  const product = await productService.createProduct(req.validated.body);
  sendSuccess(res, { statusCode: 201, message: 'Product created', data: product });
}
```

Next step: connect it to URLs in `src/routes/` (see that README).

## Common errors

| Symptom | Cause |
|---|---|
| `Cannot read properties of undefined (reading 'body')` on `req.validated` | The route has no `validate(...)` middleware. Add it in the route file. |
| Response never arrives (request hangs) | The function forgot to call `sendSuccess()` / `res...`. |
