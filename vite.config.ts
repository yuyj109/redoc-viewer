import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  build: {
    // Redoc ships its React renderer as one module (~2,266 kB), loaded on demand.
    chunkSizeWarningLimit: 2300,
  },
  server: {
    open: true,
  },
});
