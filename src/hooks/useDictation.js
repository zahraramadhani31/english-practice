// Mendengarkan satu ucapan, lalu memberikan teksnya. Mikrofon dilepas saat halaman ditinggalkan.
import { useCallback, useEffect, useRef, useState } from 'react';
import { playCue, prepareCue } from '../services/cue.js';
import { startDictation } from '../services/dictation.js';

// status: 'idle', 'starting' (menyiapkan), 'listening' (silakan bicara), atau 'hearing' (suara terdengar)
export function useDictation(onText) {
  const session = useRef(null);
  const [status, setStatus] = useState('idle');
  const [problem, setProblem] = useState(null); // 'denied', 'missing', 'silent', atau 'unavailable'
  const isListening = status !== 'idle';

  const cancel = useCallback(() => {
    session.current?.cancel();
    session.current = null;
    setStatus('idle');
  }, []);
  useEffect(() => cancel, [cancel]);

  function toggle() {
    if (isListening) {
      session.current?.stop();
      return;
    }
    let isReady = false;
    const finish = (report) => (value) => {
      setStatus('idle');
      if (isReady) playCue('stop');
      report(value);
    };
    prepareCue();
    setProblem(null);
    setStatus('starting');
    session.current = startDictation({
      onReady: () => { isReady = true; setStatus('listening'); playCue('start'); },
      onSpeech: () => setStatus('hearing'),
      onText: finish(onText),
      onProblem: finish(setProblem),
    });
  }

  return { status, isListening, problem, toggle, cancel };
}
