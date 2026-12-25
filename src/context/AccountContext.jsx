// Mengurus akun: siapa yang masuk, dan kapan progres dikirim ke Supabase.
// Halaman lain tetap memakai useAppData(). Data di browser selalu disimpan lebih dulu, jadi aplikasi tetap jalan saat offline.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import * as cloud from '../services/cloud.js';
import { createDefaultData, sanitizeData } from '../services/storage.js';
import { adoptGuestData, getFingerprint, mergeData, toCloudData } from '../utils/merge.js';
import { useAppData } from './AppDataContext.jsx';

const SAVE_DELAY = 1000; // menunggu sebentar supaya beberapa perubahan dikirim sekaligus

const AccountContext = createContext(null);

export function AccountProvider({ children }) {
  const { data, getData, change } = useAppData();
  const [user, setUser] = useState(null);
  const [sync, setSync] = useState('saving'); // 'saving', 'saved', atau 'failed'
  const [isExpired, setIsExpired] = useState(false); // data milik akun, tetapi sesinya sudah berakhir
  const [attempt, setAttempt] = useState(0); // dinaikkan untuk mencoba membuka sesi lagi
  const lastSynced = useRef(null);
  const running = useRef(null);
  const { owner } = data;

  // Ambil data akun, gabungkan dengan data di browser, lalu kirim kalau ada yang baru.
  const syncOnce = useCallback(async (userId) => {
    const raw = await cloud.fetchLearningData(userId);
    const remote = raw ? sanitizeData(raw) : null;
    const local = getData();
    let next;
    if (local.owner === userId) next = remote ? mergeData(local, remote) : local;
    else if (local.owner === null) next = adoptGuestData(local, remote, userId);
    // Data di browser milik akun lain: jangan dicampur.
    else next = { ...(remote ?? { ...createDefaultData(), settings: { ...createDefaultData().settings, language: local.settings.language } }), owner: userId };

    const fingerprint = getFingerprint(next);
    if (!remote || fingerprint !== getFingerprint(remote)) await cloud.saveLearningData(userId, toCloudData(next));
    // Pengguna bisa saja mengubah sesuatu selama menunggu server, jadi gabungkan sekali lagi.
    change((current) => (current.owner === userId ? mergeData(current, next) : next));
    lastSynced.current = fingerprint;
  }, [getData, change]);

  // Hanya satu sinkronisasi pada satu waktu.
  const syncNow = useCallback(async (userId) => {
    while (running.current) await running.current.catch(() => {});
    setSync('saving');
    running.current = syncOnce(userId);
    try {
      await running.current;
      setSync('saved');
    } catch (error) {
      setSync('failed');
      throw error;
    } finally {
      running.current = null;
    }
  }, [syncOnce]);

  // Dipanggil halaman /auth/callback setelah pengguna kembali dari Google.
  const finishSignIn = useCallback(async () => {
    const current = await cloud.getCurrentUser();
    if (!current) throw new Error('Tidak ada sesi setelah kembali dari Google.');
    try {
      await syncNow(current.id);
    } catch (error) {
      await cloud.signOut(); // jangan meninggalkan sesi setengah jadi
      throw error;
    }
    setIsExpired(false);
    setUser(current);
  }, [syncNow]);

  // Aplikasi dibuka lagi oleh pengguna yang sudah pernah masuk.
  useEffect(() => {
    if (!cloud.isCloudEnabled || !owner || user) return undefined;
    let isActive = true;
    cloud.getCurrentUser()
      .then((current) => {
        if (!isActive) return;
        if (current?.id !== owner) {
          setIsExpired(true);
          setSync('failed');
        } else {
          setIsExpired(false);
          setUser(current);
          syncNow(current.id).catch(() => {});
        }
      })
      .catch(() => isActive && setSync('failed')); // biasanya karena offline, jadi sesinya belum tentu berakhir
    const retry = () => setAttempt((count) => count + 1);
    window.addEventListener('online', retry);
    return () => {
      isActive = false;
      window.removeEventListener('online', retry);
    };
  }, [owner, user, syncNow, attempt]);

  // Kirim perubahan ke akun. Kalau gagal, dicoba lagi pada perubahan berikutnya atau saat online.
  useEffect(() => {
    if (!user || owner !== user.id || getFingerprint(data) === lastSynced.current) return undefined;
    const timer = setTimeout(() => syncNow(user.id).catch(() => {}), SAVE_DELAY);
    return () => clearTimeout(timer);
  }, [data, owner, user, syncNow]);

  useEffect(() => {
    if (!user) return undefined;
    const refresh = () => {
      if (document.visibilityState === 'visible' && getData().owner === user.id) syncNow(user.id).catch(() => {});
    };
    window.addEventListener('online', refresh);
    document.addEventListener('visibilitychange', refresh);
    let unsubscribe = () => {};
    let isActive = true;
    cloud.onSignedOut(() => {
      setUser(null);
      setIsExpired(true);
      setSync('failed');
    }).then((stop) => {
      if (isActive) unsubscribe = stop;
      else stop();
    });
    return () => {
      isActive = false;
      unsubscribe();
      window.removeEventListener('online', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [user, syncNow, getData]);

  // Mengosongkan data di browser, supaya orang berikutnya di perangkat ini tidak melihatnya.
  const forget = useCallback(() => {
    lastSynced.current = null;
    setUser(null);
    setIsExpired(false);
    change((current) => {
      const empty = createDefaultData();
      return { ...empty, settings: { ...empty.settings, language: current.settings.language } };
    });
  }, [change]);

  const value = useMemo(() => {
    const hasUnsaved = () => isExpired || getFingerprint(getData()) !== lastSynced.current;
    return {
      isEnabled: cloud.isCloudEnabled,
      isMember: cloud.isCloudEnabled && Boolean(owner), // data di browser ini milik sebuah akun
      isUnsaved: cloud.isCloudEnabled && !owner, // tanpa akun: progres hilang saat tab ditutup
      user: user?.id === owner ? user : null,
      sync,
      isExpired: Boolean(owner) && isExpired,
      signIn: cloud.signInWithGoogle,
      finishSignIn,
      retrySync: () => (user ? syncNow(user.id).catch(() => {}) : setAttempt((count) => count + 1)),
      // Mengembalikan false kalau ada progres yang belum sampai ke akun, supaya pengguna bisa memutuskan dulu.
      signOut: async ({ force = false } = {}) => {
        if (!force && hasUnsaved()) {
          if (!user) return false;
          try {
            await syncNow(user.id);
          } catch {
            return false;
          }
        }
        forget();
        await cloud.signOut().catch(() => {});
        return true;
      },
      deleteAccount: async () => {
        await cloud.deleteAccount();
        forget();
        await cloud.signOut().catch(() => {});
      },
    };
  }, [user, sync, isExpired, owner, getData, finishSignIn, syncNow, forget]);

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  const value = useContext(AccountContext);
  if (!value) throw new Error('useAccount harus dipakai di dalam <AccountProvider>.');
  return value;
}
