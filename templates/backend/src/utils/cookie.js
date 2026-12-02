/**
 * Pengaturan cookie untuk refresh token (dipakai di auth controller).
 */
import { env } from '../config/env.js';

export const REFRESH_TOKEN_COOKIE_NAME = 'refresh_token';

const baseCookieOptions = {
  httpOnly: true, // tidak bisa dibaca JavaScript di browser (aman dari XSS)
  secure: env.isProduction, // production wajib HTTPS
  sameSite: 'strict',
  path: '/api/auth', // cookie hanya dikirim ke endpoint auth
};

export function setRefreshTokenCookie(res, refreshToken, expiresAt) {
  res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, { ...baseCookieOptions, expires: expiresAt });
}

export function clearRefreshTokenCookie(res) {
  res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, baseCookieOptions);
}
