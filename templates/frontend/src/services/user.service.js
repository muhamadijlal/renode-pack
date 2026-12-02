import { httpClient } from '../lib/http-client';

export async function getUsers({ page = 1, perPage = 10 } = {}) {
  const response = await httpClient.get('/users', { params: { page, perPage } });
  return { users: response.data.data, meta: response.data.meta };
}
