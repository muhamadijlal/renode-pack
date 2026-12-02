/**
 * Cookie settings for the refresh token (used by the auth controller).
 */
import { env } from '../config/env.js';

export const REFRESH_TOKEN_COOKIE_NAME = 'refresh_token';

const baseCookieOptions = {
  httpOnly: true, // JavaScript in the browser cannot read it (protects against XSS)
  secure: env.isProduction, // production requires HTTPS
  sameSite: 'strict',
  path: '/api/auth', // the cookie is only sent to auth endpoints
};

export function setRefreshTokenCookie(res, refreshToken, expiresAt) {
  res.cookie(REFRESH_TOKEN_COOKIE_NAME, refreshToken, { ...baseCookieOptions, expires: expiresAt });
}

export function clearRefreshTokenCookie(res) {
  res.clearCookie(REFRESH_TOKEN_COOKIE_NAME, baseCookieOptions);
}
