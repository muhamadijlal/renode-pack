# Frontend: React + Vite + Redux Toolkit + axios + Tailwind

Login, register, dashboard, and an example page protected by a permission. Connects to the backend from the same template.

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

Make sure the backend is running at `http://localhost:3000`. During development every `/api` request is forwarded to the backend by Vite (see `vite.config.js`), so there are no CORS issues.

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build (output in `dist/`) |
| `npm run preview` | Preview the production build |

## Folder structure

```
frontend/src/
├── main.jsx              # entry point: Redux Provider + router
├── config/env.js         # reads VITE_* env variables
├── constants/            # permission names (same as the backend)
├── lib/
│   ├── http-client.js    # axios instance + token & auto refresh interceptors
│   └── permissions.js    # hasPermissions(user, [...])
├── services/             # API calls (auth.service.js, user.service.js)
├── store/                # global state (Redux Toolkit)
│   ├── index.js          #   configureStore, registers every slice
│   └── slices/           #   one file = one part of the state (auth-slice.js)
├── hooks/                # custom hooks (use-form-submit.js)
├── routes/               # page list + page guards (ProtectedRoute)
├── components/           # reusable components
└── pages/                # one file = one page
```

## Data flow

```
pages/        → useSelector() reads state, dispatch() sends actions
store/slices/ → thunks call services/, reducers change state
services/     → httpClient (lib/http-client.js)
httpClient    → attaches the token, calls the backend, refreshes automatically on 401
```

Components **never** call axios directly; they go through `services/`. If an API URL changes, only one file changes.

## Permissions in the UI

The backend sends `user.permissions` (e.g. `['users.read']`) on login, refresh and `/me`. The frontend only checks permissions, never roles:

```jsx
// Hide a menu item
{hasPermissions(user, [PERMISSIONS.USERS_READ]) && <Link to="/users">Users</Link>}

// Protect a page (routes/app-router.jsx)
<Route element={<ProtectedRoute requiredPermissions={[PERMISSIONS.USERS_READ]} />}>
  <Route path="/users" element={<UsersPage />} />
</Route>
```

This only controls what is **shown**. The backend always checks permissions again.

When you add a permission in the backend, copy its name to `src/constants/permissions.js`.

## State management (Redux Toolkit)

Install the **Redux DevTools** Chrome extension: it shows every action (e.g. `auth/login/pending` → `auth/login/fulfilled`) and the state before/after. It is the fastest way to learn Redux.

```
Component --dispatch(action)--> Reducer --changes--> State --useSelector--> Component re-renders
                 \--thunk (async, calls the API)--/
```

```js
const user = useSelector(selectUser);          // read state
const dispatch = useDispatch();
dispatch(logout());                            // send an action
await dispatch(login(credentials)).unwrap();   // unwrap = throw if it failed
```

Creating a new slice (e.g. `store/slices/cart-slice.js`):

```js
import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [] },
  reducers: {
    itemAdded(state, action) {
      state.items.push(action.payload); // "mutating" is fine: Redux Toolkit uses Immer
    },
    cartCleared(state) {
      state.items = [];
    },
  },
});

export const { itemAdded, cartCleared } = cartSlice.actions;
export const cartReducer = cartSlice.reducer;
export const selectCartItems = (state) => state.cart.items;
```

Then register it in `store/index.js`: `reducer: { auth: authReducer, cart: cartReducer }`.

Use Redux only for state shared by **many pages** (logged-in user, cart, theme). State used by one component (an input value, a modal being open) stays in `useState`.

## How login works

1. Login → the backend returns an `accessToken` (kept in memory) + a refresh token (httpOnly cookie)
2. Every request gets the `accessToken` attached automatically
3. Token expired (401) → `http-client.js` calls `/auth/refresh`, then retries the request
4. Page reload → the `restoreSession` thunk restores the session through `/auth/refresh`

## When something breaks

| Symptom | Look at |
|---|---|
| "Cannot reach the server" | Backend not running / wrong `VITE_PROXY_TARGET` in `.env` |
| Logged out after every page reload | Refresh cookie not sent: `withCredentials` in `lib/http-client.js`, `CORS_ORIGINS` in the backend |
| A page always redirects to /forbidden | The user's role lacks the permission, or the name differs from the backend |
| A new page shows 404 | Not registered in `routes/app-router.jsx` |
| "could not find react-redux context value" | Component rendered outside `<Provider>` (see `main.jsx`) |
| State does not change | Check the action in Redux DevTools: was it dispatched? Does a reducer handle it? |

## Add a page

1. Create `src/pages/products-page.jsx`
2. (If it needs data) create `src/services/product.service.js`
3. Register it in `src/routes/app-router.jsx`, inside a `ProtectedRoute` with the permission it needs

## Production

Set `VITE_API_BASE_URL` to the full backend URL (e.g. `https://api.yourdomain.com/api`), add the frontend domain to `CORS_ORIGINS` in the backend, then `npm run build`.
