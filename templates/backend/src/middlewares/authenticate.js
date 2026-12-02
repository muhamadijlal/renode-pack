/**
 * AUTHENTICATION = "Who are you?"
 * Checks the header "Authorization: Bearer <access_token>".
 * When valid, the user id is available as req.user = { id }.
 *
 * Usage:
 *   router.get('/me', authenticate, authController.getMe);
 */
import { UnauthorizedError } from '../errors/app-error.js';
import { verifyAccessToken } from '../utils/token.js';

const BEARER_PREFIX = 'Bearer ';

export function authenticate(req, res, next) {
  const authHeader = req.headers.authorization ?? '';

  if (!authHeader.startsWith(BEARER_PREFIX)) {
    return next(new UnauthorizedError());
  }

  const accessToken = authHeader.slice(BEARER_PREFIX.length);
  const payload = verifyAccessToken(accessToken);

  req.user = { id: payload.sub };
  return next();
}
