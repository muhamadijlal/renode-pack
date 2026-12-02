/**
 * AUTHORIZATION = "Kamu boleh ngapain?" (Role Based Access Control)
 * Selalu dipasang SETELAH authenticate.
 *
 * Cara pakai:
 *   router.get('/', authenticate, authorize(ROLES.ADMIN), userController.listUsers);
 *   router.get('/report', authenticate, authorize(ROLES.ADMIN, ROLES.USER), ...);
 */
import { ForbiddenError, UnauthorizedError } from '../errors/app-error.js';

export function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }

    const hasAccess = allowedRoles.includes(req.user.role);
    if (!hasAccess) {
      return next(new ForbiddenError());
    }
    return next();
  };
}
