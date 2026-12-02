/**
 * Aturan CORS: domain frontend mana yang boleh memanggil API ini.
 * Daftar domain diatur lewat CORS_ORIGINS di .env.
 */
import { env } from './env.js';
import { ForbiddenError } from '../errors/app-error.js';

export const corsOptions = {
  origin(origin, callback) {
    // origin kosong = request dari Postman/curl/server lain (bukan browser)
    const isAllowed = !origin || env.corsOrigins.includes(origin);
    if (isAllowed) return callback(null, true);
    return callback(new ForbiddenError(`Origin ${origin} tidak diizinkan oleh CORS`));
  },
  credentials: true, // wajib true supaya cookie refresh token bisa dikirim
};
