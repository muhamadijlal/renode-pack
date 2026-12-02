import { describe, expect, it, vi } from 'vitest';
import * as userRepository from '../../../src/repositories/user.repository.js';
import { listUsers } from '../../../src/services/user.service.js';

// Dependency diganti versi palsu, supaya yang dites murni logika function ini
vi.mock('../../../src/repositories/user.repository.js');

describe('listUsers', () => {
  it('halaman 2 dengan 10 data per halaman', async () => {
    // Arrange
    vi.mocked(userRepository.findManyUsers).mockReturnValue([{ id: 11, name: 'User 11' }]);
    vi.mocked(userRepository.countUsers).mockReturnValue(25);

    // Act
    const result = await listUsers({ page: 2, perPage: 10 });

    // Assert
    expect(result).toEqual({ users: [{ id: 11, name: 'User 11' }], meta: { page: 2, perPage: 10, total: 25, totalPages: 3 } });
  });
});
