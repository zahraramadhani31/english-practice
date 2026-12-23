// Penghitung waktu. Memakai jam perangkat, jadi tetap tepat walaupun tab sempat tidak aktif.
// phase: 'ready' (belum mulai), 'running', atau 'stopped'
import { useCallback, useEffect, useState } from 'react';

const READY = { phase: 'ready', startedAt: 0, seconds: 0 };

export function useTimer(limit) {
  const [timer, setTimer] = useState(READY);
  const { phase, startedAt } = timer;

  useEffect(() => {
    if (phase !== 'running') return undefined;
    const id = setInterval(() => {
      const seconds = Math.min(limit, Math.floor((Date.now() - startedAt) / 1000));
      setTimer((current) => ({ ...current, seconds, phase: seconds >= limit ? 'stopped' : current.phase }));
    }, 250);
    return () => clearInterval(id);
  }, [phase, startedAt, limit]);

  const start = useCallback(() => setTimer({ phase: 'running', startedAt: Date.now(), seconds: 0 }), []);
  const stop = useCallback(() => setTimer((current) => ({ ...current, phase: 'stopped' })), []);
  const reset = useCallback(() => setTimer(READY), []);
  return { phase, seconds: timer.seconds, start, stop, reset };
}
