// Isi halaman kebijakan privasi. Kalau aplikasi mulai menyimpan atau mengirim data baru, perbarui di sini juga.
export const UPDATED_AT = '2026-12-25';

// Email yang bisa dihubungi pengguna, diisi di .env.local dan Vercel. Akan terlihat oleh semua orang.
export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL ?? '';

export const privacySections = [
  {
    title: { en: 'Without an account', id: 'Tanpa akun' },
    items: [
      { en: 'Your name, profile picture, level, goal, finished steps, quiz results and favorite words stay in the open tab and are gone when you close it. We can’t see them.', id: 'Nama, foto profil, level, target, langkah selesai, hasil kuis, dan kata favoritmu hanya ada di tab yang sedang terbuka, dan hilang saat tabnya ditutup. Kami tidak bisa melihatnya.' },
    ],
  },
  {
    title: { en: 'When you sign in with Google', id: 'Saat kamu masuk dengan Google' },
    items: [
      { en: 'Google gives us your name, email address, profile picture and Google account ID. We use them only to recognize your account.', id: 'Google memberi kami nama, alamat email, foto profil, dan ID akun Google-mu. Kami memakainya hanya untuk mengenali akunmu.' },
      { en: 'We save your settings, finished steps, quiz results and favorite words so you can use them on your other devices.', id: 'Kami menyimpan pengaturan, langkah selesai, hasil kuis, dan kata favoritmu supaya bisa dipakai di perangkatmu yang lain.' },
      { en: 'If you upload a profile picture, your browser makes it small first. Only the small copy is saved to your account, and other learners can’t see it. If you use your Google photo, it loads from Google.', id: 'Kalau kamu mengunggah foto profil, browsermu mengecilkannya dulu. Hanya salinan kecil itu yang disimpan di akunmu, dan pengguna lain tidak bisa melihatnya. Kalau memakai foto Google, fotonya dimuat dari Google.' },
      { en: 'We never see your Google password, and we can’t read your Gmail, contacts or files.', id: 'Kami tidak pernah melihat kata sandi Google-mu, dan tidak bisa membaca Gmail, kontak, atau filemu.' },
    ],
  },
  {
    title: { en: 'What we don’t do', id: 'Yang tidak kami lakukan' },
    items: [
      { en: 'We don’t sell your data, show ads or use visitor tracking.', id: 'Kami tidak menjual datamu, tidak menampilkan iklan, dan tidak memakai pelacak pengunjung.' },
      { en: 'We don’t use your microphone. Answers you write in speaking practice aren’t saved.', id: 'Kami tidak memakai mikrofonmu. Jawaban yang kamu tulis di latihan berbicara tidak disimpan.' },
    ],
  },
  {
    title: { en: 'Services we use', id: 'Layanan yang kami pakai' },
    items: [
      { en: 'Supabase stores accounts and progress. Vercel hosts this website. Google handles sign-in. They may record technical details, such as your IP address, under their own policies.', id: 'Supabase menyimpan akun dan progres. Vercel menjalankan web ini. Google mengurus proses masuk. Mereka bisa mencatat data teknis, seperti alamat IP, sesuai kebijakan masing-masing.' },
      { en: 'Your browser reads the English audio aloud. Some browsers send that sentence to their own service to create the voice.', id: 'Audio bahasa Inggris dibacakan oleh browsermu. Sebagian browser mengirim kalimat itu ke layanannya sendiri untuk membuat suaranya.' },
    ],
  },
  {
    title: { en: 'Deleting your data', id: 'Menghapus datamu' },
    items: [
      { en: 'We keep your account data until you delete it. To do that, open Profile & settings and choose “Delete my account”.', id: 'Data akunmu disimpan sampai kamu menghapusnya. Caranya, buka Profil & pengaturan, lalu pilih “Hapus akun saya”.' },
      { en: 'Without an account, just close the tab.', id: 'Kalau tanpa akun, cukup tutup tabnya.' },
    ],
  },
];
