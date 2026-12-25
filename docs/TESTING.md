# Catatan pengujian, tahap 1 sampai 8

Tanggal: 25 Desember 2026.

## Tes otomatis (`npm test`): 98 lolos

- Penyimpanan: data baru, simpan dan baca ulang, nilai tidak valid, data rusak, penyimpanan diblokir.
- Progres: langkah berulang, aktivitas hari ini, sapaan menurut jam.
- Bahasa: kunci dan isian `en.js` dan `id.js` sama.
- Materi: 12 kata lengkap di setiap level, tidak ada kata atau arti yang sama dalam satu unit.
- Kuis: empat pilihan berbeda, satu jawaban benar, batas 60%.
- Modul Vocabulary: dari dashboard sampai hasil kuis, nilai rendah, langkah yang dilompati, suara tersedia dan tidak tersedia.
- Modul Grammar: semua soal bisa dijawab benar, soal perbaikan memang salah, jawaban ketik yang diterima dan ditolak, alur dari halaman unit sampai hasil.
- Modul Listening: setiap soal detail punya baris jawaban di audio, alur sampai transkrip, putar dan berhenti, suara gagal, memilih membaca. Suaranya tiruan.
- Modul Speaking: alur dengan jawaban tertulis, jumlah kalimat minimal, timer berjalan sampai habis, jawaban tidak tersimpan di browser.
- Mikrofon: merekam, memutar, mengulang, izin ditolak, mikrofon dicabut, dan mikrofon mati saat halaman ditinggalkan. Mikrofonnya tiruan.
- Penanda mikrofon: hitung mundur, membatalkannya, dan urutan bunyi mulai dan selesai.
- Dikte: menyusun kalimat, tidak ada suara, diblokir, dan layanan mati. Pengenal suaranya tiruan.
- Cek kata terdengar: angka, bentuk singkat, kata terlewat, kata tambahan, nama orang, dan semua kalimat contoh di setiap level.
- Akun: masuk, gagal masuk, penggabungan progres, offline, sesi berakhir, keluar, hapus akun, dan data akun lain tidak tercampur. Supabase diganti tiruan.
- Tanpa akun: progres hilang saat tab ditutup, dan ikut ke akun kalau pengguna masuk.
- Kebijakan privasi: bisa dibuka tanpa onboarding, dan ada di halaman masuk.
- Progres saya: tujuh hari terakhir, hari berturut-turut, riwayat, dan pengguna baru.
- Foto profil: memilih karakter, mengunggah, foto rusak, dan data avatar yang tidak valid ditolak.
- Kata favorit: daftar, melepas bintang, dan membatalkannya.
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

## Tahap 7, di Chrome dengan server tiruan

- Progres saya, Kata favorit, Settings, dan Dashboard di 320, 390, 768, dan 1440 px: tidak ada yang bergeser ke samping.
- Foto 12 megapiksel yang tersimpan miring dan berisi lokasi: hasilnya tegak, 192 x 192 px, tanpa data lokasi, dan muncul di perangkat kedua.
- File yang bukan foto: pesan muncul dan foto lama tetap dipakai.
- Foto Google tampil. Kalau gagal dimuat, huruf awal yang muncul.

## Tahap 8, di Chrome dengan mikrofon tiruan

- Merekam 3 detik, memutar, lalu memutar lagi di langkah 4, di 320, 390, 768, dan 1440 px. Rekamannya berisi suara dan hilang setelah keluar dari unit.
- Cek kata terdengar dengan pengenal suara tiruan, di 320, 390, 768, dan 1440 px.
- Mikrofon tidak ada dan izin ditolak: pesannya muncul dan latihan tetap bisa lanjut.

## Login

- Aturan di `supabase/setup.sql` dijalankan di PostgreSQL: pengguna lain tidak bisa membaca, mengubah, atau menghapus data orang, dan yang belum masuk ditolak.
- Alur masuk diuji di Chrome dengan pustaka Supabase asli dan server tiruan: batal di Google, dua perangkat, offline lalu online, ganti akun, dua tab, dan hapus akun.
- Tanpa akun, aplikasi tidak menghubungi Supabase.

## Belum diuji

- Merekam di HP. Rekaman di perangkat pemilik proyek sudah dicoba dan berfungsi.
- Hasil dikte dan cek kata terdengar yang sebenarnya, karena layanannya tidak bisa dijangkau dari tempat pengujian.
- Foto Google sungguhan. Login sungguhan sudah dicoba pemilik proyek di laptop dan HP.
- Mengetik dengan keyboard layar di HP.
- Suara yang benar-benar terdengar. Yang diuji hanya perintahnya.

- Firefox, Safari, dan Edge.
- HP sungguhan dan pembaca layar.
- Pengguna asli.
- Isi terjemahan dan contoh kalimat oleh guru atau dosen bahasa Inggris.
