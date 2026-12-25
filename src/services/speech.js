// Membacakan teks Inggris dengan suara bawaan browser (Web Speech API). Mikrofon ada di microphone.js dan dictation.js.
const START_LIMIT = 4000; // kalau suara tidak mulai dalam 4 detik, anggap tidak tersedia
const RATE = 0.9; // sedikit lebih pelan supaya mudah diikuti

// Suara yang umum di Windows, macOS, Edge, dan Chrome. Kalau tidak ada, dipakai suara bawaan dengan nada berbeda.
const VOICES = {
  female: { names: /Zira|Aria|Jenny|Samantha|Google US English/, pitch: 1.1 },
  male: { names: /David|Guy|Mark|Alex/, pitch: 0.8 },
};

let timer = null;
let current = null; // pemutaran yang sedang berjalan. Kejadian dari pemutaran lama diabaikan.

function findVoice(kind) {
  const voices = window.speechSynthesis.getVoices?.() ?? [];
  return voices.find((voice) => /^en[-_]US/i.test(voice.lang) && VOICES[kind].names.test(voice.name));
}

export function stopSpeaking() {
  current = null;
  clearTimeout(timer);
  window.speechSynthesis?.cancel();
}

// Browser memuat daftar suara setelah diminta sekali. Panggil ini sebelum tombol putar dipakai.
export function prepareVoices() {
  window.speechSynthesis?.getVoices?.();
}

// lines: [{ text, voice }], voice = 'female', 'male', atau kosong.
export function speak(lines, { onLine, onEnd, onUnavailable }) {
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) {
    onUnavailable();
    return;
  }
  stopSpeaking();
  const run = { utterances: [] }; // disimpan supaya browser tidak membuangnya sebelum selesai dibacakan
  current = run;

  const fail = () => {
    if (current !== run) return;
    stopSpeaking();
    onUnavailable();
  };

  lines.forEach((line, index) => {
    const utterance = new window.SpeechSynthesisUtterance(line.text);
    utterance.lang = 'en-US';
    utterance.rate = RATE;
    if (line.voice) {
      const voice = findVoice(line.voice);
      if (voice) utterance.voice = voice;
      else utterance.pitch = VOICES[line.voice].pitch;
    }
    utterance.onstart = () => {
      if (current !== run) return;
      clearTimeout(timer);
      onLine?.(index);
    };
    utterance.onend = () => {
      if (current !== run || index < lines.length - 1) return;
      current = null;
      onEnd?.();
    };
    utterance.onerror = fail;
    run.utterances.push(utterance);
  });

  timer = setTimeout(fail, START_LIMIT);
  run.utterances.forEach((utterance) => synth.speak(utterance));
}
