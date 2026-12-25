// Bunyi pendek penanda mikrofon mulai dan selesai, serta pengukur keras suara. Dibuat langsung oleh browser, tanpa file audio.
const NOTES = { start: [660, 880], stop: [880, 550] }; // naik = mulai, turun = selesai
const NOTE_LENGTH = 0.11; // detik
const VOLUME = 0.16;

let context = null;

// Browser hanya mengizinkan bunyi setelah pengguna menekan sesuatu, jadi panggil ini di dalam klik.
export function prepareCue() {
  if (!window.AudioContext) return;
  context ??= new window.AudioContext();
  if (context.state !== 'running') context.resume().catch(() => {});
}

export function playCue(name) {
  if (context?.state !== 'running') return; // tanda di layar tetap muncul
  NOTES[name].forEach((frequency, index) => {
    const from = context.currentTime + index * NOTE_LENGTH;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.frequency.value = frequency;
    // Volume naik dan turun halus supaya tidak ada bunyi "klik".
    gain.gain.setValueAtTime(0, from);
    gain.gain.linearRampToValueAtTime(VOLUME, from + 0.015);
    gain.gain.linearRampToValueAtTime(0, from + NOTE_LENGTH);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start(from);
    oscillator.stop(from + NOTE_LENGTH);
  });
}

// Keras suara yang benar-benar masuk ke mikrofon, dari 0 sampai 1. null kalau tidak bisa diukur.
export function measureLevel(stream) {
  if (context?.state !== 'running') return null;
  const source = context.createMediaStreamSource(stream);
  const analyser = context.createAnalyser();
  analyser.fftSize = 1024;
  source.connect(analyser); // tidak disambungkan ke speaker, jadi suaranya tidak menggema
  const samples = new Float32Array(analyser.fftSize);
  return {
    read() {
      analyser.getFloatTimeDomainData(samples);
      const loudness = Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
      return Math.min(1, loudness * 6); // suara bicara biasa ada di sekitar 0,05 sampai 0,15
    },
    close: () => source.disconnect(),
  };
}
