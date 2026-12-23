// Memutar semua baris berurutan. Kalau suara tidak ada, atau pengguna memilih membaca, teksnya ditampilkan.
// isTextOnPage = true dipakai di langkah transkrip, karena teksnya sudah ada di halaman.
import { useEffect, useState } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { prepareVoices, speak, stopSpeaking } from '../../services/speech.js';
import Icon from '../../components/common/Icon.jsx';
import ProgressBars from '../../components/learning/ProgressBars.jsx';
import TranscriptLines from './TranscriptLines.jsx';

export default function AudioPlayer({ content, isTextOnPage = false }) {
  const { t } = useI18n();
  const [mode, setMode] = useState('audio'); // 'audio', 'text' (pilihan pengguna), atau 'missing'
  const [line, setLine] = useState(null); // nomor baris yang sedang dibacakan
  const [hasPlayed, setHasPlayed] = useState(false);
  const isPlaying = line !== null;
  const total = content.lines.length;

  useEffect(() => {
    prepareVoices();
    return stopSpeaking;
  }, []);

  function stop() {
    stopSpeaking();
    setLine(null);
  }

  function play() {
    setMode('audio');
    setHasPlayed(true);
    setLine(0);
    speak(
      content.lines.map(({ text, speaker }) => ({ text, voice: content.speakers[speaker].voice })),
      {
        onLine: setLine,
        onEnd: () => setLine(null),
        onUnavailable: () => {
          setLine(null);
          setMode('missing');
        },
      },
    );
  }

  if (mode !== 'audio') {
    const isMissing = mode === 'missing';
    return (
      <section className="card player" aria-label={t('player.label')}>
        <div role="status">
          <h2>{t(isMissing ? 'player.missing' : 'player.reading')}</h2>
          <p className="small muted">{t(isTextOnPage ? 'player.missingHelp' : 'player.textHelp')}</p>
        </div>
        {!isTextOnPage && <TranscriptLines content={content} isPlain />}
        <button type="button" className="button button--quiet button--small player__switch" onClick={isMissing ? play : () => setMode('audio')}>
          {t(isMissing ? 'player.retry' : 'player.listen')}
        </button>
      </section>
    );
  }

  return (
    <section className="card player" aria-label={t('player.label')}>
      <div className="player__row">
        <button type="button" className={`button button--${hasPlayed ? 'secondary' : 'primary'}`} onClick={isPlaying ? stop : play}>
          <Icon name="sound" /> {t(isPlaying ? 'player.stop' : 'player.play')}
        </button>
        <div className="player__status">
          <p className="small muted bars-label">{isPlaying ? t('player.line', { number: line + 1, total }) : t('player.length', { count: total })}</p>
          <ProgressBars states={content.lines.map((_, index) => (isPlaying && index <= line ? 'current' : 'todo'))} />
        </div>
      </div>
      {!isTextOnPage && (
        <button type="button" className="button button--quiet button--small player__switch" onClick={() => { stop(); setMode('text'); }}>
          {t('player.read')}
        </button>
      )}
    </section>
  );
}
