# English Practice

Aplikasi web untuk latihan bahasa Inggris A1 sampai C1: Vocabulary, Grammar, Listening, dan Speaking.

**Status: coding tahap 8.** Keempat modul sudah bisa dipakai di semua level, dan pengguna bisa masuk dengan Google. Ini masih MVP: masukan AI belum ada, dan materinya belum diperiksa guru.

| Bagian | Status |
|---|---|
| Welcome dan onboarding | Selesai |
| Pilihan bahasa (English dan Indonesia) | Selesai |
| Penyimpanan progres | Selesai: tersimpan kalau masuk, tanpa akun hilang saat tab ditutup |
| Profile & settings | Selesai |
| Learning path | Selesai |
| Modul Vocabulary, 12 kata di setiap level A1 sampai C1 | Selesai, isi belum diperiksa guru |
| Modul Grammar, satu unit di setiap level A1 sampai C1 | Selesai, isi belum diperiksa guru |
| Modul Listening, satu unit di setiap level A1 sampai C1 | Selesai, isi belum diperiksa guru |
| Modul Speaking, satu unit di setiap level A1 sampai C1 | Selesai, isi belum diperiksa guru. Pengguna menilai sendiri, tanpa skor |
| Hasil kuis | Selesai |
| Dashboard | Selesai: langkah berikutnya, target, progres, aktivitas terbaru |
| Masuk dengan Google, progres tersimpan di akun | Selesai, perlu diaktifkan: lihat [docs/LOGIN.md](docs/LOGIN.md) |
| Foto profil | Selesai: foto Google, unggah sendiri, karakter, atau huruf awal |
| Progres saya | Selesai: 7 hari terakhir, ringkasan level, riwayat |
| Kata favorit | Selesai |
| Rekam jawaban dan putar ulang | Selesai: rekamannya tidak disimpan, tanpa skor |
| Dikte, ucapan jadi teks | Selesai, hanya di browser yang mendukung, terutama Chrome dan Edge |
| Cek kata terdengar saat membaca contoh | Selesai, di browser yang sama. Bukan skor pelafalan |
| Masukan AI | Belum dibuat |

## Yang perlu dipasang

- [Node.js](https://nodejs.org) versi LTS, minimal 22.12 atau 24. Cek dengan `node -v`.
- VS Code.

## Menjalankan aplikasi

1. Ekstrak ZIP, lalu di VS Code pilih **File > Open Folder** dan buka folder `english-practice`.
2. Buka terminal lewat **Terminal > New Terminal**.
3. Jalankan `npm install`. Ini mengunduh paket ke folder `node_modules` dan cukup sekali.
4. Jalankan `npm run dev`. Terminal menampilkan alamat, biasanya `http://localhost:5173`.
5. Buka alamat itu di browser. Hentikan aplikasi dengan `Ctrl + C`.

## Perintah

| Perintah | Kegunaan |
|---|---|
| `npm run dev` | Menjalankan aplikasi saat coding, layar berubah otomatis setiap file disimpan |
| `npm test` | Menjalankan semua tes otomatis |
| `npm run build` | Membuat versi siap unggah di folder `dist` |
| `npm run preview` | Mencoba hasil build |

## Mengubah isi

- Kata, arti, dan contoh kalimat: `src/data/vocabulary/`, satu file untuk setiap level.
- Pola, contoh, dan soal grammar: `src/data/grammar/`, satu file untuk setiap level.
- Kata, dialog, dan soal listening: `src/data/listening/`, satu file untuk setiap level.
- Kalimat bantuan, pertanyaan, dan daftar periksa speaking: `src/data/speaking/`, satu file untuk setiap level.
- Nama pembuat di bagian bawah halaman: `CREATOR` di `src/data/constants.js`.
- Teks tombol dan judul: `src/i18n/en.js` dan `src/i18n/id.js`.

## Kalau ada masalah

| Pesan | Penyebab dan solusi |
|---|---|
| `npm is not recognized` | Node.js belum terpasang, atau VS Code belum dibuka ulang setelah memasangnya |
| `running scripts is disabled on this system` | PowerShell membatasi skrip. Klik panah di sebelah tombol + terminal, lalu pilih Command Prompt |
| `Could not read package.json` | Terminal ada di folder yang salah. Buka folder yang berisi `package.json` |
| `Unsupported engine` | Versi Node terlalu lama. Pasang versi LTS terbaru |
| `Port 5173 is in use` | Aplikasi lama masih berjalan. Hentikan dengan `Ctrl + C`, lalu jalankan lagi. Kalau memakai alamat lain, progresmu tidak terlihat di sana |
| Mikrofon diblokir | Klik ikon di sebelah kiri alamat web, izinkan Mikrofon, lalu muat ulang halaman |
| Suara tidak terdengar | Cek volume. Suara berasal dari browser dan perangkatmu, jadi coba Chrome atau Edge |

## Mengulang dari awal

Untuk melihat Welcome lagi, buka DevTools (`F12`) > Application > Local Storage, hapus `english-practice`, lalu muat ulang halaman.

## Dependensi

| Paket | Alasan |
|---|---|
| `react`, `react-dom` | Membangun tampilan |
| `react-router` | Pindah halaman |
| `@fontsource-variable/inter` | Font Inter ikut di aplikasi, tidak diambil dari server lain |
| `@supabase/supabase-js` | Masuk dengan Google dan menyimpan progres ke akun |
| `vite`, `@vitejs/plugin-react` | Menjalankan dan membangun proyek |
| `vitest`, `jsdom`, `@testing-library/*` | Tes otomatis, tidak ikut ke pengguna |

Pengaturan Supabase ada di `.env.local`, yang tidak ikut ke GitHub. Tanpa file itu aplikasi tetap berjalan, hanya tanpa login.

Penjelasan cara kerjanya ada di [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), catatan pengujian di [docs/TESTING.md](docs/TESTING.md).
