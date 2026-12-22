import { getLevelUnits } from '../../data/units.js';
import { useI18n } from '../../hooks/useI18n.js';
import { getRelativeDay } from '../../utils/progress.js';

const VISIBLE_COUNT = 3;

export default function RecentActivity({ records }) {
  const { t, pick, language } = useI18n();
  const recent = records.slice(-VISIBLE_COUNT).reverse(); // catatan terbaru ada di akhir

  function formatDay(at) {
    const relative = getRelativeDay(at);
    if (relative) return t(`date.${relative}`);
    return new Date(at).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', { month: 'long', day: 'numeric' });
  }

  return (
    <section>
      <h2 className="section-title recent__title">{t('dashboard.recent')}</h2>
      {recent.length === 0 ? (
        <div className="empty">
          <h3>{t('dashboard.recent.none')}</h3>
          <p className="small muted">{t('dashboard.recent.noneHelp')}</p>
        </div>
      ) : (
        <ul className="card recent">
          {recent.map((record, index) => {
            const unit = getLevelUnits(record.level).find((item) => item.skill === record.skill);
            return (
              <li key={`${record.at}-${index}`}>
                <div>
                  <h3>{pick(unit.title)}</h3>
                  <p className="small muted">
                    {t(`skill.${record.skill}`)}, {record.level}: {t(`step.${record.step}`)}
                    {record.score && ` (${t('quiz.score', record.score)})`}
                  </p>
                </div>
                <span className="small muted">{formatDay(record.at)}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
