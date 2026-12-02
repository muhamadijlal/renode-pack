/**
 * Everything about tokens lives here.
 *
 * - Access token  : JWT, short-lived (15 minutes), sent in the header
 *                   "Authorization: Bearer <token>"
 * - Refresh token : random string, long-lived (7 days), stored in an
 *                   httpOnly cookie. Only its HASH is stored in the database.
 */
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UnauthorizedError } from '../errors/app-error.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const REFRESH_TOKEN_BYTES = 48;

/**
 * Permissions are NOT stored in the token: they are read from the database
 * on every protected request, so permission changes apply immediately.
 */
export function createAccessToken(user) {
  return jwt.sign({ sub: user.id }, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES_IN });
}

/**
 * @returns {{ sub: number }} token payload
 * @throws {UnauthorizedError} when the token is invalid or expired
 */
export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, env.JWT_ACCESS_SECRET);
  } catch (error) {
    const isExpired = error.name === 'TokenExpiredError';
    throw new UnauthorizedError(isExpired ? 'Token has expired' : 'Invalid token');
  }
}

export function createRefreshToken() {
  return crypto.randomBytes(REFRESH_TOKEN_BYTES).toString('hex');
}

export function hashRefreshToken(refreshToken) {
  return crypto.createHash('sha256').update(refreshToken).digest('hex');
}

export function getRefreshTokenExpiryDate() {
  return new Date(Date.now() + env.REFRESH_TOKEN_EXPIRES_DAYS * ONE_DAY_MS);
}
