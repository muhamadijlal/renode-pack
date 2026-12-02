import { describe, expect, it, vi } from 'vitest';
import { UnauthorizedError } from '../../../src/errors/app-error.js';
import { createAccessToken, verifyAccessToken, createRefreshToken, hashRefreshToken, getRefreshTokenExpiryDate } from '../../../src/utils/token.js';
import jwt from 'jsonwebtoken';
import { env } from '../../../src/config/env.js';

// Data palsu yang dipakai berulang (DRY)
const fakeUser = { id: 1, role: 'admin' };

describe('createAccessToken', () => {
  it('JWT berisi id user (sub) dan role', () => {
    const token = createAccessToken(fakeUser);

    const payload = jwt.decode(token);
    expect(payload).toMatchObject({ sub: fakeUser.id, role: fakeUser.role });
  });
});

describe('verifyAccessToken', () => {
  it('token valid', () => {
    const token = createAccessToken(fakeUser);

    expect(verifyAccessToken(token)).toMatchObject({ sub: fakeUser.id, role: fakeUser.role });
  });

  it('token asal-asalan', () => {
    // Act & Assert
    expect(() => verifyAccessToken('ini-bukan-jwt')).toThrow(UnauthorizedError);
    expect(() => verifyAccessToken('ini-bukan-jwt')).toThrow('Token tidak valid');
  });

  it('token kedaluwarsa', () => {
    // Buat token yang sudah kedaluwarsa 10 detik lalu
    const expiredToken = jwt.sign({ sub: 1 }, env.JWT_ACCESS_SECRET, { expiresIn: -10 });

    expect(() => verifyAccessToken(expiredToken)).toThrow('Token sudah kedaluwarsa');
  });
});

describe('createRefreshToken', () => {
  it('dua kali panggil menghasilkan token berbeda', () => {
    const firstToken = createRefreshToken();
    const secondToken = createRefreshToken();

    expect(firstToken).toMatch(/^[0-9a-f]+$/);
    expect(firstToken).not.toBe(secondToken);
  });
});

describe('hashRefreshToken', () => {
  it('hash SHA-256 dari token', async () => {
    // Act
    const result = await hashRefreshToken('abc');

    // Assert
    expect(result).toEqual('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('token berbeda menghasilkan hash berbeda', () => {
    expect(hashRefreshToken('abc')).not.toBe(hashRefreshToken('xyz'));
  });
});

describe('getRefreshTokenExpiryDate', () => {
  it('tanggal REFRESH_TOKEN_EXPIRES_DAYS hari dari sekarang', () => {
    // Bekukan waktu supaya hasilnya pasti
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'));

    const result = getRefreshTokenExpiryDate();

    // REFRESH_TOKEN_EXPIRES_DAYS = 7 (lihat vitest.config.js)
    expect(result).toEqual(new Date('2026-01-08T00:00:00Z'));
    vi.useRealTimers();
  });
});
