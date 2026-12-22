// Mengubah judul tab browser sesuai halaman yang dibuka.
import { useEffect } from 'react';

export function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | English Practice` : 'English Practice';
  }, [title]);
}
