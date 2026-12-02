import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Configuración de desarrollo Vite conectando el frontend React de Saqsaykuy
 * al backend API REST de Laravel (http://127.0.0.1:8000/api/reservations).
 */
export default defineConfig({
  plugins: [react()],
  define: {
    'import.meta.env.VITE_API_BASE': JSON.stringify(
      process.env.VITE_API_BASE || 'http://127.0.0.1:8000/api/reservations'
    )
  },
  server: {
    port: 5173,
    open: false
  }
});
