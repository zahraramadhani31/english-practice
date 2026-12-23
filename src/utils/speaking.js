// Menghitung kalimat yang berisi minimal dua kata. Titik di dalam angka (7.30) bukan akhir kalimat.
export function countSentences(text) {
  return text.split(/[.!?]+(?=\s|$)|\n+/).filter((part) => part.trim().split(/\s+/).length >= 2).length;
}

// 75 menjadi "1:15"
export const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
