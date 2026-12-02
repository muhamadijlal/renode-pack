import { describe, expect, it, vi } from 'vitest';
import { AppError, ConflictError, NotFoundError, UnauthorizedError } from '../../../src/errors/app-error.js';
import * as refreshTokenRepository from '../../../src/repositories/refresh-token.repository.js';
import * as roleRepository from '../../../src/repositories/role.repository.js';
import * as userRepository from '../../../src/repositories/user.repository.js';
import { getProfile, login, logout, refresh, register } from '../../../src/services/auth.service.js';
import * as permissionService from '../../../src/services/permission.service.js';
import { hashPassword } from '../../../src/utils/password.js';
import { hashRefreshToken } from '../../../src/utils/token.js';

// Dependencies are replaced with fakes, so only the logic of auth.service is tested
vi.mock('../../../src/repositories/refresh-token.repository.js');
vi.mock('../../../src/repositories/role.repository.js');
vi.mock('../../../src/repositories/user.repository.js');
vi.mock('../../../src/services/permission.service.js');

// Fake data reused by many tests (DRY)
const fakeUser = { id: 1, name: 'Budi', email: 'budi@mail.com', role: 'user' };
const fakeRole = { id: 2, name: 'user' };

describe('register', () => {
  it('throws ConflictError when the email is already registered', async () => {
    // Arrange
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue(fakeUser);

    // Act & Assert
    await expect(register({ name: 'Budi', email: 'budi@mail.com', password: 'password123' })).rejects.toThrow(
      ConflictError,
    );
    expect(userRepository.createUser).not.toHaveBeenCalled();
  });

  it('throws a setup error when the default role does not exist', async () => {
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue(undefined);
    vi.mocked(roleRepository.findRoleByName).mockResolvedValue(undefined);

    await expect(register({ name: 'Budi', email: 'budi@mail.com', password: 'password123' })).rejects.toThrow(
      AppError,
    );
  });

  it('saves the user with a hashed password and the default role', async () => {
    // Arrange
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue(undefined);
    vi.mocked(roleRepository.findRoleByName).mockResolvedValue(fakeRole);
    vi.mocked(userRepository.createUser).mockResolvedValue(fakeUser);

    // Act
    const result = await register({ name: 'Budi', email: 'budi@mail.com', password: 'password123' });

    // Assert
    expect(result).toEqual(fakeUser);
    expect(roleRepository.findRoleByName).toHaveBeenCalledWith('user');
    const savedData = vi.mocked(userRepository.createUser).mock.calls[0][0];
    expect(savedData.roleId).toBe(fakeRole.id);
    expect(savedData.passwordHash).not.toBe('password123');
  });
});

describe('login', () => {
  it('throws UnauthorizedError when the email is not registered', async () => {
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue(undefined);

    await expect(login({ email: 'unknown@mail.com', password: 'password123' })).rejects.toThrow(UnauthorizedError);
  });

  it('throws UnauthorizedError when the password is wrong', async () => {
    const passwordHash = await hashPassword('password123');
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue({ ...fakeUser, password_hash: passwordHash });

    await expect(login({ email: fakeUser.email, password: 'wrong' })).rejects.toThrow('Invalid email or password');
  });

  it('returns the user with permissions (without password_hash) and tokens', async () => {
    // Arrange
    const passwordHash = await hashPassword('password123');
    vi.mocked(userRepository.findUserByEmail).mockResolvedValue({ ...fakeUser, role_id: 2, password_hash: passwordHash });
    vi.mocked(permissionService.getUserPermissions).mockResolvedValue(['users.read']);

    // Act
    const result = await login({ email: fakeUser.email, password: 'password123' });

    // Assert
    expect(result.user).toEqual({ ...fakeUser, permissions: ['users.read'] });
    expect(result.user).not.toHaveProperty('password_hash');
    expect(result.user).not.toHaveProperty('role_id');
    expect(result.accessToken).toEqual(expect.any(String));
    expect(result.refreshToken).toEqual(expect.any(String));
    expect(refreshTokenRepository.saveRefreshToken).toHaveBeenCalledOnce();
  });
});

describe('refresh', () => {
  it('throws UnauthorizedError when there is no refresh token', async () => {
    await expect(refresh(undefined)).rejects.toThrow(UnauthorizedError);
  });

  it('throws UnauthorizedError when the refresh token is unknown or revoked', async () => {
    vi.mocked(refreshTokenRepository.findActiveRefreshToken).mockResolvedValue(undefined);

    await expect(refresh('old-token')).rejects.toThrow('Session has ended, please log in again');
  });

  it('revokes the old token and returns a new token pair', async () => {
    vi.mocked(refreshTokenRepository.findActiveRefreshToken).mockResolvedValue({ user_id: fakeUser.id });
    vi.mocked(userRepository.findUserById).mockResolvedValue(fakeUser);
    vi.mocked(permissionService.getUserPermissions).mockResolvedValue([]);

    const result = await refresh('old-token');

    expect(refreshTokenRepository.revokeRefreshToken).toHaveBeenCalledWith(hashRefreshToken('old-token'));
    expect(result.user).toEqual({ ...fakeUser, permissions: [] });
    expect(result.refreshToken).not.toBe('old-token');
  });
});

describe('logout', () => {
  it('does not touch the database when there is no refresh token', async () => {
    await logout(undefined);

    expect(refreshTokenRepository.revokeRefreshToken).not.toHaveBeenCalled();
  });

  it('revokes the refresh token in the database', async () => {
    await logout('active-token');

    expect(refreshTokenRepository.revokeRefreshToken).toHaveBeenCalledWith(hashRefreshToken('active-token'));
  });
});

describe('getProfile', () => {
  it('throws NotFoundError when the user does not exist', async () => {
    vi.mocked(userRepository.findUserById).mockResolvedValue(undefined);

    await expect(getProfile(99)).rejects.toThrow(NotFoundError);
  });

  it('returns the user with their permissions', async () => {
    vi.mocked(userRepository.findUserById).mockResolvedValue(fakeUser);
    vi.mocked(permissionService.getUserPermissions).mockResolvedValue(['users.read']);

    const result = await getProfile(fakeUser.id);

    expect(result).toEqual({ ...fakeUser, permissions: ['users.read'] });
    expect(permissionService.getUserPermissions).toHaveBeenCalledWith(fakeUser.id);
  });
});
