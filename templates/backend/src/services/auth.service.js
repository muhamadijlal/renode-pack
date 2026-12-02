/**
 * SERVICE = business logic. Knows nothing about req/res (HTTP).
 * If a business rule is wrong (e.g. the duplicate email check), fix it here.
 */
import { DEFAULT_ROLE } from '../constants/roles.js';
import { AppError, ConflictError, NotFoundError, UnauthorizedError } from '../errors/app-error.js';
import * as refreshTokenRepository from '../repositories/refresh-token.repository.js';
import * as roleRepository from '../repositories/role.repository.js';
import * as userRepository from '../repositories/user.repository.js';
import { hashPassword, isPasswordMatch } from '../utils/password.js';
import {
  createAccessToken,
  createRefreshToken,
  getRefreshTokenExpiryDate,
  hashRefreshToken,
} from '../utils/token.js';
import * as permissionService from './permission.service.js';

/**
 * Create a new access token + refresh token, store the refresh token hash.
 * Shared by login and refresh (DRY).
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

/**
 * The user object sent to the client: public fields + permissions (for showing/hiding UI).
 */
async function buildSessionUser(user) {
  const { password_hash: _passwordHash, role_id: _roleId, ...publicUser } = user;
  const permissions = await permissionService.getUserPermissions(user.id);
  return { ...publicUser, permissions };
}

/**
 * @throws {ConflictError} when the email is already registered
 */
export async function register({ name, email, password }) {
  const existingUser = await userRepository.findUserByEmail(email);
  if (existingUser) {
    throw new ConflictError('Email is already registered');
  }

  const defaultRole = await roleRepository.findRoleByName(DEFAULT_ROLE);
  if (!defaultRole) {
    // Setup problem, not the user's fault -> 500 with a clear hint in the logs
    throw new AppError(`Default role "${DEFAULT_ROLE}" not found. Run: npm run seed`);
  }

  const passwordHash = await hashPassword(password);
  return userRepository.createUser({ name, email, passwordHash, roleId: defaultRole.id });
}

/**
 * @throws {UnauthorizedError} when the email or password is wrong
 */
export async function login({ email, password }) {
  const user = await userRepository.findUserByEmail(email);

  // Same message for both cases, so nobody can guess which emails are registered
  const isValidLogin = user && (await isPasswordMatch(password, user.password_hash));
  if (!isValidLogin) {
    throw new UnauthorizedError('Invalid email or password');
  }

  const [sessionUser, tokens] = await Promise.all([buildSessionUser(user), issueTokens(user)]);
  return { user: sessionUser, ...tokens };
}

/**
 * Exchange an old refresh token for a new token pair (token rotation).
 * @throws {UnauthorizedError} when the refresh token is invalid or expired
 */
export async function refresh(refreshToken) {
  if (!refreshToken) {
    throw new UnauthorizedError('No session found, please log in again');
  }

  const tokenHash = hashRefreshToken(refreshToken);
  const storedToken = await refreshTokenRepository.findActiveRefreshToken(tokenHash);
  if (!storedToken) {
    throw new UnauthorizedError('Session has ended, please log in again');
  }

  const user = await userRepository.findUserById(storedToken.user_id);
  if (!user) {
    throw new UnauthorizedError('User not found');
  }

  await refreshTokenRepository.revokeRefreshToken(tokenHash);
  const [sessionUser, tokens] = await Promise.all([buildSessionUser(user), issueTokens(user)]);
  return { user: sessionUser, ...tokens };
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
    throw new NotFoundError('User not found');
  }
  return buildSessionUser(user);
}
