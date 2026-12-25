// Mengubah ucapan bahasa Inggris menjadi teks (Speech Recognition bawaan browser).
// Di Chrome dan Edge, suaranya dikirim ke layanan milik browser itu. Aplikasi hanya menerima teksnya.
const getRecognition = () => window.SpeechRecognition ?? window.webkitSpeechRecognition;

export const canDictate = () => Boolean(getRecognition());

const PROBLEMS = { 'not-allowed': 'denied', 'audio-capture': 'missing', 'no-speech': 'silent' };

// Satu kali jalan untuk satu ucapan, berhenti sendiri saat pengguna diam. Cara ini paling stabil di HP.
// Tepat satu dari onText atau onProblem dipanggil, kecuali kalau dibatalkan.
// onReady dipanggil saat mikrofon mulai mendengar, onSpeech saat ada suara orang bicara.
export function startDictation({ onReady, onSpeech, onText, onProblem }) {
  const recognition = new (getRecognition())();
  recognition.lang = 'en-US';
  let isDone = false;
  const finish = (callback, value) => {
    if (isDone) return;
    isDone = true;
    callback(value);
  };
  recognition.onstart = () => !isDone && onReady();
  recognition.onspeechstart = () => !isDone && onSpeech();
  recognition.onresult = (event) => {
    const text = event.results[0][0].transcript.trim();
    if (text) finish(onText, text);
  };
  recognition.onerror = (event) => finish(onProblem, PROBLEMS[event.error] ?? 'unavailable');
  recognition.onend = () => finish(onProblem, 'silent');
  recognition.start();
  return {
    stop: () => recognition.stop(), // yang sudah terdengar tetap diubah menjadi teks
    cancel: () => {
      isDone = true;
      recognition.abort();
    },
  };
}
