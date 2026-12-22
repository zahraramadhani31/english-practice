// Mengambil teks antarmuka sesuai bahasa yang dipilih di Settings.
import { useCallback } from 'react';
import { useAppData } from '../context/AppDataContext.jsx';
import { translate } from '../i18n/translate.js';

export function useI18n() {
  const { language } = useAppData().data.settings;
  // t('goal.count', { count: 3 }) -> "3 activities a day" atau "3 aktivitas sehari"
  const t = useCallback((key, values) => translate(language, key, values), [language]);
  // pick({ en: '...', id: '...' }) -> dipakai untuk teks dari file di folder data
  const pick = useCallback((text) => text[language], [language]);
  return { language, t, pick };
}
