/**
 * Queries for the roles table.
 */
import { db } from '../config/database.js';

export function findRoleByName(name) {
  return db('roles').where({ name }).first();
}
