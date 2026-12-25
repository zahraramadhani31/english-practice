// Langkah 3: menjawab dengan suara (SpeakTimer) atau dengan tulisan (WriteAnswer).
import { useI18n } from '../../hooks/useI18n.js';
import { canRecord } from '../../services/microphone.js';
import SpeakTimer from './SpeakTimer.jsx';
import WriteAnswer from './WriteAnswer.jsx';

export default function SpeakStep({ content, answer, onAnswerChange, onFinish }) {
  const { t, pick, language } = useI18n();
  const { prompt, task, seconds: limit, minSentences, learn } = content;
  const { isWritten, text, recording } = answer;

  // Memakai nilai terbaru, karena hasil rekaman dan dikte datang belakangan.
  const change = (part) => onAnswerChange((current) => ({ ...current, ...part }));
  const changeText = (update) => onAnswerChange((current) => ({ ...current, text: update(current.text) }));

  let note = 'speaking.privacy.write';
  if (!isWritten) note = canRecord() ? 'speaking.privacy.speak' : 'recording.unsupported';

  return (
    <>
      <section className="hero speak">
        <div className="speak__intro">
          <h1 tabIndex={-1} lang="en">{prompt.text}</h1>
          {prompt.translation[language] && <p>{prompt.translation[language]}</p>}
          <p><strong>{pick(task)}</strong></p>
        </div>
        {!isWritten && <SpeakTimer limit={limit} recording={recording} onRecordingChange={(value) => change({ recording: value })} onFinish={onFinish} />}
      </section>

      {isWritten && <WriteAnswer text={text} minSentences={minSentences} onTextChange={changeText} onFinish={onFinish} />}

      <details className="phrases">
        <summary>{t('speaking.phrases')}</summary>
        <ul>
          {learn.items.map((item) => (
            <li key={item.text}>
              <p lang="en">{item.text}</p>
              {item.translation[language] && <p className="small muted">{item.translation[language]}</p>}
            </li>
          ))}
        </ul>
      </details>

      <div className="speak-footer">
        <p className="small muted">{t(note)}</p>
        <button type="button" className="button button--quiet button--small" onClick={() => change({ isWritten: !isWritten })}>{t(isWritten ? 'speaking.speak' : 'speaking.write')}</button>
      </div>
    </>
  );
}
