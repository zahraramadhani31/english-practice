// Google mengembalikan pengguna ke sini. Halaman ini menunggu progresnya siap, lalu membuka aplikasi.
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useAccount } from '../../context/AccountContext.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import StartLayout from '../../components/navigation/StartLayout.jsx';

export default function AuthCallbackPage() {
  const { isEnabled, finishSignIn } = useAccount();
  const { getData } = useAppData();
  const { t } = useI18n();
  const navigate = useNavigate();
  const [isFailed, setIsFailed] = useState(!isEnabled);
  const hasStarted = useRef(false);
  usePageTitle(t('account.signIn'));

  useEffect(() => {
    if (!isEnabled || hasStarted.current) return; // kode dari Google hanya boleh dipakai sekali
    hasStarted.current = true;
    finishSignIn()
      .then(() => navigate(getData().settings.onboarded ? '/dashboard' : '/onboarding/name', { replace: true }))
      .catch(() => setIsFailed(true));
  }, [isEnabled, finishSignIn, getData, navigate]);

  return (
    <StartLayout>
      <main className="sign-in">
        <div role="status">
          <h1 tabIndex={-1} className="page-title">{t(isFailed ? 'account.failed.title' : 'account.loading')}</h1>
          <p className="lead">{t(isFailed ? 'account.failed.help' : 'account.loading.help')}</p>
        </div>
        {isFailed && <Link to="/sign-in" className="button button--primary">{t('account.tryAgain')}</Link>}
      </main>
    </StartLayout>
  );
}
