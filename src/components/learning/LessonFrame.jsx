// Bingkai untuk setiap langkah belajar: tautan kembali ke unit dan posisi di empat langkah.
import { Link } from 'react-router';
import { useI18n } from '../../hooks/useI18n.js';
import Icon from '../common/Icon.jsx';

export default function LessonFrame({ unit, step, children }) {
  const { t, pick } = useI18n();
  return (
    <div className="page page--lesson">
      <header>
        <Link to={`/learn/${unit.id}`} className="back-link"><Icon name="back" /> {pick(unit.title)}</Link>
        <ol className="lesson-steps" aria-label={t('step.list')}>
          {[1, 2, 3, 4].map((number) => {
            const state = number < step ? 'done' : number === step ? 'current' : 'todo';
            return (
              <li key={number} className={`lesson-steps__item lesson-steps__item--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
                {t(`step.${number}`)}
              </li>
            );
          })}
        </ol>
      </header>
      {children}
    </div>
  );
}
