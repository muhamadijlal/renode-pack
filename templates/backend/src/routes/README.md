# `src/routes/`

**Purpose:** map URLs to controllers, with the middleware each URL needs. Reading a route file tells you every endpoint and who may call it.

## Files

| File | Base path | Endpoints |
|---|---|---|
| `index.js` | `/api` | Registers every router, plus `GET /api/health` |
| `auth.routes.js` | `/api/auth` | `POST /register`, `POST /login`, `POST /refresh`, `POST /logout`, `GET /me` |
| `user.routes.js` | `/api/users` | `GET /` (needs `users.read`) |

## Reading a route

```js
userRouter.get('/', authorize(PERMISSIONS.USERS_READ), validate({ query: paginationSchema }), userController.listUsers);
//           URL    ① permission check                  ② input validation                  ③ controller
```

Read left to right: each step must pass before the next runs.

## Tutorial: add routes for a new module

Example: products.

1. Create `product.routes.js`:
   ```js
   import { Router } from 'express';
   import { PERMISSIONS } from '../constants/permissions.js';
   import * as productController from '../controllers/product.controller.js';
   import { authenticate } from '../middlewares/authenticate.js';
   import { authorize } from '../middlewares/authorize.js';
   import { validate } from '../middlewares/validate.js';
   import { idParamSchema, paginationSchema } from '../validators/common.validator.js';
   import { createProductSchema } from '../validators/product.validator.js';

   export const productRouter = Router();

   productRouter.use(authenticate); // every product route needs login

   productRouter.get('/', authorize(PERMISSIONS.PRODUCTS_READ), validate({ query: paginationSchema }), productController.listProducts);
   productRouter.get('/:id', authorize(PERMISSIONS.PRODUCTS_READ), validate({ params: idParamSchema }), productController.getProduct);
   productRouter.post('/', authorize(PERMISSIONS.PRODUCTS_CREATE), validate({ body: createProductSchema }), productController.createProduct);
   ```
2. Register it in `index.js`:
   ```js
   import { productRouter } from './product.routes.js';
   apiRouter.use('/products', productRouter);
   ```
3. The endpoints are now `GET /api/products`, `GET /api/products/:id`, `POST /api/products`.

## Rules

- Routes only wire things together: no logic, no queries.
- Every protected route uses `authenticate` + `authorize(PERMISSION)`. Never check roles.
- Every route that reads input uses `validate(...)`.
- REST naming: plural nouns (`/products`), HTTP verbs for actions (`GET` read, `POST` create, `PATCH` update, `DELETE` delete).

## Common errors

| Symptom | Cause |
|---|---|
| `404 Endpoint GET /api/products not found` | Router not registered in `index.js`, or wrong path |
| `Route.get() requires a callback function but got a [object Undefined]` | Typo in the controller function name, or it is not exported |
