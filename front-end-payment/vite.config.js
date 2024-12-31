import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()], // React plugin for Vite
  server: {
    hmr: true, // Enable Hot Module Replacement (default is true)
  },
});


