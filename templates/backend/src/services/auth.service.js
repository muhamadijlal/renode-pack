/**
 * SERVICE = logika bisnis. Tidak tahu apa-apa soal req/res (HTTP).
 * Kalau aturan bisnis salah (misal: cek email duplikat), perbaikinya di sini.
 */
import { DEFAULT_ROLE } from '../constants/roles.js';
import { ConflictError, NotFoundError, UnauthorizedError } from '../errors/app-error.js';
import * as refreshTokenRepository from '../repositories/refresh-token.repository.js';
import * as userRepository from '../repositories/user.repository.js';
import { hashPassword, isPasswordMatch } from '../utils/password.js';
import {
  createAccessToken,
  createRefreshToken,
  getRefreshTokenExpiryDate,
  hashRefreshToken,
} from '../utils/token.js';

/**
 * Buat access token + refresh token baru, simpan hash refresh token ke DB.
 * Dipakai oleh login & refresh (DRY).
 */
async function issueTokens(user) {
  const refreshToken = createRefreshToken();
  const refreshTokenExpiresAt = getRefreshTokenExpiryDate();

  await refreshTokenRepository.saveRefreshToken({
    userId: user.id,
    tokenHash: hashRefreshToken(refreshToken),
    expiresAt: refreshTokenExpiresAt,
  });

  return {
    accessToken: createAccessToken(user),
    refreshToken,
    refreshTokenExpiresAt,
  };
}

function toPublicUser(user) {
  const { password_hash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

/**
 * @throws {ConflictError} kalau email sudah terdaftar
 */
export async function register({ name, email, password }) {
  const existingUser = await userRepository.findUserByEmail(email);
  if (existingUser) {
    throw new ConflictError('Email sudah terdaftar');
  }

  const passwordHash = await hashPassword(password);
  return userRepository.createUser({ name, email, passwordHash, role: DEFAULT_ROLE });
}

/**
 * @throws {UnauthorizedError} kalau email/password salah
 */
export async function login({ email, password }) {
  const user = await userRepository.findUserByEmail(email);

  // Pesan sengaja disamakan supaya orang tidak bisa menebak email mana yang terdaftar
  const isValidLogin = user && (await isPasswordMatch(password, user.password_hash));
  if (!isValidLogin) {
    throw new UnauthorizedError('Email atau password salah');
  }

  const tokens = await issueTokens(user);
  return { user: toPublicUser(user), ...tokens };
}

/**
 * Tukar refresh token lama dengan pasangan token baru (token rotation).
 * @throws {UnauthorizedError} kalau refresh token tidak valid / kedaluwarsa
 */
export async function refresh(refreshToken) {
  if (!refreshToken) {
    throw new UnauthorizedError('Sesi tidak ditemukan, silakan login ulang');
  }

  const tokenHash = hashRefreshToken(refreshToken);
  const storedToken = await refreshTokenRepository.findActiveRefreshToken(tokenHash);
  if (!storedToken) {
    throw new UnauthorizedError('Sesi sudah berakhir, silakan login ulang');
  }

  const user = await userRepository.findUserById(storedToken.user_id);
  if (!user) {
    throw new UnauthorizedError('User tidak ditemukan');
  }

  await refreshTokenRepository.revokeRefreshToken(tokenHash);
  const tokens = await issueTokens(user);
  return { user, ...tokens };
}

export async function logout(refreshToken) {
  if (!refreshToken) return;
  await refreshTokenRepository.revokeRefreshToken(hashRefreshToken(refreshToken));
}

/**
 * @throws {NotFoundError}
 */
export async function getProfile(userId) {
  const user = await userRepository.findUserById(userId);
  if (!user) {
    throw new NotFoundError('User tidak ditemukan');
  }
  return user;
}
