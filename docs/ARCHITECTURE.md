# Arsitektur

Semua berjalan di browser. Tidak ada backend, akun, atau database, karena MVP hanya menyimpan progres satu orang di satu perangkat.

```text
 Halaman (src/pages)
   |  membaca data             ^
   |  memanggil addRecord      |  tampilan ikut berubah
   v                           |
 AppDataContext (src/context)  -- satu sumber data untuk semua halaman
   |
   v
 storage.js (src/services)     -- memeriksa, membaca, menyimpan
   |
   v
 LocalStorage browser
```

## Isi folder `src`

| Folder atau file | Tugas |
|---|---|
| `main.jsx` | Titik awal aplikasi |
| `App.jsx` | Daftar alamat dan halamannya |
| `pages/` | Satu folder untuk setiap halaman |
| `components/` | Bagian tampilan yang dipakai berulang, misalnya tombol pilihan dan garis langkah |
| `data/` | Materi dan aturan tetap: level, unit, pilihan target |
| `i18n/` | Teks antarmuka, `en.js` dan `id.js` |
| `context/` | Data yang dipakai bersama |
| `hooks/` | Fungsi bantu React, misalnya `useI18n` |
| `services/` | Penghubung ke luar aplikasi, LocalStorage (`storage.js`) dan suara browser (`speech.js`) |
| `utils/` | Perhitungan, misalnya langkah berikutnya (`progress.js`) dan soal kuis (`quiz.js`) |
| `styles/` | CSS. Warna ada di `tokens.css` |
| `test/` | Tes otomatis |

## Data yang disimpan

Kunci LocalStorage: `english-practice`.

```json
{
  "version": 1,
  "settings": { "language": "id", "name": "Rani", "level": "A2", "goal": 3, "onboarded": true },
  "records": [{ "skill": "vocabulary", "level": "A2", "step": 1, "at": "2026-12-22T13:00:00.000Z" }],
  "favorites": []
}
```

Setiap langkah yang selesai menjadi satu catatan di `records`. Langkah kuis juga membawa nilai, misalnya `"score": { "correct": 10, "total": 12 }`. `favorites` berisi kata yang ditandai bintang. Angka seperti "3 dari 4 langkah" selalu dihitung dari catatan itu, tidak pernah disimpan terpisah. Jadi angka di semua halaman pasti sama.

`version` disiapkan supaya data lama bisa diubah dengan aman kalau bentuknya berganti.

## Alur modul Vocabulary

| Alamat | File | Dicatat selesai saat |
|---|---|---|
| `/learn` | `pages/path/LearningPathPage.jsx` | |
| `/learn/a2-vocabulary` | `pages/lesson/LessonPage.jsx` | |
| `/learn/a2-vocabulary/1` | `pages/vocabulary/WordStep.jsx` | Tombol lanjut ditekan |
| `/learn/a2-vocabulary/2` | `pages/vocabulary/WordStep.jsx` | Tombol lanjut ditekan |
| `/learn/a2-vocabulary/3` | `pages/vocabulary/FlashcardStep.jsx` | Semua kartu dinilai |
| `/learn/a2-vocabulary/4` | `pages/vocabulary/QuizStep.jsx`, `QuizResult.jsx` | Soal terakhir dijawab |

`VocabularyStepPage.jsx` memilih langkah dari alamat, menolak langkah yang dilompati, dan mencatat hasilnya. Sebuah unit terbuka otomatis kalau materinya ada di `data/vocabulary/index.js`.

## Keputusan penting

- **Bahasa:** halaman tidak menulis teks langsung, tetapi memanggil `t('kunci')`. Kalimat latihan disimpan terpisah karena selalu berbahasa Inggris. Pengguna baru mengikuti bahasa browsernya.
- **Data tidak langsung dipercaya:** isi LocalStorage bisa diubah lewat DevTools, jadi `sanitizeData` memeriksanya setiap kali dibaca.
- **Gagal menyimpan diberitahukan:** kalau penyimpanan penuh atau diblokir, pengguna melihat peringatan dan tombol coba lagi.
- **Data rusak tidak dibuang:** salinannya disimpan di `english-practice-unreadable`.
- **Audio:** memakai Speech Synthesis bawaan browser. Kalau tidak tersedia, pengguna diberi tahu dan teksnya tetap bisa dibaca.
- **Kuis:** soal dan pilihan diacak setiap kali dibuka. Kalau halaman ditutup di tengah kuis, kuisnya mulai dari awal dan tidak ada nilai yang dicatat.

## Kalau nanti memakai Supabase

Ganti isi `services/storage.js`. `AppDataContext` juga perlu disesuaikan, karena membaca data dari server butuh waktu tunggu.
