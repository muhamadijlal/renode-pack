/**
 * REPOSITORY = database queries ONLY. No business rules here.
 * If a query fails or uses a wrong column, fix it in this file.
 */
import { db } from '../config/database.js';

const TABLE = 'users';

// Columns that are safe to send to the client (no password_hash), plus the role name
const PUBLIC_COLUMNS = [
  'users.id',
  'users.name',
  'users.email',
  'roles.name as role',
  'users.created_at',
  'users.updated_at',
];

function queryUsersWithRole() {
  return db(TABLE).join('roles', 'roles.id', 'users.role_id');
}

/**
 * Includes password_hash: only for checking the password on login.
 */
export function findUserByEmail(email) {
  return queryUsersWithRole().select('users.*', 'roles.name as role').where('users.email', email).first();
}

export function findUserById(id) {
  return queryUsersWithRole().select(PUBLIC_COLUMNS).where('users.id', id).first();
}

export async function createUser({ name, email, passwordHash, roleId }) {
  const [{ id }] = await db(TABLE).insert({ name, email, password_hash: passwordHash, role_id: roleId }).returning('id');
  return findUserById(id);
}

export function findManyUsers({ limit, offset }) {
  return queryUsersWithRole().select(PUBLIC_COLUMNS).orderBy('users.id', 'asc').limit(limit).offset(offset);
}

export async function countUsers() {
  const { total } = await db(TABLE).count({ total: '*' }).first();
  return Number(total);
}
