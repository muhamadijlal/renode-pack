/**
 * Creates all permissions and roles, and links them.
 * Safe to run many times: existing rows are updated, missing rows are added.
 *
 * To give a role a new permission: add it to ROLE_PERMISSIONS, then `npm run seed`.
 */
import { PERMISSION_DESCRIPTIONS, PERMISSIONS } from '../../src/constants/permissions.js';
import { ROLES } from '../../src/constants/roles.js';

const ROLE_DESCRIPTIONS = {
  [ROLES.ADMIN]: 'Full access',
  [ROLES.USER]: 'Regular user',
};

// Which permissions each role has
const ROLE_PERMISSIONS = {
  [ROLES.ADMIN]: Object.values(PERMISSIONS),
  [ROLES.USER]: [],
};

export async function seed(knex) {
  const permissionRows = Object.values(PERMISSIONS).map((name) => ({
    name,
    description: PERMISSION_DESCRIPTIONS[name] ?? null,
  }));
  await knex('permissions').insert(permissionRows).onConflict('name').merge(['description']);

  const roleRows = Object.values(ROLES).map((name) => ({ name, description: ROLE_DESCRIPTIONS[name] ?? null }));
  await knex('roles').insert(roleRows).onConflict('name').merge(['description']);

  const roles = await knex('roles').select('id', 'name');
  const permissions = await knex('permissions').select('id', 'name');
  const permissionIdByName = Object.fromEntries(permissions.map(({ id, name }) => [name, id]));

  // Reset each role's permissions to exactly what is listed above
  for (const role of roles) {
    const permissionNames = ROLE_PERMISSIONS[role.name];
    if (!permissionNames) continue; // roles created outside this seed are left untouched

    await knex('role_permissions').where({ role_id: role.id }).delete();
    const links = permissionNames.map((name) => ({ role_id: role.id, permission_id: permissionIdByName[name] }));
    if (links.length > 0) await knex('role_permissions').insert(links);
  }
}
