import { loadEnv } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// Semua yang berawalan VITE_ bisa dibaca siapa pun yang membuka web ini.
// Kalau kunci rahasia Supabase tertempel di sini, hentikan sebelum ikut terunggah.
function stopIfSecretKey(mode) {
  for (const [name, value] of Object.entries(loadEnv(mode, process.cwd(), 'VITE_'))) {
    const [, payload = ''] = value.split('.');
    const isOldSecret = value.startsWith('eyJ') && Buffer.from(payload, 'base64').toString().includes('service_role');
    if (value.startsWith('sb_secret_') || isOldSecret) {
      throw new Error(`${name} berisi kunci RAHASIA. Ganti dengan kunci yang diawali sb_publishable_.`);
    }
  }
}

export default defineConfig(({ mode }) => {
  stopIfSecretKey(mode);
  return {
    plugins: [react()],
    test: {
      // jsdom = browser tiruan, supaya komponen React bisa diuji lewat terminal.
      environment: 'jsdom',
      setupFiles: './src/test/setup.js',
      // Tes tidak boleh memakai Supabase sungguhan, walaupun .env.local sudah diisi.
      env: { VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '', VITE_CONTACT_EMAIL: '' },
    },
  };
});
