/**
 * Business logic for permissions.
 * Used by the authorize middleware and the auth service.
 */
import * as permissionRepository from '../repositories/permission.repository.js';

/**
 * @returns {Promise<string[]>} permission names of the user's role, e.g. ['users.read']
 */
export function getUserPermissions(userId) {
  return permissionRepository.findPermissionNamesByUserId(userId);
}
