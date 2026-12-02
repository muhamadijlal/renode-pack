/**
 * Semua urusan token ada di sini.
 *
 * - Access token  : JWT, umur pendek (15 menit), dikirim di header
 *                   "Authorization: Bearer <token>"
 * - Refresh token : string acak, umur panjang (7 hari), disimpan di
 *                   httpOnly cookie. Di database hanya disimpan HASH-nya.
 */
import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { UnauthorizedError } from '../errors/app-error.js';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const REFRESH_TOKEN_BYTES = 48;

export function createAccessToken(user) {
  const payload = { sub: user.id, role: user.role };
  return jwt.sign(payload, env.JWT_ACCESS_SECRET, { expiresIn: env.JWT_ACCESS_EXPIRES_IN });
}

/**
 * @returns {{ sub: number, role: string }} isi token
 * @throws {UnauthorizedError} kalau token salah / kedaluwarsa
 */
export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, env.JWT_ACCESS_SECRET);
  } catch (error) {
    const isExpired = error.name === 'TokenExpiredError';
    throw new UnauthorizedError(isExpired ? 'Token sudah kedaluwarsa' : 'Token tidak valid');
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
