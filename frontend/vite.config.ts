import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5173 },
  // The lazily loaded dashboard chunk carries Recharts (~500 kB min, ~140 kB gzip).
  build: { chunkSizeWarningLimit: 600 }
});
