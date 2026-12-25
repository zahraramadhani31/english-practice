// Langkah 2: contoh jawaban yang bisa didengarkan, lalu dicoba dibaca sendiri.
import { useEffect, useState } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { useToast } from '../../hooks/useToast.js';
import { prepareVoices, speak, stopSpeaking } from '../../services/speech.js';
import Icon from '../../components/common/Icon.jsx';
import Toast from '../../components/common/Toast.jsx';
import ReadAloud from './ReadAloud.jsx';

export default function SampleStep({ content, onFinish }) {
  const { t, language } = useI18n();
  const { message, showMessage } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);
  const { prompt, sample } = content;
  const hasTranslation = Boolean(prompt.translation[language]);

  useEffect(() => {
    prepareVoices();
    return stopSpeaking;
  }, []);

  function stopSound() {
    stopSpeaking();
    setIsPlaying(false);
  }

  function say(text) {
    stopSound();
    speak([{ text }], { onUnavailable: () => showMessage(t('audio.missing')) });
  }

  function toggle() {
    if (isPlaying) {
      stopSound();
      return;
    }
    setIsPlaying(true);
    // Dikirim per kalimat, karena sebagian browser memotong teks yang panjang.
    speak(sample.map(({ text }) => ({ text })), {
      onEnd: () => setIsPlaying(false),
      onUnavailable: () => {
        setIsPlaying(false);
        showMessage(t('audio.missing'));
      },
    });
  }

  return (
    <>
      <div>
        <h1 tabIndex={-1} className="step-title">{t('speaking.sample')}</h1>
        <p className="lead">{t('speaking.sample.help')}</p>
      </div>
      <section className="card sample">
        <div>
          <p lang="en" className="sample__prompt">{prompt.text}</p>
          {hasTranslation && <p className="small muted">{prompt.translation[language]}</p>}
        </div>
        <button type="button" className="button button--secondary" onClick={toggle}>
          <Icon name="sound" /> {t(isPlaying ? 'player.stop' : 'audio.listen')}
        </button>
        <p lang="en" className="sample__text">{sample.map((line) => line.text).join(' ')}</p>
        {hasTranslation && <p className="small muted sample__translation">{sample.map((line) => line.translation[language]).join(' ')}</p>}
      </section>
      <ReadAloud sentences={sample} say={say} stopSound={stopSound} isPlaying={isPlaying} />
      <div className="lesson-actions">
        <button type="button" className="button button--primary" onClick={onFinish}>{t('lesson.continue', { step: t('step.3') })}</button>
      </div>
      <Toast message={message} />
    </>
  );
}
