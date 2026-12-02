/**
 * Permissions are single actions, named "<resource>.<action>", e.g. "users.read".
 * Routes check permissions (not roles): authorize(PERMISSIONS.USERS_READ)
 */
export async function up(knex) {
  await knex.schema.createTable('permissions', (table) => {
    table.increments('id').primary();
    table.string('name', 100).notNullable().unique();
    table.string('description', 255).nullable();
    table.timestamps(true, true);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('permissions');
}
