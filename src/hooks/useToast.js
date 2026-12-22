// Pesan singkat yang hilang sendiri. Pasangkan dengan <Toast message={message} />.
import { useCallback, useEffect, useRef, useState } from 'react';

const MESSAGE_TIME = 2600; // milidetik

export function useToast() {
  const [message, setMessage] = useState('');
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const showMessage = useCallback((text) => {
    clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(''), MESSAGE_TIME);
  }, []);
  return { message, showMessage };
}
