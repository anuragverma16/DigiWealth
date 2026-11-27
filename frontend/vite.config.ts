import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Site settings. These replace frontend/.env.
const BACKEND_URL = 'https://backend.digiwealthhq.com'; // live backend (Hostinger cloud panel)
const WHATSAPP_NUMBER = '919211245400';

// https://vitejs.dev/config/
export default defineConfig(({ command }) => ({
  plugins: [react()],
  define: {
    // Local dev (`vite` / `npm run dev`): empty, so every API call uses the same origin
    // and the Vite proxy below forwards /api to the local backend.
    // Production build: the live backend URL.
    'import.meta.env.VITE_BACKEND_URL': JSON.stringify(command === 'serve' ? '' : BACKEND_URL),
    'import.meta.env.VITE_WHATSAPP_NUMBER': JSON.stringify(WHATSAPP_NUMBER),
  },
  server: {
    proxy: {
      // Local dev: forward /api/* to the local backend (must match PORT in backend/.env)
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
      },
    },
  },
  preview: {
    proxy: {
      '/api': {
        target: 'https://latest.digicorewealthbuilders.com',
        changeOrigin: true,
      },
    },
  },
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
}));
