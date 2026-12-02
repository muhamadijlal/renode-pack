/**
 * Daftar role user. Tambah role baru cukup di sini.
 * Pakai konstanta ini, jangan tulis string 'admin' manual (hindari typo).
 */
export const ROLES = Object.freeze({
  ADMIN: 'admin',
  USER: 'user',
});

export const ROLE_LIST = Object.values(ROLES);

export const DEFAULT_ROLE = ROLES.USER;
