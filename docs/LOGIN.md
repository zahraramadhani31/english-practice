# Mengaktifkan login Google

Selama langkah ini belum selesai, tombol masuk tidak muncul dan aplikasi berjalan seperti biasa.
Nama tombol di Supabase dan Google bisa sedikit berubah.

## 1. Supabase

1. Buat proyek di [supabase.com](https://supabase.com). Simpan kata sandi databasenya di tempat aman.
2. Buka **SQL Editor**, tempel semua isi `supabase/setup.sql`, lalu klik **Run**. Cukup sekali.
3. Buka **Authentication > URL Configuration**:
   - **Site URL:** alamat web kamu, misalnya `https://nama-aplikasi.vercel.app`
   - **Redirect URLs:** tambahkan `https://nama-aplikasi.vercel.app/auth/callback` dan `http://localhost:5173/auth/callback`
4. Buka **Authentication > Sign In / Providers > Google**, lalu salin **Callback URL**-nya untuk langkah berikutnya.

## 2. Google Cloud

1. Buat proyek di [console.cloud.google.com](https://console.cloud.google.com), lalu buka **Google Auth Platform**. Kalau selalu dilempar ke halaman free trial, buat proyeknya di [console.firebase.google.com](https://console.firebase.google.com), lalu buka `https://console.cloud.google.com/auth/overview?project=ID-PROYEK`.
2. Isi nama aplikasi dan email. Untuk **Audience**, pilih **External**.
3. Di **Data Access**, pastikan hanya ada `openid`, `userinfo.email`, dan `userinfo.profile`.
4. Di **Clients**, buat client dengan jenis **Web application**:
   - **Authorized JavaScript origins:** `https://nama-aplikasi.vercel.app` dan `http://localhost:5173`
   - **Authorized redirect URIs:** Callback URL dari Supabase
5. Salin **Client ID** dan **Client Secret** ke halaman Google di Supabase, aktifkan, lalu simpan.
6. Selama statusnya **Testing**, hanya email di **Audience > Test users** yang bisa masuk.
7. Sebelum dibagikan ke orang lain, isi link berikut di **Branding**, lalu klik **Publish app** di **Audience**:
   - Halaman utama: `https://nama-aplikasi.vercel.app`
   - Kebijakan privasi: `https://nama-aplikasi.vercel.app/privacy`

Client Secret hanya ditempel di Supabase. Jangan ditaruh di kode, `.env.local`, GitHub, atau chat.

## 3. Hubungkan ke aplikasi

1. Di Supabase, klik **Connect**, lalu salin URL proyek dan kunci yang diawali `sb_publishable_`.
2. Salin `.env.example` menjadi `.env.local`, isi ketiganya (termasuk email kontak untuk halaman privasi), lalu jalankan ulang `npm run dev`.
3. Di Vercel, buka **Settings > Environment Variables**, tambahkan tiga nama yang sama, lalu lakukan **Redeploy**.

Kunci `sb_publishable_` boleh ada di browser. Kunci `sb_secret_` tidak boleh: kunci itu bisa membuka data semua orang. Kalau tertempel, `npm run dev` dan `npm run build` akan berhenti dengan peringatan.

## Kalau ada masalah

| Yang terjadi | Periksa |
|---|---|
| Tombol masuk tidak muncul | Dua variabel di `.env.local` atau Vercel sudah terisi, dan aplikasinya sudah dijalankan ulang |
| `redirect_uri_mismatch` di halaman Google | Callback URL Supabase harus sama persis di Google Cloud |
| Setelah masuk malah kembali ke halaman depan | Alamat `/auth/callback` sudah ada di Redirect URLs |
| "Kamu belum berhasil masuk" | `setup.sql` sudah dijalankan, dan proyek Supabase tidak sedang dijeda |

Proyek Supabase gratis dijeda kalau hampir tidak dipakai selama satu minggu. Aktifkan lagi dari dashboard Supabase. Selama dijeda, progres tetap tersimpan di browser.
