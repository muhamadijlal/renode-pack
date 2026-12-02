import jwt from 'jsonwebtoken';
import { describe, expect, it, vi } from 'vitest';
import { env } from '../../../src/config/env.js';
import { UnauthorizedError } from '../../../src/errors/app-error.js';
import {
  createAccessToken,
  createRefreshToken,
  getRefreshTokenExpiryDate,
  hashRefreshToken,
  verifyAccessToken,
} from '../../../src/utils/token.js';

const fakeUser = { id: 1 };

describe('createAccessToken', () => {
  it('creates a JWT containing the user id as "sub"', () => {
    const token = createAccessToken(fakeUser);

    expect(jwt.decode(token)).toMatchObject({ sub: fakeUser.id });
  });
});

describe('verifyAccessToken', () => {
  it('returns the payload of a valid token', () => {
    const token = createAccessToken(fakeUser);

    expect(verifyAccessToken(token)).toMatchObject({ sub: fakeUser.id });
  });

  it('throws UnauthorizedError for a malformed token', () => {
    expect(() => verifyAccessToken('not-a-jwt')).toThrow(UnauthorizedError);
    expect(() => verifyAccessToken('not-a-jwt')).toThrow('Invalid token');
  });

  it('throws "Token has expired" for an expired token', () => {
    // A token that expired 10 seconds ago
    const expiredToken = jwt.sign({ sub: 1 }, env.JWT_ACCESS_SECRET, { expiresIn: -10 });

    expect(() => verifyAccessToken(expiredToken)).toThrow('Token has expired');
  });
});

describe('createRefreshToken', () => {
  it('returns a different random hex string every time', () => {
    const firstToken = createRefreshToken();
    const secondToken = createRefreshToken();

    expect(firstToken).toMatch(/^[0-9a-f]+$/);
    expect(firstToken).not.toBe(secondToken);
  });
});

describe('hashRefreshToken', () => {
  it('returns the SHA-256 hash of the token', () => {
    expect(hashRefreshToken('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('returns different hashes for different tokens', () => {
    expect(hashRefreshToken('abc')).not.toBe(hashRefreshToken('xyz'));
  });
});

describe('getRefreshTokenExpiryDate', () => {
  it('returns a date REFRESH_TOKEN_EXPIRES_DAYS days from now', () => {
    // Freeze time so the result is predictable
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));

    const result = getRefreshTokenExpiryDate();

    // REFRESH_TOKEN_EXPIRES_DAYS = 7 (see vitest.config.js)
    expect(result).toEqual(new Date('2026-01-08T00:00:00Z'));
    vi.useRealTimers();
  });
});
