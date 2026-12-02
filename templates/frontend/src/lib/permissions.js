/**
 * Checks whether a user has ALL the given permissions.
 * The user's permissions come from the backend (login / refresh / me).
 *
 *   hasPermissions(user, [PERMISSIONS.USERS_READ])
 *
 * Note: this only controls what is SHOWN. The backend always checks again.
 */
export function hasPermissions(user, requiredPermissions = []) {
  const userPermissions = user?.permissions ?? [];
  return requiredPermissions.every((permission) => userPermissions.includes(permission));
}
