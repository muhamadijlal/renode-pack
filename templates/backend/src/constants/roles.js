/**
 * Built-in role names. Roles themselves (and their permissions) live in the
 * database; these constants are only used by seeds and for the default role.
 *
 * Never check a role in a route. Check a permission instead:
 *   authorize(PERMISSIONS.USERS_READ)   ✅
 *   if (user.role === 'admin')          ❌
 */
export const ROLES = Object.freeze({
  ADMIN: 'admin',
  USER: 'user',
});

// Role given to new users on registration
export const DEFAULT_ROLE = ROLES.USER;
