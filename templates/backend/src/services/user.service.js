/**
 * Business logic for users (example endpoint protected by a permission).
 */
import * as userRepository from '../repositories/user.repository.js';

export async function listUsers({ page, perPage }) {
  const offset = (page - 1) * perPage;

  const [users, total] = await Promise.all([
    userRepository.findManyUsers({ limit: perPage, offset }),
    userRepository.countUsers(),
  ]);

  return {
    users,
    meta: { page, perPage, total, totalPages: Math.ceil(total / perPage) },
  };
}
