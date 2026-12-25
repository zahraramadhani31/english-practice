// Perekam untuk satu halaman. Mikrofon selalu dimatikan saat halaman ditinggalkan.
import { useCallback, useEffect, useRef, useState } from 'react';
import { measureLevel, playCue, prepareCue } from '../services/cue.js';
import { closeMicrophone, getMicrophoneProblem, openMicrophone, startRecording } from '../services/microphone.js';
import { wait } from '../utils/wait.js';

const COUNTDOWN = [3, 2, 1];
const CUE_TIME = 300; // bunyi "mulai" selesai dulu supaya tidak ikut terekam

// status: 'idle', 'asking' (menunggu izin), 'countdown', atau 'recording'
export function useRecorder(onRecorded) {
  const [status, setStatus] = useState('idle');
  const [count, setCount] = useState(COUNTDOWN[0]);
  const [problem, setProblem] = useState(null);
  const [level, setLevel] = useState(null);
  const active = useRef({}); // { stream, session, level } yang sedang dipakai
  const attempt = useRef(0); // kalau dibatalkan atau pengguna pindah halaman, sisa prosesnya diabaikan
  const callback = useRef(onRecorded);
  useEffect(() => { callback.current = onRecorded; });

  const release = useCallback(() => {
    active.current.level?.close();
    closeMicrophone(active.current.stream);
    active.current = {};
    setLevel(null);
    setStatus('idle');
  }, []);

  const cancel = useCallback(() => {
    attempt.current += 1;
    active.current.session?.cancel();
    release();
  }, [release]);
  useEffect(() => cancel, [cancel]);

  // Mengembalikan true kalau rekaman benar-benar mulai.
  const start = useCallback(async () => {
    prepareCue();
    cancel();
    setProblem(null);
    setStatus('asking');
    const current = attempt.current;
    const isStale = () => current !== attempt.current;
    try {
      const stream = await openMicrophone();
      if (isStale()) {
        closeMicrophone(stream);
        return false;
      }
      active.current = { stream };
      setStatus('countdown');
      for (const number of COUNTDOWN) {
        setCount(number);
        await wait(1000);
        if (isStale()) return false;
      }
      playCue('start');
      await wait(CUE_TIME);
      if (isStale()) return false;
      active.current.session = startRecording(stream, (blob) => {
        release();
        playCue('stop');
        if (blob.size === 0) setProblem('failed');
        callback.current(blob.size > 0 ? blob : null);
      });
      active.current.level = measureLevel(stream);
      setLevel(active.current.level);
      setStatus('recording');
      return true;
    } catch (error) {
      if (isStale()) return false;
      release();
      setProblem(getMicrophoneProblem(error));
      return false;
    }
  }, [cancel, release]);

  const stop = useCallback(() => active.current.session?.stop(), []);
  return { status, count, level, problem, start, stop, cancel };
}
