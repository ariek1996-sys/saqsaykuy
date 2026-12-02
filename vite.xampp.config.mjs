import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Configuración de build estático de Vite para Apache (XAMPP / htdocs).
 * Compila la aplicación React con Code Splitting y apunta las peticiones
 * de reservas a la API PHP + MySQL (./api/reservations.php).
 */
export default defineConfig({
  base: './',
  plugins: [react()],
  define: {
    'import.meta.env.VITE_API_BASE': JSON.stringify('./api/reservations.php')
  },
  build: {
    outDir: 'dist-xampp',
    emptyOutDir: true,
    rollupOptions: {
      input: 'index.xampp.html'
    }
  }
});
