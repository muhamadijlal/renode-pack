/**
 * Hash and verify passwords (bcrypt). Plain passwords are NEVER stored.
 */
import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 10;

export function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

export function isPasswordMatch(plainPassword, passwordHash) {
  return bcrypt.compare(plainPassword, passwordHash);
}
