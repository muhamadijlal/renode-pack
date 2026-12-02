import { describe, expect, it, vi } from 'vitest';
import {
  REFRESH_TOKEN_COOKIE_NAME,
  clearRefreshTokenCookie,
  setRefreshTokenCookie,
} from '../../../src/utils/cookie.js';

// Fake `res` object: only needs the methods the functions use
function buildFakeResponse() {
  return { cookie: vi.fn(), clearCookie: vi.fn() };
}

describe('setRefreshTokenCookie', () => {
  it('sets an httpOnly cookie limited to /api/auth', () => {
    const res = buildFakeResponse();
    const expiresAt = new Date('2026-01-08T00:00:00Z');

    setRefreshTokenCookie(res, 'token-abc', expiresAt);

    expect(res.cookie).toHaveBeenCalledWith(
      REFRESH_TOKEN_COOKIE_NAME,
      'token-abc',
      expect.objectContaining({ httpOnly: true, path: '/api/auth', expires: expiresAt }),
    );
  });
});

describe('clearRefreshTokenCookie', () => {
  it('clears the cookie using the same options', () => {
    const res = buildFakeResponse();

    clearRefreshTokenCookie(res);

    expect(res.clearCookie).toHaveBeenCalledWith(
      REFRESH_TOKEN_COOKIE_NAME,
      expect.objectContaining({ httpOnly: true, path: '/api/auth' }),
    );
  });
});
