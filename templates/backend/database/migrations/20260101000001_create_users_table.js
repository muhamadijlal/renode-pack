/**
 * up   = dijalankan saat `npm run migrate`
 * down = dijalankan saat `npm run migrate:rollback` (kebalikan dari up)
 */
export async function up(knex) {
  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('name', 100).notNullable();
    table.string('email', 150).notNullable().unique();
    table.string('password_hash').notNullable();
    table.string('role', 20).notNullable().defaultTo('user');
    table.timestamps(true, true); // created_at & updated_at
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('users');
}
