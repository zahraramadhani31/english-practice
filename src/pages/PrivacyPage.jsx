// Kebijakan privasi. Bisa dibuka siapa saja, termasuk oleh Google saat memeriksa aplikasi. Isinya ada di data/privacy.js.
import { Link } from 'react-router';
import { CONTACT_EMAIL, UPDATED_AT, privacySections } from '../data/privacy.js';
import { useI18n } from '../hooks/useI18n.js';
import { usePageTitle } from '../hooks/usePageTitle.js';
import StartLayout from '../components/navigation/StartLayout.jsx';

export default function PrivacyPage() {
  const { t, pick, language } = useI18n();
  usePageTitle(t('privacy.title'));
  const date = new Date(`${UPDATED_AT}T00:00:00`).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', { dateStyle: 'long' });

  return (
    <StartLayout>
      <main className="privacy">
        <header>
          <h1 tabIndex={-1} className="page-title">{t('privacy.title')}</h1>
          <p className="lead">{t('privacy.lead')}</p>
          <p className="small muted">{t('privacy.updated', { date })}</p>
        </header>
        {privacySections.map((section) => (
          <section key={section.title.en}>
            <h2 className="section-title">{pick(section.title)}</h2>
            <ul>{section.items.map((item) => <li key={item.en}>{pick(item)}</li>)}</ul>
          </section>
        ))}
        {CONTACT_EMAIL && (
          <section>
            <h2 className="section-title">{t('privacy.contact')}</h2>
            <p>{t('privacy.contact.help')} <a href={`mailto:${CONTACT_EMAIL}`} className="inline-link">{CONTACT_EMAIL}</a></p>
          </section>
        )}
        <Link to="/" className="button button--secondary privacy__back">{t('privacy.back')}</Link>
      </main>
    </StartLayout>
  );
}
