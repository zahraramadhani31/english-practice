import { Link } from 'react-router';
import { useI18n } from '../hooks/useI18n.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import StartLayout from '../components/navigation/StartLayout.jsx';

export default function NotFoundPage() {
  const { t } = useI18n();
  usePageTitle(t('notFound.title'));
  return (
    <StartLayout>
      <main className="onboarding">
        <div>
          <h1 tabIndex={-1} className="page-title">{t('notFound.title')}</h1>
          <p className="lead">{t('notFound.help')}</p>
        </div>
        <div><Link to="/" className="button button--primary">{t('notFound.back')}</Link></div>
      </main>
    </StartLayout>
  );
}
