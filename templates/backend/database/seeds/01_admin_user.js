/**
 * Membuat akun admin default untuk development.
 * Jalankan: npm run seed
 * GANTI password ini sebelum dipakai di production.
 */
import { ROLES } from '../../src/constants/roles.js';
import { hashPassword } from '../../src/utils/password.js';

const ADMIN_EMAIL = 'admin@example.com';
const ADMIN_PASSWORD = 'admin12345';

export async function seed(knex) {
  const existingAdmin = await knex('users').where({ email: ADMIN_EMAIL }).first();
  if (existingAdmin) return;

  await knex('users').insert({
    name: 'Administrator',
    email: ADMIN_EMAIL,
    password_hash: await hashPassword(ADMIN_PASSWORD),
    role: ROLES.ADMIN,
  });
}
