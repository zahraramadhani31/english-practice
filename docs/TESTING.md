# Catatan pengujian, tahap 1 dan 2

Tanggal: 22 Desember 2026.

## Tes otomatis (`npm test`): 36 lolos

- Penyimpanan: data baru, simpan dan baca ulang, nilai tidak valid, data rusak, penyimpanan diblokir.
- Progres: langkah berulang, aktivitas hari ini, sapaan menurut jam.
- Bahasa: kunci dan isian `en.js` dan `id.js` sama.
- Materi: 12 kata lengkap di setiap level, tidak ada kata atau arti yang sama dalam satu unit.
- Kuis: empat pilihan berbeda, satu jawaban benar, batas 60%.
- Modul Vocabulary: dari dashboard sampai hasil kuis, nilai rendah, langkah yang dilompati, suara tersedia dan tidak tersedia.
- Learning path: melihat level lain, mengganti level, unit yang belum dibuka.
- Alur: onboarding lengkap, level wajib dipilih, tidak bisa melompati langkah, Settings, hapus progres dengan konfirmasi.

## Dicoba di Google Chrome

- Lebar layar 320, 390, 768, dan 1440 px: tidak ada halaman yang bergeser ke samping, tombol minimal 44 px.
- Data tetap ada setelah halaman dimuat ulang, dan ikut berubah di tab lain.
- Fokus pindah ke judul saat ganti halaman, Escape menutup dialog, fokus awal dialog di tombol aman.
- Tidak ada error di konsol dan tidak ada permintaan ke server lain.

- Seluruh langkah Vocabulary A2 diselesaikan di 320, 390, 768, 1000, dan 1440 px, dan langkah kartu serta kuis B2 di 320, 390, dan 1000 px.
- Penjelasan jawaban tidak tertutup tombol bawah di layar kecil.
- Penyimpanan diblokir: belajar tetap bisa lanjut dan peringatan muncul.

## Belum diuji

- Suara yang benar-benar terdengar. Yang diuji hanya perintahnya.

- Firefox, Safari, dan Edge.
- HP sungguhan dan pembaca layar.
- Pengguna asli.
- Isi terjemahan dan contoh kalimat oleh guru atau dosen bahasa Inggris.
