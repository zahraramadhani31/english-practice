// Satu-satunya file yang berbicara dengan Supabase: masuk, keluar, dan menyimpan data ke akun.
// Kunci publishable memang boleh ada di browser. Yang menjaga data adalah aturan di supabase/setup.sql.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

// Kalau belum diatur, semua tombol akun disembunyikan dan aplikasi berjalan seperti biasa.
export const isCloudEnabled = Boolean(url && key);

let clientPromise = null;

// Pustakanya baru diunduh saat dibutuhkan, jadi pengguna tanpa akun tidak ikut mengunduhnya.
function getClient() {
  clientPromise ??= import('@supabase/supabase-js').then(({ createClient }) =>
    createClient(url, key, { auth: { flowType: 'pkce' } }),
  );
  return clientPromise;
}

function check({ data, error }) {
  if (error) throw error;
  return data;
}

// Membuka halaman Google. Setelah selesai, pengguna kembali ke /auth/callback.
export async function signInWithGoogle() {
  const client = await getClient();
  check(
    await client.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback`, queryParams: { prompt: 'select_account' } },
    }),
  );
}

// Mengembalikan { id, email, photo }, atau null kalau tidak ada sesi yang masih berlaku.
export async function getCurrentUser() {
  const client = await getClient();
  check(await client.auth.initialize()); // menunggu kode dari Google selesai ditukar
  const { session } = check(await client.auth.getSession());
  if (!session) return null;
  const { id, email, user_metadata: google } = session.user;
  return { id, email: email ?? '', photo: google?.avatar_url ?? google?.picture ?? null };
}

export async function onSignedOut(callback) {
  const client = await getClient();
  const { data } = client.auth.onAuthStateChange((event) => event === 'SIGNED_OUT' && callback());
  return () => data.subscription.unsubscribe();
}

export async function signOut() {
  const client = await getClient();
  // 'local' = hanya keluar dari perangkat ini.
  await client.auth.signOut({ scope: 'local' });
}

export async function fetchLearningData(userId) {
  const client = await getClient();
  const row = check(await client.from('learning_data').select('data').eq('user_id', userId).maybeSingle());
  return row?.data ?? null;
}

export async function saveLearningData(userId, data) {
  const client = await getClient();
  check(await client.from('learning_data').upsert({ user_id: userId, data }));
}

export async function deleteAccount() {
  const client = await getClient();
  check(await client.rpc('delete_my_account'));
}
