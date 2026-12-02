import { describe, expect, it, vi } from 'vitest';
import * as permissionRepository from '../../../src/repositories/permission.repository.js';
import { getUserPermissions } from '../../../src/services/permission.service.js';

vi.mock('../../../src/repositories/permission.repository.js');

describe('getUserPermissions', () => {
  it('returns the permission names of the user role', async () => {
    vi.mocked(permissionRepository.findPermissionNamesByUserId).mockResolvedValue(['users.create', 'users.read']);

    const result = await getUserPermissions(1);

    expect(result).toEqual(['users.create', 'users.read']);
    expect(permissionRepository.findPermissionNamesByUserId).toHaveBeenCalledWith(1);
  });

  it('returns an empty list when the role has no permissions', async () => {
    vi.mocked(permissionRepository.findPermissionNamesByUserId).mockResolvedValue([]);

    expect(await getUserPermissions(2)).toEqual([]);
  });
});
