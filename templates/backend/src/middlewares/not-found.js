/**
 * Runs when no route matches the request -> 404.
 */
import { NotFoundError } from '../errors/app-error.js';

export function notFound(req, res, next) {
  next(new NotFoundError(`Endpoint ${req.method} ${req.originalUrl} not found`));
}
