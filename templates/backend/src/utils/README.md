# `src/utils/`

**Purpose:** small, reusable helper functions that are not tied to one feature.

## Files

| File | Functions |
|---|---|
| `response.js` | `sendSuccess(res, { statusCode, message, data, meta })`: the one way to send a success response |
| `password.js` | `hashPassword(plain)`, `isPasswordMatch(plain, hash)` (bcrypt) |
| `token.js` | `createAccessToken`, `verifyAccessToken`, `createRefreshToken`, `hashRefreshToken`, `getRefreshTokenExpiryDate` |
| `cookie.js` | `setRefreshTokenCookie`, `clearRefreshTokenCookie` (httpOnly, path `/api/auth`) |

## Rules

- A util does **one small job** and does not know about features (no "product" or "order" logic).
- Prefer **pure functions**: same input → same output, no hidden changes.
- No database access (that belongs in repositories).
- Every exported function needs unit tests in `tests/unit/utils/`.
- If a helper is only used by one feature, keep it inside that feature's service instead.

## Tutorial: add a util

Example: turn a product name into a URL slug.

1. Create `src/utils/slug.js`:
   ```js
   export function slugify(text) {
     return text
       .toLowerCase()
       .trim()
       .replace(/[^a-z0-9]+/g, '-') // anything that is not a letter or number becomes "-"
       .replace(/^-+|-+$/g, ''); // remove "-" at the start and end
   }
   ```
2. Test it in `tests/unit/utils/slug.test.js`:
   ```js
   import { describe, expect, it } from 'vitest';
   import { slugify } from '../../../src/utils/slug.js';

   describe('slugify', () => {
     it('turns spaces and symbols into dashes', () => {
       expect(slugify('Kopi Susu & Gula Aren!')).toBe('kopi-susu-gula-aren');
     });
   });
   ```
3. Use it: `import { slugify } from '../utils/slug.js';`

## Why tokens work this way

- **Access token** (JWT, 15 minutes) holds only the user id. Permissions are read from the database on each request, so changes apply immediately.
- **Refresh token** (random, 7 days) lives in an httpOnly cookie that JavaScript cannot read. Only its SHA-256 hash is stored, so a database leak does not leak usable tokens. Each refresh replaces the old token (rotation).
