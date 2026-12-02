/**
 * Refresh tokens (only their SHA-256 hash is stored, never the token itself).
 */
export async function up(knex) {
  await knex.schema.createTable('refresh_tokens', (table) => {
    table.increments('id').primary();
    table.integer('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
    table.string('token_hash', 64).notNullable().unique();
    table.timestamp('expires_at').notNullable();
    table.timestamp('revoked_at').nullable();
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());
    table.index('user_id');
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('refresh_tokens');
}
