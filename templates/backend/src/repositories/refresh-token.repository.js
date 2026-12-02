/**
 * Queries for the refresh_tokens table.
 */
import { db } from '../config/database.js';

const TABLE = 'refresh_tokens';

export function saveRefreshToken({ userId, tokenHash, expiresAt }) {
  return db(TABLE).insert({ user_id: userId, token_hash: tokenHash, expires_at: expiresAt });
}

export function findActiveRefreshToken(tokenHash) {
  return db(TABLE)
    .where({ token_hash: tokenHash })
    .whereNull('revoked_at')
    .where('expires_at', '>', db.fn.now())
    .first();
}

export function revokeRefreshToken(tokenHash) {
  return db(TABLE).where({ token_hash: tokenHash }).update({ revoked_at: db.fn.now() });
}
