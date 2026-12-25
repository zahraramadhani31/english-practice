import { Link } from 'react-router';
import { useDayName } from '../../hooks/useDayName.js';
import { useI18n } from '../../hooks/useI18n.js';
import RecordText from './RecordText.jsx';

const VISIBLE_COUNT = 3;

export default function RecentActivity({ records }) {
  const { t } = useI18n();
  const getDayName = useDayName();
  const recent = records.slice(-VISIBLE_COUNT).reverse(); // catatan terbaru ada di akhir

  return (
    <section>
      <div className="section-header">
        <h2 className="section-title">{t('dashboard.recent')}</h2>
        {recent.length > 0 && <Link to="/progress" className="inline-link small">{t('dashboard.recent.all')}</Link>}
      </div>
      {recent.length === 0 ? (
        <div className="empty">
          <h3>{t('dashboard.recent.none')}</h3>
          <p className="small muted">{t('dashboard.recent.noneHelp')}</p>
        </div>
      ) : (
        <ul className="card recent">
          {recent.map((record, index) => (
            <li key={`${record.at}-${index}`}>
              <RecordText record={record} />
              <span className="small muted">{getDayName(record.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
