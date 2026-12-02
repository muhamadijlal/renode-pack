/**
 * Koneksi database (Knex = query builder).
 *
 * Cara pakai di repository:
 *   import { db } from '../config/database.js';
 *   const user = await db('users').where({ email }).first();
 *
 * Mirip DB::table('users')->where('email', $email)->first() di Laravel.
 */
import knex from 'knex';
import knexConfig from '../../knexfile.js';

export const db = knex(knexConfig);
