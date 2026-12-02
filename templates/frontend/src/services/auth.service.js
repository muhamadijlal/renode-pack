/**
 * Semua pemanggilan API auth. Komponen tidak memanggil axios langsung,
 * tapi lewat fungsi di sini. Kalau URL API berubah, cukup ubah di file ini.
 */
import { httpClient, refreshAccessToken } from '../lib/http-client';

export async function register({ name, email, password }) {
  const response = await httpClient.post('/auth/register', { name, email, password });
  return response.data.data;
}

export async function login({ email, password }) {
  const response = await httpClient.post('/auth/login', { email, password });
  return response.data.data; // { user, accessToken }
}

// Logikanya ada di http-client karena juga dipakai otomatis saat dapat 401
export function refreshSession() {
  return refreshAccessToken(); // { user, accessToken }
}

export async function logout() {
  await httpClient.post('/auth/logout');
}
