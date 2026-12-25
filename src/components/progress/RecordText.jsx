// Satu catatan latihan dalam kata-kata, misalnya "Makanan dan belanja" dan "Kosakata, A2: Cek (10 dari 12 benar)".
import { getLevelUnits } from '../../data/units.js';
import { useI18n } from '../../hooks/useI18n.js';

export default function RecordText({ record, as: Title = 'h3' }) {
  const { t, pick } = useI18n();
  const unit = getLevelUnits(record.level).find((item) => item.skill === record.skill);
  return (
    <div>
      <Title className="record__title">{pick(unit.title)}</Title>
      <p className="small muted">
        {t(`skill.${record.skill}`)}, {record.level}: {t(`step.${record.step}`)}
        {record.score && ` (${t('quiz.score', record.score)})`}
      </p>
    </div>
  );
}
