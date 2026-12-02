/**
 * SATU-SATUNYA tempat membaca env di frontend.
 * Env di Vite wajib berawalan VITE_ supaya bisa dibaca di browser.
 * JANGAN taruh secret di sini, semua yang ada di frontend bisa dilihat user.
 */
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  appName: import.meta.env.VITE_APP_NAME || 'Starter App',
};
