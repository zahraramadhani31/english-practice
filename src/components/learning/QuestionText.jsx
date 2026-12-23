// Teks soal. "____" ditampilkan sebagai garis dan dibacakan sebagai "bagian kosong" oleh pembaca layar.
import { Fragment } from 'react';
import { useI18n } from '../../hooks/useI18n.js';

export default function QuestionText({ text }) {
  const { t, language } = useI18n();
  return text.split('____').map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <span className="blank" role="img" lang={language} aria-label={t('quiz.blank')} />}
      {part}
    </Fragment>
  ));
}
