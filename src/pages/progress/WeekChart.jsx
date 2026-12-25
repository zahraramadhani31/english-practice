// Diagram batang tujuh hari terakhir. Setiap batang bisa ditekan untuk melihat rinciannya.
import { useState } from 'react';
import { SKILLS } from '../../data/constants.js';
import { useDayName } from '../../hooks/useDayName.js';
import { useI18n } from '../../hooks/useI18n.js';

const TODAY = 6;

export default function WeekChart({ week, goal }) {
  const { t, language } = useI18n();
  const getDayName = useDayName();
  const [selected, setSelected] = useState(TODAY);

  const highest = Math.max(goal, ...week.map((day) => day.records.length));
  const toPercent = (count) => `${(count / highest) * 100}%`;
  const getTitle = (day) => getDayName(day.date, { weekday: 'long', month: 'long', day: 'numeric' });
  const countSteps = (day) => t('progress.steps', { count: day.records.length });
  const day = week[selected];
  const detail = SKILLS.map((skill) => [t(`skill.${skill}`), day.records.filter((record) => record.skill === skill).length])
    .filter(([, count]) => count > 0)
    .map(([name, count]) => `${name} ${count}`)
    .join(', ');

  return (
    <section className="card week" aria-labelledby="week-title">
      <div>
        <h2 id="week-title" className="section-title">{t('progress.week')}</h2>
        <p className="small muted">{t('progress.week.help', { goal })}</p>
      </div>
      <div role="group" aria-labelledby="week-title" className="week__days">
        {week.map((item, index) => {
          const count = item.records.length;
          return (
            <button
              key={item.date.getTime()}
              type="button"
              className="week__day"
              aria-pressed={index === selected}
              aria-label={`${getTitle(item)}: ${countSteps(item)}`}
              onClick={() => setSelected(index)}
            >
              <span className="week__plot">
                <span className="week__goal" style={{ bottom: toPercent(goal) }} />
                <span className={count >= goal ? 'week__bar week__bar--met' : 'week__bar'} style={{ height: toPercent(count) }}>
                  <span className="week__count">{count}</span>
                </span>
              </span>
              <span className="week__label">{item.date.toLocaleDateString(language === 'id' ? 'id-ID' : 'en-US', { weekday: 'short' })}</span>
            </button>
          );
        })}
      </div>
      <p role="status" className="small"><strong>{getTitle(day)}: {countSteps(day)}.</strong> <span className="muted">{detail}</span></p>
    </section>
  );
}
