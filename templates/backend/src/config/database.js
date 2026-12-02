/**
 * Database connection (Knex query builder).
 *
 * Usage in a repository:
 *   import { db } from '../config/database.js';
 *   const user = await db('users').where({ email }).first();
 *
 * Similar to DB::table('users')->where('email', $email)->first() in Laravel.
 */
import knex from 'knex';
import { knexConfig } from './knexfile.js';

export const db = knex(knexConfig);
