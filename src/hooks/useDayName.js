// "Hari ini", "Kemarin", atau tanggalnya.
import { getRelativeDay } from '../utils/progress.js';
import { useI18n } from './useI18n.js';

export function useDayName() {
  const { t, language } = useI18n();
  return (at, options = { month: 'long', day: 'numeric' }) => {
    const relative = getRelativeDay(at);
    if (relative) return t(`date.${relative}`);
    return new Date(at).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', options);
  };
}
