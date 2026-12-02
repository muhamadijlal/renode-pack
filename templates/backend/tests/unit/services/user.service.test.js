import { describe, expect, it, vi } from 'vitest';
import * as userRepository from '../../../src/repositories/user.repository.js';
import { listUsers } from '../../../src/services/user.service.js';

vi.mock('../../../src/repositories/user.repository.js');

describe('listUsers', () => {
  it('queries page 2 with offset 10 and returns pagination meta', async () => {
    // Arrange
    const fakeUsers = [{ id: 11, name: 'User 11' }];
    vi.mocked(userRepository.findManyUsers).mockResolvedValue(fakeUsers);
    vi.mocked(userRepository.countUsers).mockResolvedValue(25);

    // Act
    const result = await listUsers({ page: 2, perPage: 10 });

    // Assert
    expect(userRepository.findManyUsers).toHaveBeenCalledWith({ limit: 10, offset: 10 });
    expect(result).toEqual({
      users: fakeUsers,
      meta: { page: 2, perPage: 10, total: 25, totalPages: 3 },
    });
  });
});
