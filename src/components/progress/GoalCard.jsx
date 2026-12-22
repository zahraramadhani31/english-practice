import { Link } from 'react-router';
import { useI18n } from '../../hooks/useI18n.js';
import StepTrack from '../learning/StepTrack.jsx';

export default function GoalCard({ done, goal, isNew }) {
  const { t } = useI18n();
  const left = goal - done;

  let note = t('dashboard.goal.left', { count: left });
  if (left <= 0) note = t('dashboard.goal.met');
  else if (isNew) note = t('dashboard.goal.new');

  return (
    <section className="card goal-card" aria-labelledby="goal-card-title">
      <h2 id="goal-card-title" className="section-title">{t('dashboard.goal')}</h2>
      <p className="muted"><span className="big-number">{done}</span> {t('dashboard.goal.of', { goal, count: goal })}</p>
      <StepTrack done={done} total={goal} large />
      <p className={left <= 0 ? 'small goal-card__met' : 'small muted'}>{note}</p>
      <Link to="/settings" className="button button--quiet button--small goal-card__change">{t('dashboard.goal.change')}</Link>
    </section>
  );
}
