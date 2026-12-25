// Menjawab dengan tulisan. Kalau browser mendukung, kalimatnya juga bisa diucapkan.
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { canDictate, startDictation } from '../../services/dictation.js';
import { addSentence, countSentences } from '../../utils/speaking.js';
import Icon from '../../components/common/Icon.jsx';

const MAX_LENGTH = 3000;

export default function WriteAnswer({ text, minSentences, onTextChange, onFinish }) {
  const { t } = useI18n();
  const sentences = countSentences(text);
  const isEnough = sentences >= minSentences;

  return (
    <div className="write">
      <label htmlFor="answer">{t('speaking.answer')}</label>
      <textarea
        id="answer"
        lang="en"
        className="field"
        value={text}
        maxLength={MAX_LENGTH}
        aria-describedby="answer-count"
        onChange={(event) => { const { value } = event.target; onTextChange(() => value); }}
      />
      <p id="answer-count" role="status" className={isEnough ? 'small write__count--enough' : 'small muted'}>
        {t(isEnough ? 'speaking.sentences.enough' : 'speaking.sentences', { count: sentences, min: minSentences })}
      </p>
      {canDictate() && <Dictation onText={(spoken) => onTextChange((current) => addSentence(current, spoken).slice(0, MAX_LENGTH))} />}
      <div className="lesson-actions">
        <button type="button" className="button button--primary" disabled={!isEnough} onClick={onFinish}>{t('speaking.toCheck')}</button>
      </div>
    </div>
  );
}

function Dictation({ onText }) {
  const { t } = useI18n();
  const session = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [problem, setProblem] = useState(null);
  useEffect(() => () => session.current?.cancel(), []);

  function toggle() {
    if (isListening) {
      session.current.stop();
      return;
    }
    setProblem(null);
    setIsListening(true);
    session.current = startDictation({
      onText: (spoken) => { setIsListening(false); onText(spoken); },
      onProblem: (reason) => { setIsListening(false); setProblem(reason); },
    });
  }

  const isMicrophoneProblem = problem === 'denied' || problem === 'missing';
  return (
    <div className="dictation">
      <p className="small muted">{t('dictation.help')}</p>
      <button type="button" className="button button--secondary" onClick={toggle}>
        <Icon name="speaking" /> {t(isListening ? 'dictation.listening' : 'dictation.start')}
      </button>
      {problem && <p role="alert" className="error">{t(`${isMicrophoneProblem ? 'microphone' : 'dictation'}.${problem}`)}</p>}
    </div>
  );
}
