/**
 * Roles group permissions together, e.g. "admin", "user".
 * A user gets permissions ONLY through their role.
 *
 * up   = runs on `npm run migrate`
 * down = runs on `npm run migrate:rollback` (undo of `up`)
 */
export async function up(knex) {
  await knex.schema.createTable('roles', (table) => {
    table.increments('id').primary();
    table.string('name', 50).notNullable().unique();
    table.string('description', 255).nullable();
    table.timestamps(true, true);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('roles');
}
