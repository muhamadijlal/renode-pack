/**
 * The ONLY place that reads env variables in the frontend.
 * Vite env variables must start with VITE_ to be readable in the browser.
 * NEVER put secrets here: everything in the frontend is visible to users.
 */
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api',
  appName: import.meta.env.VITE_APP_NAME || 'renode-pack',
};
