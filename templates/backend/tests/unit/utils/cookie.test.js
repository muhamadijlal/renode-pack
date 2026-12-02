import { describe, expect, it, vi } from 'vitest';
import { setRefreshTokenCookie, clearRefreshTokenCookie } from '../../../src/utils/cookie.js';
import { REFRESH_TOKEN_COOKIE_NAME } from '../../../src/utils/cookie.js';

// Object `res` palsu: cukup punya method yang dipakai function
function buildFakeResponse() {
  return { cookie: vi.fn(), clearCookie: vi.fn() };
}

describe('setRefreshTokenCookie', () => {
  it('set cookie httpOnly di path /api/auth', () => {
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
  it('hapus cookie dengan opsi yang sama', () => {
    const res = buildFakeResponse();

    clearRefreshTokenCookie(res);

    expect(res.clearCookie).toHaveBeenCalledWith(
      REFRESH_TOKEN_COOKIE_NAME,
      expect.objectContaining({ httpOnly: true, path: '/api/auth' }),
    );
  });
});
