/**
 * SATU instance axios untuk semua request ke backend.
 *
 * Yang otomatis dilakukan di sini (jadi tidak perlu ditulis ulang di tiap halaman):
 *   1. Menempelkan "Authorization: Bearer <accessToken>" ke setiap request
 *   2. Kalau dapat 401 (token kedaluwarsa) -> panggil /auth/refresh sekali,
 *      lalu ulangi request yang tadi gagal
 *   3. Mengubah error axios jadi pesan yang mudah dibaca (lihat getErrorMessage)
 *
 * Cara pakai: lihat src/services/*.service.js
 */
import axios from 'axios';
import { env } from '../config/env';

const UNAUTHORIZED_STATUS = 401;
const REFRESH_URL = '/auth/refresh';

// Access token disimpan di memori (variabel), BUKAN localStorage, supaya lebih aman dari XSS.
// Kalau halaman di-refresh, token diambil ulang lewat /auth/refresh (cookie httpOnly).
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
  withCredentials: true, // wajib, supaya cookie refresh token ikut terkirim
  headers: { 'Content-Type': 'application/json' },
});

httpClient.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// Kalau beberapa request butuh refresh bersamaan, refresh cukup dipanggil SEKALI.
// Penting karena refresh token hanya bisa dipakai satu kali (token rotation).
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
 * Rapikan error jadi { message, fieldErrors } supaya mudah ditampilkan di form.
 * Aman dipanggil berkali-kali: error yang sudah rapi dikembalikan apa adanya.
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
 * Ubah error dari axios jadi teks yang bisa langsung ditampilkan ke user.
 */
export function getErrorMessage(error) {
  if (error.response?.data?.message) return error.response.data.message;
  if (error.request) return 'Tidak bisa terhubung ke server. Pastikan backend sudah jalan.';
  return error.message || 'Terjadi kesalahan';
}

/**
 * Ambil error per field dari response 422, jadi object { email: 'pesan', ... }
 */
export function getFieldErrors(error) {
  const fieldErrors = error.response?.data?.errors ?? [];
  return Object.fromEntries(fieldErrors.map(({ field, message }) => [field, message]));
}
