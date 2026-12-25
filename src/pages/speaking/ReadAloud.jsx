// Latihan opsional di langkah 2: membaca kalimat contoh, lalu melihat kata yang tertangkap browser.
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { useDictation } from '../../hooks/useDictation.js';
import { canDictate } from '../../services/dictation.js';
import { compareReading, stripPunctuation } from '../../utils/reading.js';
import DictationProblem from '../../components/learning/DictationProblem.jsx';
import Icon from '../../components/common/Icon.jsx';

// say(teks) membacakan, stopSound() menghentikan suara, isPlaying = contoh lengkap sedang diputar.
export default function ReadAloud({ sentences, say, stopSound, isPlaying }) {
  const { t, language } = useI18n();
  const [index, setIndex] = useState(0);
  const [transcript, setTranscript] = useState(null);
  const { isListening, problem, toggle, cancel } = useDictation(setTranscript);
  const resultRef = useRef(null);

  // Suara dari speaker tidak boleh ikut terdengar mikrofon.
  useEffect(() => { if (isPlaying) cancel(); }, [isPlaying, cancel]);
  useEffect(() => { if (transcript !== null) resultRef.current?.scrollIntoView?.({ block: 'nearest' }); }, [transcript]);

  if (!canDictate()) return <p className="small muted">{t('reading.unsupported')}</p>;

  const { text, translation } = sentences[index];

  function read() {
    if (!isListening) {
      stopSound();
      setTranscript(null);
    }
    toggle();
  }

  function listen(value) {
    cancel();
    say(value);
  }

  function goNext() {
    cancel();
    stopSound();
    setTranscript(null);
    setIndex((index + 1) % sentences.length);
  }

  let label = 'reading.start';
  if (isListening) label = 'dictation.listening';
  else if (transcript !== null) label = 'speaking.tryAgain';

  return (
    <section className="card reading" aria-labelledby="reading-title">
      <div>
        <h2 id="reading-title" className="section-title">{t('reading.title')}</h2>
        <p className="small muted">{t('reading.help')}</p>
      </div>
      <div>
        <p className="small muted">{t('reading.position', { number: index + 1, total: sentences.length })}</p>
        <p lang="en" className="reading__text">{text}</p>
        {translation[language] && <p className="small muted">{translation[language]}</p>}
      </div>
      <div className="actions">
        <button type="button" className="button button--primary" onClick={read}><Icon name="speaking" /> {t(label)}</button>
        <button type="button" className="button button--secondary" aria-label={t('audio.listenTo', { text })} onClick={() => listen(text)}><Icon name="sound" /> {t('audio.listen')}</button>
        <button type="button" className="button button--quiet" onClick={goNext}>{t('reading.next')}</button>
      </div>
      <DictationProblem problem={problem} unavailableKey="reading.unavailable" />
      <div role="status" ref={resultRef} className="reading__status">
        {transcript !== null && <ReadingResult sentence={text} transcript={transcript} onListen={listen} />}
      </div>
    </section>
  );
}

function ReadingResult({ sentence, transcript, onListen }) {
  const { t } = useI18n();
  const { words, heard, total } = compareReading(sentence, transcript);
  const missed = [...new Set(words.filter((word) => word.status === 'missed').map((word) => stripPunctuation(word.text)))];

  return (
    <div className="reading__result">
      <p className="reading__score">{t('reading.score', { heard, total })}</p>
      <p lang="en" className="reading__words">
        {words.map((word, index) => (
          <span key={`${word.text}-${index}`}><span className={`reading__word--${word.status}`}>{word.text}</span> </span>
        ))}
      </p>
      <p className="small muted">{t('reading.heard')} <span lang="en">“{transcript}”</span></p>
      {missed.length === 0 ? <p>{t('reading.all')}</p> : (
        <div>
          <p>{t('reading.missed')}</p>
          <ul className="reading__missed">
            {missed.map((word) => (
              <li key={word}>
                <button type="button" className="button button--secondary button--small" aria-label={t('audio.listenTo', { text: word })} onClick={() => onListen(word)}>
                  <Icon name="sound" /> <span lang="en">{word}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="small muted">{t('reading.honest')}</p>
    </div>
  );
}
