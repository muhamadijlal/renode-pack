/**
 * Dipanggil kalau tidak ada route yang cocok -> 404.
 */
import { NotFoundError } from '../errors/app-error.js';

export function notFound(req, res, next) {
  next(new NotFoundError(`Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`));
}
