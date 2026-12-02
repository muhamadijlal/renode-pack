/**
 * Hash & cek password (bcrypt). Password TIDAK PERNAH disimpan dalam bentuk asli.
 */
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

export function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export function isPasswordMatch(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}
