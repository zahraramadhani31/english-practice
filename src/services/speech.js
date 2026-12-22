// Membacakan teks Inggris dengan suara bawaan browser (Web Speech API). Tidak memakai mikrofon.
const START_LIMIT = 4000; // kalau suara tidak mulai dalam 4 detik, anggap tidak tersedia
let timer = null;

export function stopSpeaking() {
  clearTimeout(timer);
  window.speechSynthesis?.cancel();
}

export function speak(text, onUnavailable) {
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) {
    onUnavailable();
    return;
  }
  stopSpeaking();
  const utterance = new window.SpeechSynthesisUtterance(text);
  utterance.lang = 'en-US';
  utterance.rate = 0.9; // sedikit lebih pelan supaya mudah diikuti
  utterance.onstart = () => clearTimeout(timer);
  utterance.onerror = (event) => {
    // Dua kejadian ini normal: pengguna menekan tombol suara yang lain.
    if (event.error === 'interrupted' || event.error === 'canceled') return;
    clearTimeout(timer);
    onUnavailable();
  };
  timer = setTimeout(() => {
    synth.cancel();
    onUnavailable();
  }, START_LIMIT);
  synth.speak(utterance);
}
