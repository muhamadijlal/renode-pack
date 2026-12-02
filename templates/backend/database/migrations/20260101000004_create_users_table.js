/**
 * Each user has exactly one role. Their permissions come from that role.
 */
export async function up(knex) {
  await knex.schema.createTable('users', (table) => {
    table.increments('id').primary();
    table.string('name', 100).notNullable();
    table.string('email', 150).notNullable().unique();
    table.string('password_hash').notNullable();
    // RESTRICT: a role cannot be deleted while users still have it
    table.integer('role_id').notNullable().references('id').inTable('roles').onDelete('RESTRICT');
    table.timestamps(true, true);
    table.index('role_id');
  });
}

export async function down(knex) {
  await knex.schema.dropTableIfExists('users');
}
