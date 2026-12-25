// Empat langkah modul Speaking: kalimat bantuan, contoh jawaban, menjawab, lalu memeriksa sendiri.
import { useEffect, useState } from 'react';
import { speaking } from '../../data/speaking/index.js';
import PatternStep from '../grammar/PatternStep.jsx';
import SampleStep from './SampleStep.jsx';
import SpeakStep from './SpeakStep.jsx';
import SelfCheckStep from './SelfCheckStep.jsx';

export default function SpeakingStepPage({ unit, step, finishStep, goTo }) {
  const content = speaking[unit.id];
  // Jawaban dibawa dari langkah 3 ke langkah 4. Hanya ada di memori, tidak disimpan ke browser.
  const [answer, setAnswer] = useState({ isWritten: false, text: '', recording: null });

  // Rekaman lama dihapus dari memori saat diganti atau saat pengguna keluar dari unit ini.
  const recordingUrl = answer.recording?.url;
  useEffect(() => () => { if (recordingUrl) URL.revokeObjectURL(recordingUrl); }, [recordingUrl]);

  const finishAndGoTo = (target) => () => {
    finishStep();
    goTo(target);
  };

  if (step === 1) return <PatternStep content={content.learn} nextStep={2} onFinish={finishAndGoTo(2)} />;
  if (step === 2) return <SampleStep content={content} onFinish={finishAndGoTo(3)} />;
  if (step === 3) return <SpeakStep content={content} answer={answer} onAnswerChange={setAnswer} onFinish={finishAndGoTo(4)} />;
  return <SelfCheckStep content={content} answer={answer} onFinish={() => finishStep()} onAnswerAgain={() => goTo(3)} />;
}
