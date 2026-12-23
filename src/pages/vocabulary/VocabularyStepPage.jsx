// Empat langkah modul Vocabulary. Pemeriksaan alamat dan pencatatan ada di pages/lesson/StepPage.jsx.
import { vocabulary } from '../../data/vocabulary/index.js';
import WordStep from './WordStep.jsx';
import FlashcardStep from './FlashcardStep.jsx';
import QuizStep from './QuizStep.jsx';

export default function VocabularyStepPage({ unit, step, lastScore, finishStep, goTo }) {
  const words = vocabulary[unit.id];

  if (step === 3) return <FlashcardStep words={words} onFinish={() => finishStep()} onContinue={() => goTo(4)} />;
  if (step === 4) return <QuizStep words={words} lastScore={lastScore} onFinish={finishStep} onStudyAgain={() => goTo(1)} />;
  return (
    <WordStep
      key={step}
      kind={step === 1 ? 'learn' : 'example'}
      unit={unit}
      words={words}
      onFinish={() => {
        finishStep();
        goTo(step + 1);
      }}
    />
  );
}
