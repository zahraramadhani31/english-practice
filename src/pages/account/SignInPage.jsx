// Halaman masuk. Hanya bisa dibuka kalau Supabase sudah diatur.
import { useState } from 'react';
import { Link, Navigate } from 'react-router';
import { useAccount } from '../../context/AccountContext.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import StartLayout from '../../components/navigation/StartLayout.jsx';

export default function SignInPage() {
  const { isEnabled, user, signIn } = useAccount();
  const { data } = useAppData();
  const { t } = useI18n();
  const [status, setStatus] = useState('idle'); // 'idle', 'opening', atau 'failed'
  usePageTitle(t('account.signIn'));

  if (!isEnabled || user) return <Navigate to={data.settings.onboarded ? '/dashboard' : '/'} replace />;

  function open() {
    setStatus('opening');
    signIn().catch(() => setStatus('failed'));
  }

  const hasGuestProgress = data.owner === null && data.records.length > 0;
  return (
    <StartLayout>
      <main className="sign-in">
        <div>
          <h1 tabIndex={-1} className="page-title">{t('account.signIn.title')}</h1>
          <p className="lead">{t('account.signIn.help')}</p>
        </div>
        {hasGuestProgress && <p className="success-note">{t('account.signIn.guest', { count: data.records.length })}</p>}
        {status === 'failed' && <p role="alert" className="error">{t('account.failed.help')}</p>}
        <button type="button" className="button button--primary button--large" disabled={status === 'opening'} onClick={open}>
          {t(status === 'opening' ? 'account.opening' : 'account.google')}
        </button>
        <p className="small muted">{t('account.privacy')}</p>
        <Link to={data.settings.onboarded ? '/dashboard' : '/'} className="button button--quiet sign-in__skip">{t('account.skip')}</Link>
      </main>
    </StartLayout>
  );
}
