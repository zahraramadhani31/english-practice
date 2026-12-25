// Perekam untuk satu halaman. Mikrofon selalu dimatikan saat halaman ditinggalkan.
import { useCallback, useEffect, useRef, useState } from 'react';
import { getMicrophoneProblem, startRecording } from '../services/microphone.js';

// status: 'idle', 'asking' (menunggu izin), atau 'recording'
export function useRecorder(onRecorded) {
  const [status, setStatus] = useState('idle');
  const [problem, setProblem] = useState(null);
  const recorder = useRef(null);
  const attempt = useRef(0); // izin yang baru diberikan setelah pengguna pindah halaman harus diabaikan
  const callback = useRef(onRecorded);
  useEffect(() => { callback.current = onRecorded; });

  const cancel = useCallback(() => {
    attempt.current += 1;
    recorder.current?.cancel();
    recorder.current = null;
    setStatus('idle');
  }, []);
  useEffect(() => cancel, [cancel]);

  // Mengembalikan true kalau rekaman benar-benar mulai.
  const start = useCallback(async () => {
    cancel();
    setProblem(null);
    setStatus('asking');
    const current = attempt.current;
    try {
      const session = await startRecording((blob) => {
        recorder.current = null;
        setStatus('idle');
        if (blob.size === 0) setProblem('failed');
        callback.current(blob.size > 0 ? blob : null);
      });
      if (current !== attempt.current) {
        session.cancel();
        return false;
      }
      recorder.current = session;
      setStatus('recording');
      return true;
    } catch (error) {
      if (current !== attempt.current) return false;
      setStatus('idle');
      setProblem(getMicrophoneProblem(error));
      return false;
    }
  }, [cancel]);

  const stop = useCallback(() => recorder.current?.stop(), []);
  return { status, problem, start, stop, cancel };
}
