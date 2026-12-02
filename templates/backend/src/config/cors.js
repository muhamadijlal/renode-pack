/**
 * CORS rules: which frontend domains may call this API.
 * The list of domains comes from CORS_ORIGINS in .env.
 */
import { env } from './env.js';
import { ForbiddenError } from '../errors/app-error.js';

export const corsOptions = {
  origin(origin, callback) {
    // No origin = request from Postman/curl/another server (not a browser)
    const isAllowed = !origin || env.corsOrigins.includes(origin);
    if (isAllowed) return callback(null, true);
    return callback(new ForbiddenError(`Origin ${origin} is not allowed by CORS`));
  },
  credentials: true, // required so the refresh token cookie can be sent
};
