import { describe, expect, it, vi } from 'vitest';
import * as refreshTokenRepository from '../../../src/repositories/refresh-token.repository.js';
import * as userRepository from '../../../src/repositories/user.repository.js';
import { ConflictError, UnauthorizedError, NotFoundError } from '../../../src/errors/app-error.js';
import { register, login, refresh, logout, getProfile } from '../../../src/services/auth.service.js';
import { hashPassword } from '../../../src/utils/password.js';
import { hashRefreshToken } from '../../../src/utils/token.js';

// Dependency diganti versi palsu, supaya yang dites murni logika function ini
vi.mock('../../../src/repositories/refresh-token.repository.js');
vi.mock('../../../src/repositories/user.repository.js');

// Data palsu yang dipakai berulang (DRY)
const fakeUser = { id: 1, name: 'Budi', email: 'budi@mail.com', role: 'user' };

describe('register', () => {
  it('email sudah terdaftar', async () => {
    // Arrange
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue({ id: 1, email: 'budi@mail.com' });

    // Act & Assert
    const promise = register({ name: 'Budi', email: 'budi@mail.com', password: 'password123' });
    await expect(promise).rejects.toThrow(ConflictError);
    await expect(promise).rejects.toThrow('Email sudah terdaftar');
  });

  it('data valid disimpan dengan password ter-hash dan role default', async () => {
    // Arrange
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue(undefined);
    vi.mocked(userRepository.createUser).mockResolvedValue(fakeUser);

    // Act
    const result = await register({ name: 'Budi', email: 'budi@mail.com', password: 'password123' });

    // Assert
    expect(result).toEqual(fakeUser);
    const savedData = vi.mocked(userRepository.createUser).mock.calls[0][0];
    expect(savedData.role).toBe('user');
    expect(savedData.passwordHash).not.toBe('password123');
  });
});

describe('login', () => {
  it('email tidak terdaftar', async () => {
    // Arrange
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue(undefined);

    // Act & Assert
    const promise = login({ email: 'tidakada@mail.com', password: 'password123' });
    await expect(promise).rejects.toThrow(UnauthorizedError);
    await expect(promise).rejects.toThrow('Email atau password salah');
  });

  it('password salah', async () => {
    const passwordHash = await hashPassword('password123');
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue({ ...fakeUser, password_hash: passwordHash });

    await expect(login({ email: fakeUser.email, password: 'salah' })).rejects.toThrow('Email atau password salah');
  });

  it('email dan password benar', async () => {
    const passwordHash = await hashPassword('password123');
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue({ ...fakeUser, password_hash: passwordHash });

    const result = await login({ email: fakeUser.email, password: 'password123' });

    expect(result.user).toEqual(fakeUser);
    expect(result.user).not.toHaveProperty('password_hash');
    expect(result.accessToken).toEqual(expect.any(String));
    expect(result.refreshToken).toEqual(expect.any(String));
    expect(refreshTokenRepository.saveRefreshToken).toHaveBeenCalledOnce();
  });
});

describe('refresh', () => {
  it('refresh token kosong', async () => {
    // Act & Assert
    await expect(refresh(undefined)).rejects.toThrow(UnauthorizedError);
  });

  it('refresh token tidak ditemukan atau sudah dicabut', async () => {
    // Arrange
    vi.mocked(refreshTokenRepository.findActiveRefreshToken).mockResolvedValue(undefined);

    // Act & Assert
    const promise = refresh('token-lama');
    await expect(promise).rejects.toThrow(UnauthorizedError);
    await expect(promise).rejects.toThrow('Sesi sudah berakhir, silakan login ulang');
  });

  it('refresh token valid', async () => {
    vi.mocked(refreshTokenRepository.findActiveRefreshToken).mockResolvedValue({ user_id: fakeUser.id });
    vi.mocked(userRepository.findUserById).mockResolvedValue(fakeUser);

    const result = await refresh('token-lama');

    expect(refreshTokenRepository.revokeRefreshToken).toHaveBeenCalledWith(hashRefreshToken('token-lama'));
    expect(result.user).toEqual(fakeUser);
    expect(result.refreshToken).not.toBe('token-lama');
  });
});

describe('logout', () => {
  it('tanpa refresh token tidak memanggil database', async () => {
    await logout(undefined);

    expect(refreshTokenRepository.revokeRefreshToken).not.toHaveBeenCalled();
  });

  it('refresh token dicabut di database', async () => {
    await logout('token-aktif');

    expect(refreshTokenRepository.revokeRefreshToken).toHaveBeenCalledWith(hashRefreshToken('token-aktif'));
  });
});

describe('getProfile', () => {
  it('user tidak ditemukan', async () => {
    // Arrange
    vi.mocked(userRepository.findUserById).mockResolvedValue(undefined);

    // Act & Assert
    await expect(getProfile(99)).rejects.toThrow(NotFoundError);
  });

  it('user ditemukan', async () => {
    // Arrange
    vi.mocked(userRepository.findUserById).mockResolvedValue({ id: 1, name: 'Budi', role: 'user' });

    // Act
    const result = await getProfile(1);

    // Assert
    expect(result).toEqual({ id: 1, name: 'Budi', role: 'user' });
  });
});
