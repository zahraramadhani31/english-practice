// Langkah 4: membaca teks lengkap. Terjemahan baru muncul di sini, setelah semua soal dijawab.
import { useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '../../hooks/useI18n.js';
import { useFocusOnMount } from '../../hooks/useFocusOnMount.js';
import AudioPlayer from './AudioPlayer.jsx';
import TranscriptLines from './TranscriptLines.jsx';

export default function TranscriptStep({ content, lastScore, onFinish, onListenAgain }) {
  const { t } = useI18n();
  const [isFinished, setIsFinished] = useState(false);

  if (isFinished) return <ListeningDone lastScore={lastScore} onListenAgain={onListenAgain} />;

  return (
    <>
      <div>
        <h1 tabIndex={-1} className="step-title">{t('listening.transcript')}</h1>
        <p className="lead">{t('listening.transcript.help')}</p>
      </div>
      <AudioPlayer content={content} isTextOnPage />
      <TranscriptLines content={content} />
      <div className="lesson-actions">
        <button type="button" className="button button--primary" onClick={() => { onFinish(); setIsFinished(true); }}>{t('listening.finish')}</button>
      </div>
    </>
  );
}

function ListeningDone({ lastScore, onListenAgain }) {
  const { t } = useI18n();
  const titleRef = useFocusOnMount();
  return (
    <>
      <div className="card result-card">
        <h1 ref={titleRef} tabIndex={-1} className="step-title">{t('listening.done')}</h1>
        <p className="lead">{lastScore && t('lesson.lastResult', lastScore)} {t('listening.done.help')}</p>
      </div>
      <div className="actions">
        <Link to="/learn" className="button button--primary">{t('lesson.toPath')}</Link>
        <button type="button" className="button button--secondary" onClick={onListenAgain}>{t('listening.again')}</button>
      </div>
    </>
  );
}
