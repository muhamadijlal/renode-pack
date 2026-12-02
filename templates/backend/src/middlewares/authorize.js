/**
 * AUTHORIZATION = "What are you allowed to do?" (Permission Based Access Control)
 * Always use it AFTER authenticate.
 *
 * The user's permissions come from their role (roles -> role_permissions -> permissions)
 * and are read from the database on every request, so changes apply immediately.
 *
 * Usage (the user must have ALL listed permissions):
 *   router.get('/', authenticate, authorize(PERMISSIONS.USERS_READ), userController.listUsers);
 *   router.delete('/:id', authenticate, authorize(PERMISSIONS.USERS_READ, PERMISSIONS.USERS_DELETE), ...);
 */
import { ForbiddenError, UnauthorizedError } from '../errors/app-error.js';
import * as permissionService from '../services/permission.service.js';

export function authorize(...requiredPermissions) {
  return async (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }

    const userPermissions = await permissionService.getUserPermissions(req.user.id);
    const missingPermissions = requiredPermissions.filter((permission) => !userPermissions.includes(permission));

    if (missingPermissions.length > 0) {
      return next(new ForbiddenError(undefined, { missingPermissions }));
    }

    req.user.permissions = userPermissions;
    return next();
  };
}
