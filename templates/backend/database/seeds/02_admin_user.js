/**
 * Creates a default admin account for development.
 * CHANGE this password before using the app in production.
 *
 * Runs after 01_roles_and_permissions.js (seed files run in filename order).
 */
import { ROLES } from '../../src/constants/roles.js';
import { hashPassword } from '../../src/utils/password.js';

const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'admin12345';

export async function seed(knex) {
  const existingAdmin = await knex('users').where({ email: ADMIN_EMAIL }).first();
  if (existingAdmin) return;

  const adminRole = await knex('roles').where({ name: ROLES.ADMIN }).first();
  await knex('users').insert({
    name: 'Administrator',
    email: ADMIN_EMAIL,
    password_hash: await hashPassword(ADMIN_PASSWORD),
    role_id: adminRole.id,
  });
}
