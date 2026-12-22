// Menyimpan data aplikasi di satu tempat, supaya semua halaman membaca data yang sama.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_KEY, loadData, saveData } from '../services/storage.js';

const AppDataContext = createContext(null);

export function AppDataProvider({ children }) {
  const [loaded] = useState(loadData);
  const [data, setData] = useState(loaded.data);
  const [saveFailed, setSaveFailed] = useState(loaded.status === 'blocked');
  const [wasUnreadable, setWasUnreadable] = useState(loaded.status === 'unreadable');
  const latest = useRef(loaded.data);

  // Semua perubahan lewat sini: hitung data baru, tampilkan, lalu simpan.
  const update = useCallback((change) => {
    const next = change(latest.current);
    latest.current = next;
    setData(next);
    const saved = saveData(next);
    setSaveFailed(!saved);
    return saved;
  }, []);

  const value = useMemo(
    () => ({
      data,
      saveFailed,
      wasUnreadable,
      dismissUnreadable: () => setWasUnreadable(false),
      retrySave: () => update((current) => current),
      updateSettings: (changes) =>
        update((current) => ({ ...current, settings: { ...current.settings, ...changes } })),
      // Mencatat satu langkah selesai, misalnya { skill: 'vocabulary', level: 'A2', step: 4, score }
      addRecord: (record) =>
        update((current) => ({ ...current, records: [...current.records, { ...record, at: new Date().toISOString() }] })),
      toggleFavorite: (word) =>
        update((current) => ({
          ...current,
          favorites: current.favorites.includes(word) ? current.favorites.filter((item) => item !== word) : [...current.favorites, word],
        })),
      deleteProgress: () => update((current) => ({ ...current, records: [], favorites: [] })),
    }),
    [data, saveFailed, wasUnreadable, update],
  );

  // Kalau aplikasi dibuka di dua tab, perubahan di tab lain ikut muncul di sini.
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      const fresh = loadData().data;
      latest.current = fresh;
      setData(fresh);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const value = useContext(AppDataContext);
  if (!value) throw new Error('useAppData harus dipakai di dalam <AppDataProvider>.');
  return value;
}
