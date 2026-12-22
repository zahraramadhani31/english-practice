// Tiga langkah awal: nama, level, target harian. Alamatnya /onboarding/name, /level, /goal,
// jadi tombol Back di browser tetap bekerja dan jawaban tidak hilang saat halaman dimuat ulang.
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import StartLayout from '../../components/navigation/StartLayout.jsx';
import NameStep from './NameStep.jsx';
import LevelStep from './LevelStep.jsx';
import GoalStep from './GoalStep.jsx';

const STEPS = ['name', 'level', 'goal'];

export default function OnboardingPage() {
  const { step } = useParams();
  const { data, updateSettings } = useAppData();
  const { settings } = data;
  const { t } = useI18n();
  const navigate = useNavigate();
  const [showLevelError, setShowLevelError] = useState(false);
  const index = STEPS.indexOf(step);
  usePageTitle(index >= 0 ? t(`onboarding.${step}`) : '');

  if (index < 0) return <Navigate to="/onboarding/name" replace />;
  // Target harian tidak bisa dibuka sebelum level dipilih.
  if (step === 'goal' && !settings.level) return <Navigate to="/onboarding/level" replace />;

  function handleSubmit(event) {
    event.preventDefault();
    if (step === 'name') {
      updateSettings({ name: settings.name.trim() });
      navigate('/onboarding/level');
    } else if (step === 'level') {
      if (!settings.level) return setShowLevelError(true);
      navigate('/onboarding/goal');
    } else {
      updateSettings({ onboarded: true });
      navigate('/dashboard', { replace: true });
    }
  }

  return (
    <StartLayout>
      <main className="onboarding">
        <div>
          <p className="small muted onboarding__count">{t('onboarding.step', { step: index + 1 })}</p>
          <span className="track track--large" aria-hidden="true">
            {STEPS.map((name, i) => (
              <span key={name} className={`track__bar${i < index ? ' track__bar--done' : i === index ? ' track__bar--active' : ''}`} />
            ))}
          </span>
        </div>

        <form className="onboarding__form" onSubmit={handleSubmit} noValidate>
          {step === 'name' && <NameStep value={settings.name} onChange={(name) => updateSettings({ name })} />}
          {step === 'level' && (
            <LevelStep
              value={settings.level}
              showError={showLevelError && !settings.level}
              onChange={(level) => updateSettings({ level })}
            />
          )}
          {step === 'goal' && <GoalStep value={settings.goal} onChange={(goal) => updateSettings({ goal })} />}

          <div className="actions">
            <button type="submit" className="button button--primary">
              {t(step === 'goal' ? 'onboarding.finish' : 'onboarding.next')}
            </button>
            <button
              type="button"
              className="button button--quiet"
              onClick={() => navigate(index === 0 ? '/' : `/onboarding/${STEPS[index - 1]}`)}
            >
              {t('onboarding.back')}
            </button>
          </div>
        </form>
      </main>
    </StartLayout>
  );
}
