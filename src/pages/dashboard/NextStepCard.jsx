// Kartu biru: satu ajakan yang jelas untuk langkah berikutnya.
import { Link } from 'react-router';
import { countStepsDone, getNextStep } from '../../utils/progress.js';
import { useI18n } from '../../hooks/useI18n.js';

export default function NextStepCard({ unit, level, records }) {
  const { t, pick } = useI18n();

  // Semua unit yang tersedia di level ini sudah selesai.
  if (!unit) {
    return (
      <section className="hero" aria-labelledby="next-step">
        <h2 id="next-step" className="hero__title">{t('dashboard.hero.done', { level })}</h2>
        <p>{t('dashboard.hero.doneHelp')}</p>
        <Link to="/learn" className="button button--inverse">{t('dashboard.hero.path')}</Link>
      </section>
    );
  }

  const done = countStepsDone(records, unit.level, unit.skill);
  const nextStep = getNextStep(records, unit);
  const stepName = t(`step.${nextStep}`);

  return (
    <section className="hero" aria-labelledby="next-step">
      <p className="hero__meta">{t(`skill.${unit.skill}`)}, {unit.level}</p>
      <h2 id="next-step" className="hero__title">{pick(unit.title)}</h2>
      <p>{done === 0 ? pick(unit.aim) : t('dashboard.hero.next', { step: stepName })}</p>
      <ol className="hero__steps" aria-label={t('step.list')}>
        {[1, 2, 3, 4].map((step) => (
          <li key={step} className={step < nextStep ? 'is-done' : step === nextStep ? 'is-next' : undefined}>{t(`step.${step}`)}</li>
        ))}
      </ol>
      <Link to={`/learn/${unit.id}${done === 0 ? '' : `/${nextStep}`}`} className="button button--inverse">
        {done === 0 ? t('dashboard.hero.start') : t('lesson.continue', { step: stepName })}
      </Link>
    </section>
  );
}
