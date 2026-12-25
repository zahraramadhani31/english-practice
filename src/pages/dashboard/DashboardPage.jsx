// Dashboard: langkah berikutnya, target hari ini, progres keterampilan, dan aktivitas terbaru.
import { Link } from 'react-router';
import { STEP_COUNT } from '../../data/constants.js';
import { getLevelUnits, isUnitReady } from '../../data/units.js';
import { useAccount } from '../../context/AccountContext.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { LEVEL_STEP_TOTAL, countLevelSteps, countStepsDone, countToday, getCurrentUnit, getDayPart } from '../../utils/progress.js';
import Avatar from '../../components/avatar/Avatar.jsx';
import GoalCard from '../../components/progress/GoalCard.jsx';
import RecentActivity from '../../components/progress/RecentActivity.jsx';
import StepTrack from '../../components/learning/StepTrack.jsx';
import Icon from '../../components/common/Icon.jsx';
import NextStepCard from './NextStepCard.jsx';

export default function DashboardPage() {
  const { data } = useAppData();
  const { isUnsaved } = useAccount();
  const { t, pick } = useI18n();
  const { name, level, goal } = data.settings;
  const { records } = data;
  usePageTitle(t('nav.dashboard'));

  const isNew = records.length === 0;
  const greeting = isNew ? 'welcome' : getDayPart(new Date().getHours());
  const levelUnits = getLevelUnits(level);

  return (
    <div className="page">
      <header className="page-header">
        <div className="greeting">
          <Avatar size={56} />
          <div>
            <h1 tabIndex={-1} className="page-title">{t(`dashboard.${greeting}${name ? '.name' : ''}`, { name })}</h1>
            <p className="muted">{t(isNew ? 'dashboard.lead.new' : 'dashboard.lead', { level })}</p>
          </div>
        </div>
        <Link to="/settings" className="button button--secondary button--small">
          {t('dashboard.level', { level })} <span className="button__hint">{t('dashboard.change')}</span>
        </Link>
      </header>

      {isUnsaved && !isNew && (
        <section className="save-note" aria-labelledby="save-note">
          <div>
            <h2 id="save-note" className="save-note__title">{t('dashboard.unsaved')}</h2>
            <p className="small">{t('dashboard.unsaved.help', { count: records.length })}</p>
          </div>
          <Link to="/sign-in" className="button button--secondary">{t('account.signIn')}</Link>
        </section>
      )}

      <div className="hero-row">
        <NextStepCard unit={getCurrentUnit(records, levelUnits.filter(isUnitReady))} level={level} records={records} />
        <GoalCard done={countToday(records)} goal={goal} isNew={isNew} />
      </div>

      <section>
        <div className="section-header">
          <h2 className="section-title">{t('dashboard.skills', { level })}</h2>
          <p className="small muted">{t('dashboard.steps', { done: countLevelSteps(records, level), total: LEVEL_STEP_TOTAL })}</p>
        </div>
        <ul className="card skill-list">
          {levelUnits.map((unit) => {
            const isReady = isUnitReady(unit);
            const done = countStepsDone(records, level, unit.skill);
            const status = done === 0 ? 'new' : done === STEP_COUNT ? 'done' : 'some';
            return (
              <li key={unit.id}>
                <span className="skill-icon"><Icon name={unit.skill} /></span>
                <div className="skill-list__text">
                  <h3>{isReady ? <Link to={`/learn/${unit.id}`}>{t(`skill.${unit.skill}`)}</Link> : t(`skill.${unit.skill}`)}</h3>
                  <p className="small muted">{pick(unit.title)}</p>
                </div>
                <StepTrack done={done} total={STEP_COUNT} />
                <span className={`skill-list__status skill-list__status--${status}`}>{isReady ? t(`status.${status}`, { done }) : t('unit.soon')}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <RecentActivity records={records} />
    </div>
  );
}
