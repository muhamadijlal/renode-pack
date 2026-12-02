/**
 * Every permission name used in the code. Format: "<resource>.<action>".
 *
 * Use these constants in routes instead of typing strings (avoids typos):
 *   router.get('/', authenticate, authorize(PERMISSIONS.USERS_READ), ...)
 *
 * Adding a permission:
 *   1. Add it here (and a description in PERMISSION_DESCRIPTIONS)
 *   2. Give it to roles in database/seeds/01_roles_and_permissions.js
 *   3. Run: npm run seed
 */
export const PERMISSIONS = Object.freeze({
  USERS_READ: 'users.read',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_DELETE: 'users.delete',
});

export const PERMISSION_DESCRIPTIONS = Object.freeze({
  [PERMISSIONS.USERS_READ]: 'View the list of users',
  [PERMISSIONS.USERS_CREATE]: 'Create users',
  [PERMISSIONS.USERS_UPDATE]: 'Edit users',
  [PERMISSIONS.USERS_DELETE]: 'Delete users',
});
