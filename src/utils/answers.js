// Memeriksa jawaban yang diketik. Aturannya longgar untuk hal yang bukan kesalahan grammar:
// huruf besar, spasi, koma, titik di akhir, dan bentuk singkat seperti didn't = did not.
const SHORT_FORMS = [
  [/\bwon't\b/g, 'will not'],
  [/\b(?:can't|can not)\b/g, 'cannot'],
  [/n't\b/g, ' not'],
  [/'m\b/g, ' am'],
  [/'re\b/g, ' are'],
  [/'ve\b/g, ' have'],
  [/'ll\b/g, ' will'],
];

// Bentuk singkat yang artinya bisa dua: he'd = he had atau he would, she's = she is atau she has.
const DOUBLE_FORMS = [
  [/'d\b/, [' had', ' would']],
  [/(?<=\b(?:he|she|it|that|there|what|who))'s\b/, [' is', ' has']],
];

function normalize(text) {
  let result = text.toLowerCase().replace(/[’‘`´]/g, "'").replace(/[“”",]/g, ' ');
  for (const [pattern, full] of SHORT_FORMS) result = result.replace(pattern, full);
  return result.replace(/[\s.!?]+$/, '').replace(/\s+/g, ' ').trim();
}

// Semua kemungkinan bentuk panjang dari satu jawaban.
function expand(text) {
  for (const [pattern, choices] of DOUBLE_FORMS) {
    if (pattern.test(text)) return choices.flatMap((full) => expand(text.replace(pattern, full)));
  }
  return [text];
}

export function isTypedAnswerRight(typed, answers) {
  const possible = expand(normalize(typed));
  return answers.some((answer) => possible.includes(normalize(answer)));
}

// Mengisi bagian kosong, misalnya "I ____ (play) soccer." + "played" menjadi "I played soccer."
export const fillBlank = (text, answer) => text.replace(/____(?: \([^)]*\))?/, answer);

export function isAnswerRight(question, given) {
  if (question.type === 'choice') return given === question.answers[0];
  if (isTypedAnswerRight(given, question.answers)) return true;
  // Untuk soal isian, mengetik seluruh kalimat yang benar juga diterima.
  return question.type === 'fill' && isTypedAnswerRight(given, question.answers.map((answer) => fillBlank(question.text, answer)));
}
