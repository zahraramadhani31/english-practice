// Langkah 1: kata dan ungkapan yang akan terdengar di audio.
import { useI18n } from '../../hooks/useI18n.js';
import { useSpeech } from '../../hooks/useSpeech.js';
import SentenceRow from '../../components/learning/SentenceRow.jsx';
import Toast from '../../components/common/Toast.jsx';

export default function ListeningWordStep({ words, onFinish }) {
  const { t, pick } = useI18n();
  const { say, message } = useSpeech();
  return (
    <>
      <div>
        <h1 tabIndex={-1} className="step-title">{t('listening.words')}</h1>
        <p className="lead">{t('listening.words.help')}</p>
      </div>
      <ul className="sentence-list">
        {words.map((item) => <SentenceRow key={item.text} text={item.text} meaning={pick(item.meaning)} onListen={say} />)}
      </ul>
      <div className="lesson-actions">
        <button type="button" className="button button--primary" onClick={onFinish}>{t('lesson.continue', { step: t('step.2') })}</button>
      </div>
      <Toast message={message} />
    </>
  );
}
