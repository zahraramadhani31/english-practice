// Memutar rekaman jawaban. Memakai tombol sendiri, karena pemutar bawaan sering salah menampilkan durasi rekaman.
import { useRef, useState } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { formatTime } from '../../utils/speaking.js';
import Icon from '../common/Icon.jsx';

export default function RecordingPlayer({ recording, className = 'button--secondary' }) {
  const { t } = useI18n();
  const audioRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);

  function toggle() {
    const audio = audioRef.current;
    if (isPlaying) {
      audio.pause();
      return;
    }
    audio.currentTime = 0;
    setHasFailed(false);
    audio.play().catch((error) => error.name !== 'AbortError' && setHasFailed(true));
  }

  return (
    <>
      <audio ref={audioRef} src={recording.url} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)} onEnded={() => setIsPlaying(false)} />
      <button type="button" className={`button ${className}`} onClick={toggle}>
        <Icon name="sound" /> {t(isPlaying ? 'player.stop' : 'recording.play')} <span>{formatTime(recording.seconds)}</span>
      </button>
      {hasFailed && <p role="alert">{t('recording.playFailed')}</p>}
    </>
  );
}
