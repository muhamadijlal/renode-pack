/**
 * Every auth API call. Components never call axios directly, they use
 * these functions. If an API URL changes, only this file changes.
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

// The logic lives in http-client because it is also used automatically on 401
export function refreshSession() {
  return refreshAccessToken(); // { user, accessToken }
}

export async function logout() {
  await httpClient.post('/auth/logout');
}
