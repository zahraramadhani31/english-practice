// Empat langkah modul Listening: kata, gagasan utama, detail, lalu transkrip.
import { listening } from '../../data/listening/index.js';
import ListeningWordStep from './ListeningWordStep.jsx';
import ListeningQuizStep from './ListeningQuizStep.jsx';
import TranscriptStep from './TranscriptStep.jsx';

export default function ListeningStepPage({ unit, step, lastScore, finishStep, goTo }) {
  const content = listening[unit.id];

  if (step === 1) return <ListeningWordStep words={content.words} onFinish={() => { finishStep(); goTo(2); }} />;
  if (step === 2) return <ListeningQuizStep key={step} kind="gist" content={content} onFinish={() => finishStep()} onContinue={() => goTo(3)} />;
  if (step === 3) {
    // Nilai unit berasal dari sini, karena langkah 4 menunjukkan semua jawabannya.
    return <ListeningQuizStep key={step} kind="details" content={content} lastScore={lastScore} onFinish={finishStep} onContinue={() => goTo(4)} />;
  }
  return <TranscriptStep content={content} lastScore={lastScore} onFinish={() => finishStep()} onListenAgain={() => goTo(3)} />;
}
