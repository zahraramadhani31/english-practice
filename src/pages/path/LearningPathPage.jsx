// Daftar unit per level. Level yang sedang dilihat ada di alamat (?level=B1), terpisah dari level pengguna.
import { Link, useSearchParams } from 'react-router';
import levels from '../../data/levels.json';
import { STEP_COUNT } from '../../data/constants.js';
import { getLevelUnits, isUnitReady } from '../../data/units.js';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useToast } from '../../hooks/useToast.js';
import { LEVEL_STEP_TOTAL, countLevelSteps, countStepsDone, getCurrentUnit } from '../../utils/progress.js';
import Icon from '../../components/common/Icon.jsx';
import Toast from '../../components/common/Toast.jsx';
import StepTrack from '../../components/learning/StepTrack.jsx';

export default function LearningPathPage() {
  const { data, updateSettings } = useAppData();
  const { t, pick } = useI18n();
  const { message, showMessage } = useToast();
  const [params, setParams] = useSearchParams();
  usePageTitle(t('nav.path'));

  const { records } = data;
  const myLevel = data.settings.level;
  const level = levels.find((item) => item.code === params.get('level')) ?? levels.find((item) => item.code === myLevel);
  const isMine = level.code === myLevel;
  const units = getLevelUnits(level.code);
  const currentUnit = getCurrentUnit(records, units.filter(isUnitReady));

  function makeMine() {
    if (updateSettings({ level: level.code })) showMessage(t('path.nowMine', { level: level.code }));
  }

  return (
    <div className="page">
      <header>
        <h1 tabIndex={-1} className="page-title">{t('nav.path')}</h1>
        <p className="muted">{t('path.lead')}</p>
      </header>

      <div role="group" aria-label={t('path.levels')} className="level-tabs">
        {levels.map((item) => (
          <button
            key={item.code}
            type="button"
            className="level-tab"
            aria-pressed={item.code === level.code}
            onClick={() => setParams({ level: item.code }, { replace: true })}
          >
            <span className="level-tab__code">{item.code}</span>
            <span className={item.code === myLevel ? 'level-tab__mine' : 'level-tab__name'}>
              {item.code === myLevel ? t('path.yours') : pick(item.name)}
            </span>
          </button>
        ))}
      </div>

      <section>
        <div className="section-header">
          <div>
            <h2 className="section-title">{t(isMine ? 'path.title.mine' : 'path.title', { level: level.code })}</h2>
            <p className="muted">{pick(level.aim)}</p>
          </div>
          {isMine ? (
            <p className="small muted">{t('dashboard.steps', { done: countLevelSteps(records, level.code), total: LEVEL_STEP_TOTAL })}</p>
          ) : (
            <button type="button" className="button button--secondary button--small" onClick={makeMine}>
              {t('path.makeMine', { level: level.code })}
            </button>
          )}
        </div>

        <ol className="path">
          {units.map((unit, index) => {
            const isReady = isUnitReady(unit);
            const isCurrent = unit === currentUnit;
            const done = countStepsDone(records, unit.level, unit.skill);
            const isDone = done === STEP_COUNT;
            const action = t(isDone ? 'unit.repeat' : done > 0 ? 'unit.continue' : 'unit.start');
            const status = !isReady ? t('unit.soon') : t(isDone ? 'status.done' : done > 0 ? 'status.some' : 'status.new', { done });
            const nodeState = isDone ? 'done' : isCurrent ? 'current' : 'todo';
            return (
              <li key={unit.id} className="path__item">
                <span className={`path__node path__node--${nodeState}`} aria-hidden="true">{isDone ? <Icon name="check" size={18} /> : index + 1}</span>
                <div className={isCurrent ? 'card path__unit path__unit--current' : 'card path__unit'}>
                  <div>
                    <p className="path__skill"><Icon name={unit.skill} size={18} /> {t(`skill.${unit.skill}`)}</p>
                    <h3 className="path__title">{pick(unit.title)}</h3>
                    <p className="small muted">{pick(unit.aim)}</p>
                  </div>
                  <div className="path__status">
                    <p className={isDone ? 'path__status-text path__status-text--done' : 'path__status-text'}>{status}</p>
                    {isReady && <StepTrack done={done} total={STEP_COUNT} />}
                  </div>
                  {isReady && (
                    <Link
                      to={`/learn/${unit.id}`}
                      className={isCurrent ? 'button button--primary' : 'button button--secondary'}
                      aria-label={t('unit.action', { action, title: pick(unit.title) })}
                    >
                      {action}
                    </Link>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
      <Toast message={message} />
    </div>
  );
}
