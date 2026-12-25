// Kerangka halaman utama: sidebar di layar lebar, menu bawah di HP.
import { Link, NavLink, Outlet } from 'react-router';
import { useAccount } from '../../context/AccountContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import Avatar from '../avatar/Avatar.jsx';
import Credit from '../common/Credit.jsx';
import Icon from '../common/Icon.jsx';
import StorageNotice from '../common/StorageNotice.jsx';

// Halaman baru cukup ditambahkan di sini supaya muncul di kedua menu.
const NAV_ITEMS = [
  { to: '/dashboard', icon: 'home', label: 'nav.dashboard' },
  { to: '/learn', icon: 'learn', label: 'nav.path' },
  { to: '/progress', icon: 'progress', label: 'nav.progress' },
  { to: '/settings', icon: 'profile', label: 'nav.settings' },
];

// focus = halaman latihan: di HP menu bawahnya disembunyikan.
export default function AppLayout({ focus = false }) {
  const { t } = useI18n();
  const { isMember, isUnsaved, sync } = useAccount();
  return (
    <div className={focus ? 'shell shell--focus' : 'shell'}>
      <aside className="sidebar">
        <p className="brand">English Practice</p>
        <nav aria-label={t('nav.main')}>
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} className="nav-link">
              {item.icon === 'profile' ? <Avatar size={24} /> : <Icon name={item.icon} />}
              {t(item.label)}
            </NavLink>
          ))}
        </nav>
        <p className="sidebar__note">
          {isUnsaved ? t('nav.unsaved') : t(isMember ? `nav.saved.${sync}` : 'nav.saved')}
          {isUnsaved && <Link to="/sign-in" className="sidebar__link">{t('account.signIn')}</Link>}
        </p>
      </aside>

      <main className="content">
        <StorageNotice />
        <Outlet />
        {!focus && <Credit />}
      </main>

      <nav className="tabbar" aria-label={t('nav.main')}>
        {NAV_ITEMS.map((item) => (
          <NavLink key={item.to} to={item.to} className="tab-link">
            {item.icon === 'profile' ? <Avatar size={24} /> : <Icon name={item.icon} size={22} />}
            {t(`${item.label}.short`)}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
