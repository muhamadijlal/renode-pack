/**
 * Pivot table: which permissions each role has (many-to-many).
 */
export async function up(knex) {
  await knex.schema.createTable('role_permissions', (table) => {
    table.integer('role_id').notNullable().references('id').inTable('roles').onDelete('CASCADE');
    table.integer('permission_id').notNullable().references('id').inTable('permissions').onDelete('CASCADE');
    table.primary(['role_id', 'permission_id']);
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('role_permissions');
}
