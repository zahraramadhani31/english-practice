// Memindahkan fokus ke elemen yang baru muncul, supaya pengguna keyboard tidak kehilangan posisi.
import { useEffect, useRef } from 'react';

export function useFocusOnMount() {
  const ref = useRef(null);
  useEffect(() => {
    window.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}
