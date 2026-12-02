import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      // Saat development, request /api diteruskan ke backend.
      // Jadi frontend & backend dianggap satu domain -> cookie & CORS aman.
      proxy: {
        '/api': env.VITE_PROXY_TARGET || 'http://localhost:3000',
      },
    },
  };
});
