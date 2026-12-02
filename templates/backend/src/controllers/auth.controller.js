/**
 * CONTROLLER = HTTP concerns ONLY:
 *   1. read input from req (already validated, in req.validated)
 *   2. call the service
 *   3. send the response
 * No database queries or business rules here. No try/catch needed.
 */
import * as authService from '../services/auth.service.js';
import {
  REFRESH_TOKEN_COOKIE_NAME,
  clearRefreshTokenCookie,
  setRefreshTokenCookie,
} from '../utils/cookie.js';
import { sendSuccess } from '../utils/response.js';

export async function register(req, res) {
  const user = await authService.register(req.validated.body);
  sendSuccess(res, { statusCode: 201, message: 'Registration successful', data: user });
}

export async function login(req, res) {
  const { user, accessToken, refreshToken, refreshTokenExpiresAt } = await authService.login(req.validated.body);
  setRefreshTokenCookie(res, refreshToken, refreshTokenExpiresAt);
  sendSuccess(res, { message: 'Login successful', data: { user, accessToken } });
}

export async function refresh(req, res) {
  const currentRefreshToken = req.cookies[REFRESH_TOKEN_COOKIE_NAME];
  const { user, accessToken, refreshToken, refreshTokenExpiresAt } = await authService.refresh(currentRefreshToken);
  setRefreshTokenCookie(res, refreshToken, refreshTokenExpiresAt);
  sendSuccess(res, { message: 'Token refreshed', data: { user, accessToken } });
}

export async function logout(req, res) {
  await authService.logout(req.cookies[REFRESH_TOKEN_COOKIE_NAME]);
  clearRefreshTokenCookie(res);
  sendSuccess(res, { message: 'Logout successful' });
}

export async function getMe(req, res) {
  const user = await authService.getProfile(req.user.id);
  sendSuccess(res, { data: user });
}
