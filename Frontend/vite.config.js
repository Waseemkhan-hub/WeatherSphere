import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// WeatherSphere frontend build config.
// VITE_API_BASE_URL controls where /api requests are proxied/pointed
// during local development (see src/services/api.js).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.VITE_API_PROXY_TARGET || 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
