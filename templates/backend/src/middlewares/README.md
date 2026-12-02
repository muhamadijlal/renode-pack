# `src/middlewares/`

**Purpose:** functions that run **between** receiving a request and the controller. They check, block, or prepare the request.

```
request → authenticate → authorize → validate → controller
```

## Files

| File | What it does |
|---|---|
| `authenticate.js` | **Who are you?** Checks `Authorization: Bearer <token>` and sets `req.user = { id }`. |
| `authorize.js` | **What may you do?** Checks the user's role has ALL the given permissions. Use after `authenticate`. |
| `validate.js` | Checks `body`, `params`, `query` with zod schemas. Valid data goes to `req.validated`. |
| `request-logger.js` | Logs every request: method, URL, status, duration. |
| `not-found.js` | Sends 404 when no route matches. |
| `error-handler.js` | Turns every thrown error into a JSON response. Always registered last in `app.js`. |

## Usage in a route

```js
router.post(
  '/',
  authenticate,                              // 401 if not logged in
  authorize(PERMISSIONS.PRODUCTS_CREATE),    // 403 if the role lacks the permission
  validate({ body: createProductSchema }),   // 422 if the input is invalid
  productController.createProduct,
);
```

- `authorize(A, B)` requires **both** A and B.
- Permissions are read from the database on every request, so changing a role's permissions applies immediately (no re-login needed).
- A 403 response lists what is missing:
  ```json
  { "success": false, "message": "You do not have permission to access this resource",
    "errors": { "missingPermissions": ["products.create"] } }
  ```

## Tutorial: write a middleware

A middleware receives `(req, res, next)`. Call `next()` to continue, or `next(error)` to stop with an error.

```js
// middlewares/require-json.js
import { BadRequestError } from '../errors/app-error.js';

export function requireJson(req, res, next) {
  if (!req.is('application/json')) {
    return next(new BadRequestError('Content-Type must be application/json'));
  }
  return next();
}
```

Middleware that needs arguments returns a function (see `authorize` and `validate`).

## Rules

- Order matters. `authenticate` must come before `authorize`.
- Middleware may call **services**, never repositories directly.
- `error-handler` must stay the last `app.use(...)` in `app.js`.

## Common errors

| Response | Cause |
|---|---|
| `401 Please log in first` | Missing `Authorization: Bearer <token>` header |
| `401 Token has expired` | Access token is older than `JWT_ACCESS_EXPIRES_IN`. Call `POST /api/auth/refresh` |
| `403 ... missingPermissions` | The user's role lacks a permission. Add it in the roles seed and run `npm run seed` |
| `422 The submitted data is invalid` | See `errors` for each invalid field |
