// Langkah 4: pengguna memeriksa jawabannya sendiri. Tidak ada nilai, karena aplikasi tidak menilai jawabannya.
// Masukan AI nanti ditambahkan di sini: answer.text sudah berisi jawaban yang ditulis pengguna.
import { useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '../../hooks/useI18n.js';
import { useFocusOnMount } from '../../hooks/useFocusOnMount.js';
import RecordingPlayer from '../../components/learning/RecordingPlayer.jsx';

const CLEAR_POSITION = 2; // poin "jelas" sama untuk semua unit dan disisipkan di urutan ketiga

export default function SelfCheckStep({ content, answer, onFinish, onAnswerAgain }) {
  const { t, pick } = useI18n();
  const [checked, setChecked] = useState([]);
  const [isFinished, setIsFinished] = useState(false);

  const isWritten = answer.isWritten && answer.text.trim() !== '';
  const clearKey = isWritten ? 'speaking.clear.write' : 'speaking.clear.speak';
  const points = content.checks.map((item) => ({ question: pick(item.question), tip: pick(item.tip) }));
  points.splice(CLEAR_POSITION, 0, { question: t(clearKey), tip: t(`${clearKey}.tip`) });

  if (isFinished) {
    const missed = points.filter((_, index) => !checked.includes(index));
    return <SpeakingDone total={points.length} missed={missed} onAnswerAgain={onAnswerAgain} />;
  }

  const toggle = (index) => setChecked(checked.includes(index) ? checked.filter((item) => item !== index) : [...checked, index]);

  return (
    <>
      <div>
        <h1 tabIndex={-1} className="step-title">{t('speaking.check')}</h1>
        <p className="lead">{t('speaking.check.help')}</p>
      </div>
      {isWritten && (
        <section>
          <h2 className="section-title">{t('speaking.answer')}</h2>
          <p lang="en" className="card written-answer">{answer.text.trim()}</p>
        </section>
      )}
      {!answer.isWritten && answer.recording && (
        <section className="card recording">
          <div>
            <h2 className="section-title">{t('speaking.answer')}</h2>
            <p className="small muted">{t('recording.check')}</p>
          </div>
          <RecordingPlayer recording={answer.recording} />
        </section>
      )}
      <fieldset className="card checklist" aria-label={t('speaking.check')}>
        {points.map((point, index) => (
          <label key={point.question}>
            <input type="checkbox" checked={checked.includes(index)} onChange={() => toggle(index)} />
            <span className="checklist__text">
              <strong>{point.question}</strong>
              <span className="small muted">{point.tip}</span>
            </span>
          </label>
        ))}
      </fieldset>
      <p role="status">{t('speaking.checked', { done: checked.length, total: points.length })}</p>
      <div className="actions">
        <button type="button" className="button button--primary" onClick={() => { onFinish(); setIsFinished(true); }}>{t('speaking.finish')}</button>
        <button type="button" className="button button--secondary" onClick={onAnswerAgain}>{t('speaking.answerAgain')}</button>
      </div>
    </>
  );
}

function SpeakingDone({ total, missed, onAnswerAgain }) {
  const { t } = useI18n();
  const titleRef = useFocusOnMount();
  return (
    <>
      <div className="card result-card">
        <h1 ref={titleRef} tabIndex={-1} className="step-title">{t('speaking.done')}</h1>
        <p className="lead">{t('speaking.done.help', { done: total - missed.length, total })}</p>
      </div>
      {missed.length > 0 && (
        <section>
          <h2 className="section-title">{t('speaking.nextTime')}</h2>
          <ul className="card preview">
            {missed.map((point) => (
              <li key={point.question}><strong>{point.question}</strong><p className="small muted">{point.tip}</p></li>
            ))}
          </ul>
        </section>
      )}
      <div className="actions">
        <Link to="/learn" className="button button--primary">{t('lesson.toPath')}</Link>
        <button type="button" className="button button--secondary" onClick={onAnswerAgain}>{t('speaking.answerAgain')}</button>
      </div>
    </>
  );
}
