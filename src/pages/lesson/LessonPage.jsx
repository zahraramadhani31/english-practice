// Ringkasan satu unit: tujuan, empat langkah, dan cuplikan materi.
import { Link, useParams } from 'react-router';
import { STEP_COUNT } from '../../data/constants.js';
import { getUnit, isUnitReady } from '../../data/units.js';
import { listening } from '../../data/listening/index.js';
import { vocabulary } from '../../data/vocabulary/index.js';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { countStepsDone, getLastScore, getNextStep } from '../../utils/progress.js';
import Icon from '../../components/common/Icon.jsx';
import UnitPreview from './UnitPreview.jsx';

// Awalan kunci teks untuk tiap modul, misalnya t('grammar.step.1').
const TEXT_PREFIX = { vocabulary: 'vocab', grammar: 'grammar', listening: 'listening', speaking: 'speaking' };

export default function LessonPage() {
  const unit = getUnit(useParams().unitId);
  const { records } = useAppData().data;
  const { t, pick } = useI18n();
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

  const textPrefix = TEXT_PREFIX[unit.skill];
  const wordCount = (vocabulary[unit.id] ?? listening[unit.id]?.words)?.length;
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
                    <p className="small muted">{t(`${textPrefix}.step.${step}`, { count: wordCount })}</p>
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
          <UnitPreview unit={unit} />
          <h3>{t('lesson.before')}</h3>
          <p className="small muted">{t(`${textPrefix}.before`)}</p>
        </aside>
      </div>
    </div>
  );
}
