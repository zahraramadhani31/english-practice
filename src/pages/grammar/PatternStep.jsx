// Langkah 1 (pola) dan langkah 2 (contoh). Bentuknya sama, isinya berbeda.
import { useI18n } from '../../hooks/useI18n.js';
import { useSpeech } from '../../hooks/useSpeech.js';
import SentenceRow from '../../components/learning/SentenceRow.jsx';
import Toast from '../../components/common/Toast.jsx';

export default function PatternStep({ content, nextStep, onFinish }) {
  const { t, pick, language } = useI18n();
  const { say, message } = useSpeech();

  return (
    <>
      <div>
        <h1 tabIndex={-1} className="step-title">{pick(content.title)}</h1>
        <p className="lead">{pick(content.help)}</p>
      </div>
      <ul className="sentence-list sentence-list--single">
        {content.items.map((item) => (
          <SentenceRow key={item.text} text={item.text} meaning={item.translation[language]} note={pick(item.note)} onListen={say} />
        ))}
      </ul>
      <div className="lesson-actions">
        <button type="button" className="button button--primary" onClick={onFinish}>{t('lesson.continue', { step: t(`step.${nextStep}`) })}</button>
      </div>
      <Toast message={message} />
    </>
  );
}
