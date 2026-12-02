/**
 * Rate limiter: membatasi jumlah request per IP dalam jangka waktu tertentu.
 *   - globalRateLimiter : untuk semua endpoint /api
 *   - authRateLimiter   : lebih ketat, untuk login/register (cegah brute force)
 * Angkanya diatur di .env (RATE_LIMIT_*).
 */
import { rateLimit } from 'express-rate-limit';
import { env } from './env.js';
import { TooManyRequestsError } from '../errors/app-error.js';

const ONE_MINUTE_MS = 60 * 1000;

function buildRateLimiter({ maxRequests, message }) {
  return rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MINUTES * ONE_MINUTE_MS,
    limit: maxRequests,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    skip: () => env.NODE_ENV === 'test',
    // Lempar ke error handler supaya format response tetap seragam
    handler: (req, res, next) => next(new TooManyRequestsError(message)),
  });
}

export const globalRateLimiter = buildRateLimiter({
  maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
  message: 'Terlalu banyak request, coba lagi nanti',
});

export const authRateLimiter = buildRateLimiter({
  maxRequests: env.AUTH_RATE_LIMIT_MAX_REQUESTS,
  message: 'Terlalu banyak percobaan login/register, coba lagi nanti',
});
