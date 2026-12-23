# Catatan pengujian, tahap 1 sampai 5

Tanggal: 23 Desember 2026.

## Tes otomatis (`npm test`): 53 lolos

- Penyimpanan: data baru, simpan dan baca ulang, nilai tidak valid, data rusak, penyimpanan diblokir.
- Progres: langkah berulang, aktivitas hari ini, sapaan menurut jam.
- Bahasa: kunci dan isian `en.js` dan `id.js` sama.
- Materi: 12 kata lengkap di setiap level, tidak ada kata atau arti yang sama dalam satu unit.
- Kuis: empat pilihan berbeda, satu jawaban benar, batas 60%.
- Modul Vocabulary: dari dashboard sampai hasil kuis, nilai rendah, langkah yang dilompati, suara tersedia dan tidak tersedia.
- Modul Grammar: semua soal bisa dijawab benar, soal perbaikan memang salah, jawaban ketik yang diterima dan ditolak, alur dari halaman unit sampai hasil.
- Modul Listening: setiap soal detail punya baris jawaban di audio, alur sampai transkrip, putar dan berhenti, suara gagal, memilih membaca. Suaranya tiruan.
- Modul Speaking: alur dengan jawaban tertulis, jumlah kalimat minimal, timer berjalan sampai habis, jawaban tidak tersimpan di browser.
- Learning path: melihat level lain, mengganti level, alamat yang salah.
- Alur: onboarding lengkap, level wajib dipilih, tidak bisa melompati langkah, Settings, hapus progres dengan konfirmasi.

## Dicoba di Google Chrome

- Lebar layar 320, 390, 768, dan 1440 px: tidak ada halaman yang bergeser ke samping, tombol minimal 44 px.
- Data tetap ada setelah halaman dimuat ulang, dan ikut berubah di tab lain.
- Fokus pindah ke judul saat ganti halaman, Escape menutup dialog, fokus awal dialog di tombol aman.
- Tidak ada error di konsol dan tidak ada permintaan ke server lain.

- Seluruh langkah Vocabulary A2 diselesaikan di 320, 390, 768, 1000, dan 1440 px, dan langkah kartu serta kuis B2 di 320, 390, dan 1000 px.
- Seluruh langkah Grammar diselesaikan sekali di setiap level: A2 di 1440, A1 di 1000, B1 di 768, B2 di 390, dan C1 di 320 px.
- Seluruh langkah Listening diselesaikan sekali di setiap level: A2 di 1440, A1 di 1000, B1 di 768, B2 di 390, dan C1 di 320 px. Pemutar diuji dengan suara tiruan (A2, B1, B2) dan tanpa suara (A1, C1).
- Seluruh langkah Speaking diselesaikan sekali di setiap level: A2 di 1440, A1 di 1000, B1 di 768, B2 di 390, dan C1 di 320 px. Timer dijalankan selama 2 detik; sampai habis hanya diuji di tes otomatis.
- Penjelasan jawaban tidak tertutup tombol bawah di layar kecil.
- Penyimpanan diblokir: belajar tetap bisa lanjut dan peringatan muncul.

## Belum diuji

- Mengetik dengan keyboard layar di HP.
- Suara yang benar-benar terdengar. Yang diuji hanya perintahnya.

- Firefox, Safari, dan Edge.
- HP sungguhan dan pembaca layar.
- Pengguna asli.
- Isi terjemahan dan contoh kalimat oleh guru atau dosen bahasa Inggris.
