// Membuka langkah yang diminta alamat (/learn/a2-vocabulary/3) dan mencatat langkah yang selesai.
import { Navigate, useNavigate, useParams } from 'react-router';
import { getUnit } from '../../data/units.js';
import { vocabulary } from '../../data/vocabulary/index.js';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { getNextStep } from '../../utils/progress.js';
import LessonFrame from '../../components/learning/LessonFrame.jsx';
import WordStep from './WordStep.jsx';
import FlashcardStep from './FlashcardStep.jsx';
import QuizStep from './QuizStep.jsx';

export default function VocabularyStepPage() {
  const { unitId, step: stepText } = useParams();
  const { data, addRecord } = useAppData();
  const { t } = useI18n();
  const navigate = useNavigate();

  const unit = getUnit(unitId);
  const words = vocabulary[unitId];
  const step = Number(stepText);
  usePageTitle([1, 2, 3, 4].includes(step) ? t(`step.${step}`) : '');

  if (!words || ![1, 2, 3, 4].includes(step)) return <Navigate to={`/learn/${unitId}`} replace />;
  // Langkah harus berurutan. Langkah yang sudah selesai boleh diulang.
  const nextStep = getNextStep(data.records, unit);
  if (nextStep !== null && step > nextStep) return <Navigate to={`/learn/${unitId}`} replace />;

  const finishStep = (score) => addRecord({ skill: unit.skill, level: unit.level, step, ...(score && { score }) });
  const goTo = (target) => navigate(`/learn/${unitId}/${target}`);

  return (
    <LessonFrame unit={unit} step={step}>
      {step <= 2 && (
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
      )}
      {step === 3 && <FlashcardStep words={words} onFinish={() => finishStep()} onContinue={() => goTo(4)} />}
      {step === 4 && <QuizStep unit={unit} words={words} onFinish={finishStep} onStudyAgain={() => goTo(1)} />}
    </LessonFrame>
  );
}
