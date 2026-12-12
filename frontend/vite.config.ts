import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
    globals: true, // lets Testing Library clean up after each test
  },
  server: {
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
