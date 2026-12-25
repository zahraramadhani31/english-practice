// Menjawab dengan suara: direkam kalau pengguna memilihnya, atau hanya memakai timer.
import { useEffect, useRef } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { useRecorder } from '../../hooks/useRecorder.js';
import { useTimer } from '../../hooks/useTimer.js';
import { canRecord } from '../../services/microphone.js';
import { formatTime } from '../../utils/speaking.js';
import MicLevel from '../../components/learning/MicLevel.jsx';
import RecordingPlayer from '../../components/learning/RecordingPlayer.jsx';

export default function SpeakTimer({ limit, recording, onRecordingChange, onFinish }) {
  const { t } = useI18n();
  const { phase, seconds, start, stop, reset } = useTimer(limit);
  const startedAt = useRef(0);
  const mainRef = useRef(null);
  const isSupported = canRecord();

  const recorder = useRecorder((blob) => {
    stop(); // rekaman juga bisa berhenti sendiri
    const length = Math.min(limit, Math.max(1, Math.round((Date.now() - startedAt.current) / 1000)));
    onRecordingChange(blob && { url: URL.createObjectURL(blob), seconds: length });
  });
  const { status, count, level, problem, stop: stopRecorder } = recorder;

  useEffect(() => {
    if (phase === 'stopped') stopRecorder(); // tombol ditekan atau waktunya habis
  }, [phase, stopRecorder]);

  async function record() {
    onRecordingChange(null);
    if (!(await recorder.start())) return;
    startedAt.current = Date.now();
    start();
  }

  function speakOnly() {
    recorder.cancel();
    onRecordingChange(null);
    start();
    mainRef.current?.focus(); // tombol yang baru ditekan akan hilang
  }

  function tryAgain() {
    mainRef.current?.focus();
    if (recording) record();
    else if (isSupported) reset(); // kembali memilih: direkam atau tidak
    else speakOnly();
  }

  const left = limit - seconds;
  const isPreparing = status === 'asking' || status === 'countdown';
  const isDone = phase === 'stopped';
  let note = `speaking.timer.${isDone && left === 0 ? 'over' : phase}`;
  if (status !== 'idle') note = `recording.${status}`;

  // Satu tombol yang berganti tugas, supaya fokus keyboard tidak hilang saat tahapnya berubah.
  const main = isPreparing ? { label: 'recording.cancel', action: recorder.cancel } : {
    ready: isSupported ? { label: 'recording.start', action: record } : { label: 'speaking.start', action: speakOnly },
    running: { label: 'speaking.stop', action: stop },
    stopped: { label: 'speaking.toCheck', action: onFinish },
  }[phase];

  return (
    <>
      <div className="speak__clock">
        {status === 'countdown'
          ? <p key={count} className="speak__time speak__time--count" aria-hidden="true">{count}</p>
          : <p role="timer" className="speak__time">{formatTime(isDone ? seconds : left)}</p>}
        <p role="status" className={status === 'recording' ? 'speak__note speak__note--on' : 'speak__note'}>
          {status === 'recording' && <span className="rec-dot" aria-hidden="true" />}
          {t(note)}
        </p>
      </div>
      {level && <MicLevel level={level} />}
      <div className="speak__bar" aria-hidden="true"><span style={{ width: `${(left / limit) * 100}%` }} /></div>
      {problem && <p role="alert" className="speak__problem">{t(`microphone.${problem}`)}</p>}
      <div className="actions">
        <button ref={mainRef} type="button" className="button button--inverse" onClick={main.action}>{t(main.label)}</button>
        {isDone && !isPreparing && recording && <RecordingPlayer recording={recording} className="button--ghost" />}
        {isDone && !isPreparing && <button type="button" className="button button--ghost" onClick={tryAgain}>{t('speaking.tryAgain')}</button>}
        {phase === 'ready' && isSupported && !isPreparing && <button type="button" className="button button--ghost" onClick={speakOnly}>{t('recording.skip')}</button>}
      </div>
    </>
  );
}
