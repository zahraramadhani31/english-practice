// Mendengarkan satu ucapan, lalu memberikan teksnya. Mikrofon dilepas saat halaman ditinggalkan.
import { useCallback, useEffect, useRef, useState } from 'react';
import { startDictation } from '../services/dictation.js';

export function useDictation(onText) {
  const session = useRef(null);
  const [isListening, setIsListening] = useState(false);
  const [problem, setProblem] = useState(null); // 'denied', 'missing', 'silent', atau 'unavailable'

  const cancel = useCallback(() => {
    session.current?.cancel();
    session.current = null;
    setIsListening(false);
  }, []);
  useEffect(() => cancel, [cancel]);

  function toggle() {
    if (isListening) {
      session.current?.stop();
      return;
    }
    setProblem(null);
    setIsListening(true);
    session.current = startDictation({
      onText: (text) => { setIsListening(false); onText(text); },
      onProblem: (reason) => { setIsListening(false); setProblem(reason); },
    });
  }

  return { isListening, problem, toggle, cancel };
}
