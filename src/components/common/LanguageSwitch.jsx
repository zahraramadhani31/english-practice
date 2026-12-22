import { useAppData } from '../../context/AppDataContext.jsx';
import ChipGroup from './ChipGroup.jsx';

// Nama bahasa selalu ditulis dalam bahasanya sendiri, supaya mudah dikenali.
export const LANGUAGES = [
  { value: 'en', label: 'English', lang: 'en' },
  { value: 'id', label: 'Bahasa Indonesia', lang: 'id' },
];

export default function LanguageSwitch() {
  const { data, updateSettings } = useAppData();
  return (
    <ChipGroup
      label="Language / Bahasa"
      options={LANGUAGES}
      value={data.settings.language}
      onChange={(language) => updateSettings({ language })}
    />
  );
}
