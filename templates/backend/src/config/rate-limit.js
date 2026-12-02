/**
 * Rate limiters: limit how many requests one IP can make in a time window.
 *   - globalRateLimiter : for every /api endpoint
 *   - authRateLimiter   : stricter, for login/register (prevents brute force)
 * The numbers come from RATE_LIMIT_* in .env.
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
    skip: () => env.isTest,
    // Pass to the error handler so the response format stays consistent
    handler: (req, res, next) => next(new TooManyRequestsError(message)),
  });
}

export const globalRateLimiter = buildRateLimiter({
  maxRequests: env.RATE_LIMIT_MAX_REQUESTS,
  message: 'Too many requests, please try again later',
});

export const authRateLimiter = buildRateLimiter({
  maxRequests: env.AUTH_RATE_LIMIT_MAX_REQUESTS,
  message: 'Too many login/register attempts, please try again later',
});
