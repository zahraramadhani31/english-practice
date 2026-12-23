// Langkah 3: menjawab dengan suara (memakai timer) atau dengan tulisan. Mikrofon tidak dipakai.
import { useI18n } from '../../hooks/useI18n.js';
import { useTimer } from '../../hooks/useTimer.js';
import { countSentences, formatTime } from '../../utils/speaking.js';

export default function SpeakStep({ content, answer, onAnswerChange, onFinish }) {
  const { t, pick, language } = useI18n();
  const { prompt, task, seconds: limit, minSentences, learn } = content;
  const timer = useTimer(limit);
  const { isWritten, text } = answer;
  const sentences = countSentences(text);
  const isEnough = sentences >= minSentences;

  function toggleMode() {
    timer.reset();
    onAnswerChange({ ...answer, isWritten: !isWritten });
  }

  return (
    <>
      <section className="hero speak">
        <div className="speak__intro">
          <h1 tabIndex={-1} lang="en">{prompt.text}</h1>
          {prompt.translation[language] && <p>{prompt.translation[language]}</p>}
          <p><strong>{pick(task)}</strong></p>
        </div>
        {!isWritten && <SpeakTimer timer={timer} limit={limit} onFinish={onFinish} />}
      </section>

      {isWritten && (
        <div className="write">
          <label htmlFor="answer">{t('speaking.answer')}</label>
          <textarea
            id="answer"
            lang="en"
            className="field"
            value={text}
            maxLength={3000}
            aria-describedby="answer-count"
            onChange={(event) => onAnswerChange({ ...answer, text: event.target.value })}
          />
          <p id="answer-count" className={isEnough ? 'small write__count--enough' : 'small muted'}>
            {t(isEnough ? 'speaking.sentences.enough' : 'speaking.sentences', { count: sentences, min: minSentences })}
          </p>
          <div className="lesson-actions">
            <button type="button" className="button button--primary" disabled={!isEnough} onClick={onFinish}>{t('speaking.toCheck')}</button>
          </div>
        </div>
      )}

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
        <p className="small muted">{t(isWritten ? 'speaking.privacy.write' : 'speaking.privacy.speak')}</p>
        <button type="button" className="button button--quiet button--small" onClick={toggleMode}>{t(isWritten ? 'speaking.speak' : 'speaking.write')}</button>
      </div>
    </>
  );
}

function SpeakTimer({ timer, limit, onFinish }) {
  const { t } = useI18n();
  const { phase, seconds, start, stop } = timer;
  const left = limit - seconds;
  const note = phase === 'stopped' && left === 0 ? 'over' : phase;

  // Satu tombol yang berganti tugas, supaya fokus keyboard tidak hilang saat tahapnya berubah.
  const main = {
    ready: { label: 'speaking.start', action: start },
    running: { label: 'speaking.stop', action: stop },
    stopped: { label: 'speaking.toCheck', action: onFinish },
  }[phase];

  return (
    <>
      <div className="speak__clock">
        <p role="timer" className="speak__time">{formatTime(phase === 'stopped' ? seconds : left)}</p>
        <p role="status">{t(`speaking.timer.${note}`)}</p>
      </div>
      <div className="speak__bar" aria-hidden="true"><span style={{ width: `${(left / limit) * 100}%` }} /></div>
      <div className="actions">
        <button type="button" className="button button--inverse" onClick={main.action}>{t(main.label)}</button>
        {phase === 'stopped' && <button type="button" className="button button--ghost" onClick={start}>{t('speaking.tryAgain')}</button>}
      </div>
    </>
  );
}
