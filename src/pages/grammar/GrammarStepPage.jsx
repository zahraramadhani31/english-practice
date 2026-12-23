// Empat langkah modul Grammar: pola, contoh, latihan, lalu memperbaiki kalimat.
import { grammar } from '../../data/grammar/index.js';
import PatternStep from './PatternStep.jsx';
import GrammarQuizStep from './GrammarQuizStep.jsx';

export default function GrammarStepPage({ unit, step, lastScore, finishStep, goTo }) {
  const content = grammar[unit.id];

  if (step <= 2) {
    return (
      <PatternStep
        key={step}
        content={step === 1 ? content.learn : content.example}
        nextStep={step + 1}
        onFinish={() => {
          finishStep();
          goTo(step + 1);
        }}
      />
    );
  }
  if (step === 3) {
    // Latihan tidak menyimpan nilai. Nilai unit hanya berasal dari langkah 4.
    return <GrammarQuizStep key={step} content={content.practice} onFinish={() => finishStep()} onContinue={() => goTo(4)} />;
  }
  return <GrammarQuizStep key={step} content={content.check} lastScore={lastScore} onFinish={finishStep} onStudyAgain={() => goTo(1)} />;
}
