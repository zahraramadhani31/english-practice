// Membuka langkah yang diminta alamat (/learn/a2-grammar/3) dan mencatat langkah yang selesai.
// Isi langkahnya ditentukan oleh modul masing-masing.
import { Navigate, useNavigate, useParams } from 'react-router';
import { getUnit, isUnitReady } from '../../data/units.js';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { getLastScore, getNextStep } from '../../utils/progress.js';
import LessonFrame from '../../components/learning/LessonFrame.jsx';
import GrammarStepPage from '../grammar/GrammarStepPage.jsx';
import ListeningStepPage from '../listening/ListeningStepPage.jsx';
import SpeakingStepPage from '../speaking/SpeakingStepPage.jsx';
import VocabularyStepPage from '../vocabulary/VocabularyStepPage.jsx';

const MODULES = {
  vocabulary: VocabularyStepPage,
  grammar: GrammarStepPage,
  listening: ListeningStepPage,
  speaking: SpeakingStepPage,
};

export default function StepPage() {
  const { unitId, step: stepText } = useParams();
  const { data, addRecord } = useAppData();
  const { t } = useI18n();
  const navigate = useNavigate();

  const unit = getUnit(unitId);
  const step = Number(stepText);
  const isStep = [1, 2, 3, 4].includes(step);
  usePageTitle(isStep ? t(`step.${step}`) : '');

  if (!unit || !isUnitReady(unit) || !isStep) return <Navigate to={`/learn/${unitId}`} replace />;
  // Langkah harus berurutan. Langkah yang sudah selesai boleh diulang.
  const nextStep = getNextStep(data.records, unit);
  if (nextStep !== null && step > nextStep) return <Navigate to={`/learn/${unitId}`} replace />;

  const Module = MODULES[unit.skill];
  return (
    <LessonFrame unit={unit} step={step}>
      <Module
        unit={unit}
        step={step}
        lastScore={getLastScore(data.records, unit)}
        finishStep={(score) => addRecord({ skill: unit.skill, level: unit.level, step, ...(score && { score }) })}
        goTo={(target) => navigate(`/learn/${unitId}/${target}`)}
      />
    </LessonFrame>
  );
}
