# `src/constants/`

**Purpose:** fixed values used in many places. Using a constant instead of typing a string avoids typos: `PERMISSIONS.USERS_READ` fails loudly if misspelled, `'user.read'` fails silently.

## Files

| File | What it does |
|---|---|
| `permissions.js` | Every permission name (`PERMISSIONS`) and its description. Format: `<resource>.<action>`. |
| `roles.js` | Built-in role names (`ROLES`) and the role given to new users (`DEFAULT_ROLE`). |

## How access control works (Permission Based Access Control)

```
users.role_id ──► roles ──► role_permissions ──► permissions
```

- A user has **one role**. A role has **many permissions**. Users get permissions **only through their role**.
- Routes check **permissions**, never roles:
  ```js
  authorize(PERMISSIONS.USERS_READ)   // ✅
  if (user.role === 'admin')          // ❌ don't do this
  ```
- Roles, permissions and their links are stored in the database and created by `database/seeds/01_roles_and_permissions.js`.

## Tutorial: add a new permission

Example: `products.read` and `products.create`.

1. Add them to `permissions.js`:
   ```js
   PRODUCTS_READ: 'products.read',
   PRODUCTS_CREATE: 'products.create',
   ```
   and a description in `PERMISSION_DESCRIPTIONS`.
2. Give them to roles in `database/seeds/01_roles_and_permissions.js`:
   ```js
   const ROLE_PERMISSIONS = {
     [ROLES.ADMIN]: Object.values(PERMISSIONS),          // admin gets everything
     [ROLES.USER]: [PERMISSIONS.PRODUCTS_READ],
   };
   ```
3. Run `npm run seed` (safe to run again: it updates instead of duplicating).
4. Protect the route: `authorize(PERMISSIONS.PRODUCTS_CREATE)`.
5. Copy the same names to `frontend/src/constants/permissions.js` to show/hide UI.

## Tutorial: add a new role

1. Add it to `ROLES` in `roles.js`: `EDITOR: 'editor'`.
2. Add its description and permissions in `01_roles_and_permissions.js`.
3. Run `npm run seed`.

## Rules

- Constants are `UPPER_SNAKE_CASE` and wrapped in `Object.freeze()`.
- Never rename a permission that is already used in production without a migration plan: users would lose access.
