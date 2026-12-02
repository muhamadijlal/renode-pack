/**
 * ONE axios instance for every request to the backend.
 *
 * Done automatically here (so pages don't repeat it):
 *   1. Attach "Authorization: Bearer <accessToken>" to every request
 *   2. On 401 (expired token) -> call /auth/refresh once, then retry the failed request
 *   3. Turn axios errors into readable messages (see getErrorMessage)
 *
 * Usage: see src/services/*.service.js
 */
import axios from 'axios';
import { env } from '../config/env';

const UNAUTHORIZED_STATUS = 401;
const REFRESH_URL = '/auth/refresh';

// The access token lives in memory (a variable), NOT localStorage, to be safer against XSS.
// After a page reload it is fetched again through /auth/refresh (httpOnly cookie).
let accessToken = null;
let onSessionExpired = () => {};

export function setAccessToken(token) {
  accessToken = token;
}

export function setSessionExpiredHandler(handler) {
  onSessionExpired = handler;
}

export const httpClient = axios.create({
  baseURL: env.apiBaseUrl,
  withCredentials: true, // required so the refresh token cookie is sent
  headers: { 'Content-Type': 'application/json' },
});

httpClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// When several requests need a refresh at the same time, refresh only ONCE.
// Important because a refresh token can only be used once (token rotation).
let refreshPromise = null;

/**
 * @returns {Promise<{ user: object, accessToken: string }>}
 */
export function refreshAccessToken() {
  refreshPromise ??= httpClient
    .post(REFRESH_URL)
    .then((response) => {
      setAccessToken(response.data.data.accessToken);
      return response.data.data;
    })
    .finally(() => {
      refreshPromise = null;
    });
  return refreshPromise;
}

httpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const isUnauthorized = error.response?.status === UNAUTHORIZED_STATUS;
    const isRefreshRequest = originalRequest?.url === REFRESH_URL;
    const hasRetried = originalRequest?._hasRetried;

    if (!isUnauthorized || isRefreshRequest || hasRetried || !accessToken) {
      return Promise.reject(error);
    }

    originalRequest._hasRetried = true;
    try {
      await refreshAccessToken();
      return httpClient(originalRequest);
    } catch (refreshError) {
      setAccessToken(null);
      onSessionExpired();
      return Promise.reject(refreshError);
    }
  },
);

/**
 * Normalize any error into { message, fieldErrors } so forms can show it easily.
 * Safe to call more than once: an already-normalized error is returned as is.
 */
export function parseApiError(error) {
  if (error?.isParsedApiError) return error;
  return {
    isParsedApiError: true,
    message: getErrorMessage(error),
    fieldErrors: getFieldErrors(error),
  };
}

/**
 * Turn an axios error into text that can be shown to the user.
 */
export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.request) return 'Cannot reach the server. Make sure the backend is running.';
  return error.message || 'Something went wrong';
}

/**
 * Field errors from a 422 response, as an object: { email: 'message', ... }
 */
export function getFieldErrors(error) {
  const fieldErrors = Array.isArray(error.response?.data?.errors) ? error.response.data.errors : [];
  return Object.fromEntries(fieldErrors.map(({ field, message }) => [field, message]));
}
