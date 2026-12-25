// Progres saya: aktivitas seminggu, ringkasan level, keterampilan, dan riwayat. Semuanya dihitung dari catatan latihan.
import { Link } from 'react-router';
import { STEP_COUNT } from '../../data/constants.js';
import { getLevelUnits } from '../../data/units.js';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { LEVEL_STEP_TOTAL, countLevelSteps, countStepsDone, countStreak, getLastScore, getLastWeek } from '../../utils/progress.js';
import Icon from '../../components/common/Icon.jsx';
import StepTrack from '../../components/learning/StepTrack.jsx';
import WeekChart from './WeekChart.jsx';
import HistoryList from './HistoryList.jsx';

export default function ProgressPage() {
  const { records, favorites, settings } = useAppData().data;
  const { t, pick } = useI18n();
  const { level, goal } = settings;
  usePageTitle(t('nav.progress'));

  const units = getLevelUnits(level).map((unit) => ({ ...unit, done: countStepsDone(records, level, unit.skill), score: getLastScore(records, unit) }));
  const facts = [
    { value: t('progress.fact.steps', { done: countLevelSteps(records, level), total: LEVEL_STEP_TOTAL }), label: t('progress.fact.steps.label') },
    { value: t('progress.fact.units', { done: units.filter((unit) => unit.done === STEP_COUNT).length, total: units.length }), label: t('progress.fact.units.label') },
    { value: t('progress.fact.streak', { count: countStreak(records) }), label: t('progress.fact.streak.label') },
  ];

  function getScoreText(unit) {
    if (unit.skill === 'speaking') return t('progress.score.self');
    return unit.score ? t('lesson.lastResult', unit.score) : t('progress.score.none');
  }

  return (
    <div className="page">
      <header className="page-header">
        <div>
          <h1 tabIndex={-1} className="page-title">{t('nav.progress')}</h1>
          <p className="muted">{t('progress.lead')}</p>
        </div>
        <Link to="/favorites" className="button button--secondary button--small">
          <Icon name="star" /> {t('favorites.title')} <span className="button__hint">{favorites.length}</span>
        </Link>
      </header>

      {records.length === 0 ? (
        <section className="empty">
          <h2 className="section-title">{t('progress.new')}</h2>
          <p className="muted empty__text">{t('progress.new.help')}</p>
          <Link to="/learn" className="button button--primary">{t('progress.new.start')}</Link>
        </section>
      ) : (
        <div className="hero-row">
          <WeekChart week={getLastWeek(records)} goal={goal} />
          <section className="card facts">
            <h2 className="section-title">{t('progress.level', { level })}</h2>
            <dl>
              {facts.map((fact) => <div key={fact.label}><dt className="small muted">{fact.label}</dt><dd>{fact.value}</dd></div>)}
            </dl>
            <p className="small muted">{t('progress.honest')}</p>
          </section>
        </div>
      )}

      <section>
        <h2 className="section-title list-title">{t('dashboard.skills', { level })}</h2>
        <ul className="card skill-progress">
          {units.map((unit) => {
            const status = unit.done === 0 ? 'new' : unit.done === STEP_COUNT ? 'done' : 'some';
            return (
              <li key={unit.id}>
                <span className="skill-icon"><Icon name={unit.skill} /></span>
                <div>
                  <h3><Link to={`/learn/${unit.id}`}>{t(`skill.${unit.skill}`)}</Link></h3>
                  <p className="small muted">{pick(unit.title)}</p>
                </div>
                <div className="skill-progress__steps">
                  <p className={`skill-list__status skill-list__status--${status}`}>{t(`status.${status}`, { done: unit.done })}</p>
                  <StepTrack done={unit.done} total={STEP_COUNT} />
                </div>
                <p className="small muted skill-progress__score">{getScoreText(unit)}</p>
              </li>
            );
          })}
        </ul>
      </section>

      {records.length > 0 && <HistoryList records={records} />}
    </div>
  );
}
