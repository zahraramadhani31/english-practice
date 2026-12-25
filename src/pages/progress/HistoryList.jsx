// Riwayat belajar per hari. Lima hari pertama dulu, sisanya lewat tombol.
import { useState } from 'react';
import { useDayName } from '../../hooks/useDayName.js';
import { useI18n } from '../../hooks/useI18n.js';
import { groupByDay } from '../../utils/progress.js';
import RecordText from '../../components/progress/RecordText.jsx';

const PAGE_SIZE = 5;

export default function HistoryList({ records }) {
  const { t } = useI18n();
  const getDayName = useDayName();
  const [visible, setVisible] = useState(PAGE_SIZE);
  const days = groupByDay(records);

  return (
    <section>
      <h2 className="section-title list-title">{t('progress.history')}</h2>
      <ol className="card history">
        {days.slice(0, visible).map((day) => (
          <li key={day.at} className="history__day">
            <h3 className="history__date">{getDayName(day.at, { weekday: 'long', month: 'long', day: 'numeric' })}</h3>
            <ul>
              {day.records.map((record, index) => <li key={`${record.at}-${index}`}><RecordText record={record} as="h4" /></li>)}
            </ul>
          </li>
        ))}
      </ol>
      {days.length > visible && (
        <button type="button" className="button button--quiet history__more" onClick={() => setVisible(visible + PAGE_SIZE)}>{t('progress.more')}</button>
      )}
    </section>
  );
}
