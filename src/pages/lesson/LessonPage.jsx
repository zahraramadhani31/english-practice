// Ringkasan satu unit: tujuan, empat langkah, dan cuplikan materi.
import { Link, useParams } from 'react-router';
import { STEP_COUNT } from '../../data/constants.js';
import { getUnit, isUnitReady } from '../../data/units.js';
import { vocabulary } from '../../data/vocabulary/index.js';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { countStepsDone, getLastScore, getNextStep } from '../../utils/progress.js';
import Icon from '../../components/common/Icon.jsx';

const PREVIEW_COUNT = 3;

export default function LessonPage() {
  const unit = getUnit(useParams().unitId);
  const { records } = useAppData().data;
  const { t, pick, language } = useI18n();
  usePageTitle(unit ? pick(unit.title) : t('notFound.title'));

  const backLink = <Link to={unit ? `/learn?level=${unit.level}` : '/learn'} className="back-link"><Icon name="back" /> {t('nav.path')}</Link>;

  if (!unit || !isUnitReady(unit)) {
    const text = unit ? 'unit.soon' : 'notFound';
    return (
      <div className="page">
        <div>
          {backLink}
          <h1 tabIndex={-1} className="page-title">{t(`${text}.title`)}</h1>
          <p className="lead">{t(`${text}.help`)}</p>
        </div>
      </div>
    );
  }

  const words = vocabulary[unit.id];
  const done = countStepsDone(records, unit.level, unit.skill);
  const nextStep = getNextStep(records, unit);
  const lastScore = getLastScore(records, unit);
  let cta = t('lesson.start');
  if (nextStep === null) cta = t('unit.repeat');
  else if (done > 0) cta = t('lesson.continue', { step: t(`step.${nextStep}`) });

  return (
    <div className="page">
      <header>
        {backLink}
        <p className="path__skill"><Icon name={unit.skill} size={18} /> {t(`skill.${unit.skill}`)}, {unit.level}</p>
        <div className="page-header">
          <div>
            <h1 tabIndex={-1} className="page-title">{pick(unit.title)}</h1>
            <p className="lead">{pick(unit.aim)}</p>
          </div>
          <Link to={`/learn/${unit.id}/${nextStep ?? 1}`} className="button button--primary lesson-cta">{cta}</Link>
        </div>
      </header>

      {nextStep === null && (
        <p className="success-note"><strong>{t('lesson.done')}</strong> {lastScore && t('lesson.lastResult', lastScore)}</p>
      )}

      <div className="lesson-columns">
        <section>
          <div className="section-header">
            <h2 className="section-title">{t('lesson.will')}</h2>
            <p className="small muted">{t('lesson.count', { done })}</p>
          </div>
          <ol className="card step-list">
            {Array.from({ length: STEP_COUNT }, (_, index) => index + 1).map((step) => {
              const isOpen = nextStep === null || step < nextStep;
              const isNext = step === nextStep;
              return (
                <li key={step} className={isNext ? 'step-list__item step-list__item--next' : 'step-list__item'}>
                  <span className={`path__node path__node--${isOpen ? 'done' : isNext ? 'current' : 'todo'}`} aria-hidden="true">
                    {isOpen ? <Icon name="check" size={18} /> : step}
                  </span>
                  <div>
                    <h3>{t(`step.${step}`)}</h3>
                    <p className="small muted">{t(`vocab.step.${step}`, { count: words.length })}</p>
                  </div>
                  <div className="step-list__end">
                    {isOpen && (
                      <Link to={`/learn/${unit.id}/${step}`} className="button button--quiet button--small" aria-label={t('lesson.repeatStep', { step: t(`step.${step}`) })}>
                        {t('unit.repeat')}
                      </Link>
                    )}
                    {isNext && <strong>{t('lesson.next')}</strong>}
                    {!isOpen && !isNext && <span className="muted">{t('lesson.after', { step: t(`step.${step - 1}`) })}</span>}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <aside>
          <h2 className="section-title">{t('lesson.words')}</h2>
          <ul className="card preview">
            {words.slice(0, PREVIEW_COUNT).map((item) => (
              <li key={item.word}>
                <p><strong lang="en">{item.word}</strong> <span className="small muted">{t(`pos.${item.pos}`)}</span></p>
                <p lang="en" className="small">{item.example}</p>
                {item.translation[language] && <p className="small muted">{item.translation[language]}</p>}
              </li>
            ))}
          </ul>
          <h3>{t('lesson.before')}</h3>
          <p className="small muted">{t('vocab.before')}</p>
        </aside>
      </div>
    </div>
  );
}
