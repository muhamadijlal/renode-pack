/**
 * Permission names. Must match backend/src/constants/permissions.js
 *
 * The frontend never checks roles, only permissions:
 *   hasPermissions(user, [PERMISSIONS.USERS_READ])   ✅
 *   user.role === 'admin'                            ❌
 */
export const PERMISSIONS = Object.freeze({
  USERS_READ: 'users.read',
  USERS_CREATE: 'users.create',
  USERS_UPDATE: 'users.update',
  USERS_DELETE: 'users.delete',
});
