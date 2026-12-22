import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    // jsdom = browser tiruan, supaya komponen React bisa diuji lewat terminal.
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
  },
});
