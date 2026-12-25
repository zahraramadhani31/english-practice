// Kerangka halaman sebelum masuk aplikasi: nama aplikasi dan pilihan bahasa di atas, kebijakan privasi di bawah.
import { Link, useLocation } from 'react-router';
import { useI18n } from '../../hooks/useI18n.js';
import LanguageSwitch from '../common/LanguageSwitch.jsx';
import StorageNotice from '../common/StorageNotice.jsx';

export default function StartLayout({ children }) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  return (
    <div className="start">
      <header className="start__top">
        <p className="brand">English Practice</p>
        <LanguageSwitch />
      </header>
      <StorageNotice />
      {children}
      {pathname !== '/privacy' && <footer className="start__footer"><Link to="/privacy" className="inline-link small">{t('privacy.title')}</Link></footer>}
    </div>
  );
}
