/**
 * REPOSITORY = HANYA query ke database. Tidak ada logika bisnis di sini.
 * Kalau query error / salah kolom, perbaikinya di file ini.
 */
import { db } from '../config/database.js';

const TABLE = 'users';

// Kolom yang aman dikirim ke client (tanpa password_hash)
const PUBLIC_COLUMNS = ['id', 'name', 'email', 'role', 'created_at', 'updated_at'];

export function findUserByEmail(email) {
  return db(TABLE).where({ email }).first();
}

export function findUserById(id) {
  return db(TABLE).select(PUBLIC_COLUMNS).where({ id }).first();
}

export async function createUser({ name, email, passwordHash, role }) {
  const [user] = await db(TABLE)
    .insert({ name, email, password_hash: passwordHash, role })
    .returning(PUBLIC_COLUMNS);
  return user;
}

export function findManyUsers({ limit, offset }) {
  return db(TABLE).select(PUBLIC_COLUMNS).orderBy('id', 'asc').limit(limit).offset(offset);
}

export async function countUsers() {
  const { total } = await db(TABLE).count({ total: '*' }).first();
  return Number(total);
}
