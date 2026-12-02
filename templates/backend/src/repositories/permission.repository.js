/**
 * Queries for permissions.
 * A user's permissions = the permissions of their role:
 *   users.role_id -> role_permissions -> permissions
 */
import { db } from '../config/database.js';

/**
 * @returns {Promise<string[]>} e.g. ['users.create', 'users.read']
 */
export function findPermissionNamesByUserId(userId) {
  return db('users')
    .join('role_permissions', 'role_permissions.role_id', 'users.role_id')
    .join('permissions', 'permissions.id', 'role_permissions.permission_id')
    .where('users.id', userId)
    .orderBy('permissions.name')
    .pluck('permissions.name');
}
