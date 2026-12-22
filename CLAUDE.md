# English Practice

Aplikasi latihan bahasa Inggris A1 sampai C1 (Vocabulary, Grammar, Listening, Speaking). React + Vite + JavaScript, tanpa backend dan tanpa AI API di MVP. Pemiliknya mahasiswa yang masih belajar JavaScript.

## Perintah

- `npm run dev`, `npm test`, `npm run build`

## Struktur

Lihat `docs/ARCHITECTURE.md`.

## Aturan

- Jelaskan perubahan dalam bahasa Indonesia yang sederhana, sebutkan nama dan lokasi file.
- Kerjakan satu fitur per tahap. Jalankan `npm test` dan `npm run build` sebelum menyatakan selesai.
- Teks antarmuka selalu lewat `t('kunci')`, ditambahkan ke `en.js` dan `id.js` sekaligus. Bahasa Inggrisnya American English.
- Kalimat latihan selalu bahasa Inggris. Artinya tampil di bawahnya hanya kalau antarmuka berbahasa Indonesia.
- Arti pilihan jawaban baru tampil setelah jawaban diperiksa.
- LocalStorage hanya disentuh oleh `services/storage.js`.
- Angka progres dihitung dari `records`. Jangan menyimpan atau mengarang angka.
- Warna hanya dari `styles/tokens.css`. Sudut 10 px untuk kontrol, 16 px untuk kartu.
- Jangan membuat tombol tanpa fungsi. Fitur yang belum ada harus ditulis jelas.
- Jangan mengklaim menilai pelafalan. Mikrofon tidak dipakai.
- Jangan menambah dependensi tanpa alasan.
