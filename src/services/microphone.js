// Merekam suara lewat mikrofon. Hasilnya hanya ada di memori browser, tidak dikirim atau disimpan.

// Browser hanya mengizinkan mikrofon di https atau localhost.
export const canRecord = () => Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

// 'denied', 'missing', 'busy', atau 'failed'
export function getMicrophoneProblem(error) {
  const problems = { NotAllowedError: 'denied', NotFoundError: 'missing', NotReadableError: 'busy' };
  return problems[error?.name] ?? 'failed';
}

// Meminta izin lalu langsung merekam. onEnd menerima Blob saat rekaman berhenti,
// termasuk kalau berhenti sendiri, misalnya karena mikrofonnya dicabut.
export async function startRecording(onEnd) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const release = () => stream.getTracks().forEach((track) => track.stop()); // mematikan tanda mikrofon di browser
  try {
    const recorder = new window.MediaRecorder(stream);
    const chunks = [];
    let isCancelled = false;
    recorder.ondataavailable = (event) => event.data.size > 0 && chunks.push(event.data);
    recorder.onstop = () => {
      release();
      if (!isCancelled) onEnd(new Blob(chunks, { type: recorder.mimeType }));
    };
    recorder.start();
    const stop = () => recorder.state !== 'inactive' && recorder.stop();
    return {
      stop,
      cancel: () => {
        isCancelled = true;
        stop();
        release();
      },
    };
  } catch (error) {
    release();
    throw error;
  }
}
