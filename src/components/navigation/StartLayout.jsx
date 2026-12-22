// Kerangka halaman sebelum masuk aplikasi: nama aplikasi dan pilihan bahasa di atas.
import LanguageSwitch from '../common/LanguageSwitch.jsx';
import StorageNotice from '../common/StorageNotice.jsx';

export default function StartLayout({ children }) {
  return (
    <div className="start">
      <header className="start__top">
        <p className="brand">English Practice</p>
        <LanguageSwitch />
      </header>
      <StorageNotice />
      {children}
    </div>
  );
}
