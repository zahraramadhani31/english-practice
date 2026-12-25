import { Link } from 'react-router';
import levels from '../../data/levels.json';
import { useAccount } from '../../context/AccountContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import StartLayout from '../../components/navigation/StartLayout.jsx';
import TryQuestion from './TryQuestion.jsx';

export default function WelcomePage() {
  const { t, pick } = useI18n();
  const { isEnabled } = useAccount();
  usePageTitle('');

  return (
    <StartLayout>
      <main className="welcome">
        <section className="welcome__first">
          <div className="welcome__intro">
            <h1 tabIndex={-1} className="hero-title">{t('welcome.title')}</h1>
            <p className="hero-lead">{t('welcome.lead')}</p>
            <div className="actions">
              <Link to="/onboarding/name" className="button button--primary button--large">{t('welcome.start')}</Link>
              {isEnabled && <Link to="/sign-in" className="button button--secondary button--large">{t('account.signIn')}</Link>}
            </div>
            <p className="small muted">{t(isEnabled ? 'welcome.unsaved' : 'welcome.noAccount')}</p>
          </div>
          <TryQuestion />
        </section>

        <section>
          <h2 className="step-title">{t('welcome.steps')}</h2>
          <ol className="four-steps">
            {[1, 2, 3, 4].map((step) => (
              <li key={step}>
                <h3>{t(`step.${step}`)}</h3>
                <p className="muted">{t(`welcome.step.${step}`)}</p>
              </li>
            ))}
          </ol>
        </section>

        <section>
          <h2 className="step-title">{t('welcome.levels')}</h2>
          <ul className="level-list">
            {levels.map((level) => (
              <li key={level.code}>
                <span className="level-code">{level.code}</span>
                <span className="level-list__name">{pick(level.name)}</span>
                <span className="muted level-list__aim">{pick(level.aim)}</span>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </StartLayout>
  );
}
