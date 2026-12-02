/**
 * Writes every request to the log: method, url, status, duration.
 * Example: "GET /api/auth/me 200 12ms"
 */
import { logger } from '../config/logger.js';

const SERVER_ERROR_STATUS = 500;
const CLIENT_ERROR_STATUS = 400;

export function requestLogger(req, res, next) {
  const startedAt = Date.now();

  res.on('finish', () => {
    const durationMs = Date.now() - startedAt;
    const message = `${req.method} ${req.originalUrl} ${res.statusCode} ${durationMs}ms`;
    const meta = { ip: req.ip, userId: req.user?.id };

    if (res.statusCode >= SERVER_ERROR_STATUS) return logger.error(message, meta);
    if (res.statusCode >= CLIENT_ERROR_STATUS) return logger.warn(message, meta);
    return logger.info(message, meta);
  });

  next();
}
