// Membuat dan menilai kuis kosakata.
const OPTION_COUNT = 4;
export const LOW_SCORE = 0.6; // di bawah 60%, pengguna disarankan belajar lagi

// Mengacak urutan (Fisher-Yates). random bisa diganti supaya hasilnya pasti saat tes.
export function shuffle(list, random = Math.random) {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

// Satu soal untuk tiap kata: satu jawaban benar dan tiga kata lain dari unit yang sama.
export function buildVocabularyQuiz(words, random = Math.random) {
  return shuffle(words, random).map((item) => {
    const others = shuffle(words.filter((other) => other !== item), random).slice(0, OPTION_COUNT - 1);
    return { item, options: shuffle([item, ...others], random) };
  });
}

export const isLowScore = (correct, total) => correct / total < LOW_SCORE;

// Urutan soal grammar tetap, karena disusun dari yang mudah. Hanya urutan pilihannya yang diacak.
export function buildGrammarQuiz(items, random = Math.random) {
  return items.map((item) => (item.options ? { ...item, options: shuffle(item.options, random) } : item));
}

// Urutan soal listening mengikuti urutan audio. True dan False tidak diacak supaya posisinya selalu sama.
export function buildListeningQuiz(items, random = Math.random) {
  return items.map((item) => (item.type === 'trueFalse' ? item : { ...item, options: shuffle(item.options, random) }));
}
