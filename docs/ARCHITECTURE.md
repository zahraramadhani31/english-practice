# Arsitektur

Aplikasi berjalan di browser dan bisa dicoba tanpa akun, tetapi progres hanya disimpan kalau pengguna masuk dengan Google.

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
 LocalStorage (dengan akun) atau SessionStorage (tanpa akun)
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
| `services/` | Penghubung ke luar aplikasi, LocalStorage (`storage.js`), suara browser (`speech.js`), dan Supabase (`cloud.js`) |
| `utils/` | Perhitungan, misalnya langkah berikutnya (`progress.js`), soal kuis (`quiz.js`), dan pemeriksaan jawaban (`answers.js`) |
| `styles/` | CSS. Warna ada di `tokens.css` |
| `test/` | Tes otomatis |

## Data yang disimpan

Kunci: `english-practice`. Dengan akun, datanya ada di LocalStorage dan Supabase. Tanpa akun, datanya ada di SessionStorage: bertahan saat halaman dimuat ulang atau saat pergi ke Google untuk masuk, dan hilang saat tab ditutup. Kalau login belum diatur di `.env.local`, data tamu tetap memakai LocalStorage.

```json
{
  "version": 1,
  "settings": { "language": "id", "name": "Rani", "level": "A2", "goal": 3, "avatar": null, "onboarded": true },
  "records": [{ "skill": "vocabulary", "level": "A2", "step": 1, "at": "2026-12-22T13:00:00.000Z" }],
  "favorites": []
}
```

Setiap langkah yang selesai menjadi satu catatan di `records`. Langkah kuis juga membawa nilai, misalnya `"score": { "correct": 10, "total": 12 }`. `favorites` berisi kata yang ditandai bintang. `owner`, `changedAt`, dan `clearedAt` dipakai untuk akun. Angka seperti "3 dari 4 langkah" selalu dihitung dari catatan itu, tidak pernah disimpan terpisah. Jadi angka di semua halaman pasti sama.

`version` disiapkan supaya data lama bisa diubah dengan aman kalau bentuknya berganti.

## Progres, favorit, dan foto profil

- `/progress` (`pages/progress/`) menghitung semuanya dari `records` lewat `utils/progress.js`. Hari dihitung menurut jam perangkat. Setiap langkah yang diselesaikan dihitung sebagai aktivitas, termasuk mengulang.
- `/favorites` (`pages/favorites/`) mencocokkan kata berbintang dengan materi kosakata di semua level.
- `settings.avatar` berisi `null` (otomatis: foto Google atau huruf awal), `initial`, nama karakter dari `components/avatar/animals.jsx`, atau foto unggahan.
- Foto unggahan dikecilkan di browser oleh `utils/image.js` menjadi JPEG 192 x 192, lalu disimpan sebagai teks di `learning_data`. Jadi tidak perlu tempat penyimpanan file atau SQL baru. Data tersembunyi di foto, seperti lokasi, tidak ikut.
- `sanitizeData` hanya menerima nama karakter yang dikenal dan foto JPEG kecil. Alamat gambar dari luar ditolak.

## Alur modul Vocabulary

| Alamat | File | Dicatat selesai saat |
|---|---|---|
| `/learn` | `pages/path/LearningPathPage.jsx` | |
| `/learn/a2-vocabulary` | `pages/lesson/LessonPage.jsx` | |
| `/learn/a2-vocabulary/1` | `pages/vocabulary/WordStep.jsx` | Tombol lanjut ditekan |
| `/learn/a2-vocabulary/2` | `pages/vocabulary/WordStep.jsx` | Tombol lanjut ditekan |
| `/learn/a2-vocabulary/3` | `pages/vocabulary/FlashcardStep.jsx` | Semua kartu dinilai |
| `/learn/a2-vocabulary/4` | `pages/vocabulary/QuizStep.jsx` | Soal terakhir dijawab |

## Alur modul Grammar

Alamatnya sama, misalnya `/learn/a2-grammar/3`.

| Langkah | File | Isi |
|---|---|---|
| 1 dan 2 | `pages/grammar/PatternStep.jsx` | Pola dan contoh |
| 3 | `pages/grammar/GrammarQuizStep.jsx` | Pilih atau isi. Tidak menyimpan nilai |
| 4 | `pages/grammar/GrammarQuizStep.jsx` | Perbaiki kalimat. Nilainya disimpan |

## Alur modul Listening

| Langkah | File | Isi |
|---|---|---|
| 1 | `pages/listening/ListeningWordStep.jsx` | Kata yang akan terdengar |
| 2 | `pages/listening/ListeningQuizStep.jsx` | Gagasan utama, satu soal, langsung lanjut |
| 3 | `pages/listening/ListeningQuizStep.jsx` | Detail, lima soal. Nilainya disimpan |
| 4 | `pages/listening/TranscriptStep.jsx` | Teks lengkap, terjemahan, dan baris jawaban |

Nilai diambil dari langkah 3, bukan 4, karena transkrip menunjukkan semua jawaban.

`AudioPlayer.jsx` mengirim semua baris ke `services/speech.js`, yang membacakannya satu per satu. Kalau suara gagal atau tidak mulai dalam 4 detik, teksnya ditampilkan. Pengguna juga bisa memilih membaca.

## Alur modul Speaking

| Langkah | File | Isi |
|---|---|---|
| 1 | `pages/grammar/PatternStep.jsx` | Kalimat bantuan. Tampilannya sama dengan pola Grammar |
| 2 | `pages/speaking/SampleStep.jsx` | Contoh jawaban, bisa didengarkan dan dibaca sendiri (`ReadAloud.jsx`) |
| 3 | `pages/speaking/SpeakStep.jsx` | Merekam (`SpeakTimer.jsx`), bicara tanpa rekaman, atau menulis dan mendikte (`WriteAnswer.jsx`) |
| 4 | `pages/speaking/SelfCheckStep.jsx` | Memeriksa sendiri. Tidak ada nilai yang disimpan |

Jawaban tertulis dan rekaman dibawa dari langkah 3 ke 4 oleh `SpeakingStepPage.jsx`. Keduanya hanya ada di memori, jadi hilang saat halaman dimuat ulang atau saat pengguna keluar dari unit.

- **Rekaman** (`services/microphone.js`, `hooks/useRecorder.js`): izin baru diminta setelah tombol rekam ditekan. Mikrofon dimatikan saat selesai, saat waktu habis, dan saat halaman ditinggalkan.
- **Penanda mikrofon** (`services/cue.js`): bunyi naik saat mulai, bunyi turun saat selesai, ditambah tanda merah di layar. Rekaman didahului hitung mundur 3 detik, dan garis yang bergerak menunjukkan suara asli dari mikrofon.
- **Dikte** (`services/dictation.js`): satu kali tekan untuk satu kalimat. Suaranya bisa dikirim browser ke layanannya sendiri, jadi penjelasannya ditulis di atas tombol. Tombolnya tidak muncul kalau browser tidak mendukung.
- **Cek kata terdengar** (`utils/reading.js`): teks dari browser dibandingkan dengan kalimat contoh sesuai urutan kata. Bentuk singkat dan angka disamakan dulu, misalnya "7:30" dan "seven thirty". Nama orang tidak dihitung. Hasilnya tidak disimpan dan bukan skor pelafalan.
- Rekam dan dikte sengaja dipisah, karena sebagian HP tidak bisa menjalankan keduanya bersamaan.

**Untuk masukan AI nanti:** tempatnya di `SelfCheckStep.jsx`, yang sudah menerima `answer.text`. Permintaannya harus lewat server, karena API key tidak boleh ada di kode React.

## Bagian yang dipakai semua modul

- `pages/lesson/StepPage.jsx` membaca langkah dari alamat, menolak langkah yang dilompati, dan mencatat hasilnya. Isinya diserahkan ke `VocabularyStepPage`, `GrammarStepPage`, `ListeningStepPage`, atau `SpeakingStepPage`.
- `components/learning/Quiz.jsx` menampilkan soal satu per satu, dan `QuizResult.jsx` menampilkan hasilnya.
- Sebuah unit terbuka otomatis kalau materinya ada di `index.js` pada `data/vocabulary`, `data/grammar`, `data/listening`, atau `data/speaking`.

## Memeriksa jawaban yang diketik

`utils/answers.js` menyamakan huruf besar, spasi, koma, titik akhir, dan bentuk singkat (`didn't` = `did not`), lalu mencocokkannya dengan daftar jawaban di file materi. Jadi kalimat yang benar tetapi tidak ada di daftar tetap dianggap belum tepat. Kalau menemukan yang seperti itu, tambahkan ke `answers` pada soalnya.

## Keputusan penting

- **Bahasa:** halaman tidak menulis teks langsung, tetapi memanggil `t('kunci')`. Kalimat latihan disimpan terpisah karena selalu berbahasa Inggris. Pengguna baru mengikuti bahasa browsernya.
- **Data tidak langsung dipercaya:** isi LocalStorage bisa diubah lewat DevTools, jadi `sanitizeData` memeriksanya setiap kali dibaca.
- **Gagal menyimpan diberitahukan:** kalau penyimpanan penuh atau diblokir, pengguna melihat peringatan dan tombol coba lagi.
- **Data rusak tidak dibuang:** salinannya disimpan di `english-practice-unreadable`.
- **Audio:** memakai Speech Synthesis bawaan browser. Kalau tidak tersedia, pengguna diberi tahu dan teksnya tetap bisa dibaca. Suara berbeda untuk tiap pembicara dipilih dari suara yang terpasang; kalau tidak ada, nadanya yang dibedakan.
- **Kuis:** pilihan jawaban diacak setiap kali dibuka. Urutan soal hanya diacak di Vocabulary. Kalau halaman ditutup di tengah kuis, kuisnya mulai dari awal dan tidak ada nilai yang dicatat.

## Akun dan sinkronisasi

```text
 Halaman -> AppDataContext -> LocalStorage        (selalu, langsung)
                  |
                  v
           AccountContext -> cloud.js -> Supabase  (hanya kalau pengguna masuk)
```

- **Browser disimpan lebih dulu**, lalu dikirim ke akun sekitar satu detik kemudian. Saat offline, belajar tetap bisa dan progresnya dikirim setelah online.
- **Penggabungan ada di `utils/merge.js`.** Langkah selesai dari dua perangkat digabung. Pengaturan dan kata favorit mengikuti perubahan terbaru. Progres yang sudah dihapus tidak muncul lagi, karena waktu penghapusannya ikut disimpan (`clearedAt`).
- **`owner`** menandai data di browser ini milik akun siapa. Keluar mengosongkan browser. Kalau akun lain masuk di browser yang sama, datanya tidak dicampur, dan progres akun lama yang belum terkirim di browser itu hilang.
- **Kebijakan privasi** ada di `data/privacy.js`. Perbarui setiap kali aplikasi menyimpan atau mengirim data baru.
- **Keamanan dijaga database, bukan tampilan.** Aturan di `supabase/setup.sql` membuat setiap orang hanya bisa membaca dan mengubah barisnya sendiri.
