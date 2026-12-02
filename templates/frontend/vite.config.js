import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // In development, /api requests are forwarded to the backend,
      // so frontend and backend look like one domain (no cookie/CORS issues).
      proxy: {
        '/api': env.VITE_PROXY_TARGET || 'http://localhost:3000',
      },
    },
  };
});
