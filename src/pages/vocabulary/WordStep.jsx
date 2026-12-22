// Langkah 1 (kata dan arti) dan langkah 2 (kata dalam kalimat). Bentuknya sama, isinya berbeda.
import { useI18n } from '../../hooks/useI18n.js';
import { useSpeech } from '../../hooks/useSpeech.js';
import SentenceRow from '../../components/learning/SentenceRow.jsx';
import Toast from '../../components/common/Toast.jsx';

export default function WordStep({ kind, unit, words, onFinish }) {
  const { t, pick, language } = useI18n();
  const { say, message } = useSpeech();
  const isLearn = kind === 'learn';

  return (
    <>
      <div>
        <h1 tabIndex={-1} className="step-title">{t(`vocab.${kind}`, { count: words.length, title: pick(unit.title) })}</h1>
        <p className="lead">{t(`vocab.${kind}.help`)}</p>
      </div>
      <ul className="sentence-list">
        {words.map((item) => (
          <SentenceRow
            key={item.word}
            text={isLearn ? item.word : item.example}
            tag={isLearn ? t(`pos.${item.pos}`) : null}
            // Dalam bahasa Inggris tidak ada terjemahan kalimat, jadi arti katanya yang ditampilkan.
            meaning={isLearn ? pick(item.meaning) : item.translation[language] ?? `${item.word}: ${item.meaning.en}`}
            onListen={say}
          />
        ))}
      </ul>
      <div className="lesson-actions">
        <button type="button" className="button button--primary" onClick={onFinish}>
          {t('lesson.continue', { step: t(isLearn ? 'step.2' : 'step.3') })}
        </button>
      </div>
      <Toast message={message} />
    </>
  );
}
