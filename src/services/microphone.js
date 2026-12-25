// Merekam suara lewat mikrofon. Hasilnya hanya ada di memori browser, tidak dikirim atau disimpan.

// Browser hanya mengizinkan mikrofon di https atau localhost.
export const canRecord = () => Boolean(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

// 'denied', 'missing', 'busy', atau 'failed'
export function getMicrophoneProblem(error) {
  const problems = { NotAllowedError: 'denied', NotFoundError: 'missing', NotReadableError: 'busy' };
  return problems[error?.name] ?? 'failed';
}

export const openMicrophone = () => navigator.mediaDevices.getUserMedia({ audio: true });

// Mematikan tanda mikrofon di browser.
export const closeMicrophone = (stream) => stream?.getTracks().forEach((track) => track.stop());

// onEnd menerima Blob saat rekaman berhenti, termasuk kalau berhenti sendiri, misalnya karena mikrofonnya dicabut.
export function startRecording(stream, onEnd) {
  const recorder = new window.MediaRecorder(stream);
  const chunks = [];
  let isCancelled = false;
  recorder.ondataavailable = (event) => event.data.size > 0 && chunks.push(event.data);
  recorder.onstop = () => !isCancelled && onEnd(new Blob(chunks, { type: recorder.mimeType }));
  recorder.start();
  const stop = () => recorder.state !== 'inactive' && recorder.stop();
  return {
    stop,
    cancel: () => {
      isCancelled = true;
      stop();
    },
  };
}
