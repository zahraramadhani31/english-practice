// Langkah 3 (pilih atau isi) dan langkah 4 (perbaiki kalimat).
import { useI18n } from '../../hooks/useI18n.js';
import { buildGrammarQuiz } from '../../utils/quiz.js';
import Quiz from '../../components/learning/Quiz.jsx';

export default function GrammarQuizStep({ content, lastScore, onFinish, onStudyAgain, onContinue }) {
  const { t, pick, language } = useI18n();

  const buildQuestions = () =>
    buildGrammarQuiz(content.items).map((item) => ({
      type: item.type,
      lead: t(`quiz.lead.${item.type}`),
      text: item.text,
      textLang: 'en',
      translation: item.translation[language],
      options: item.options?.map((text) => ({ text })),
      answers: item.answers,
      why: pick(item.why),
    }));

  return (
    <Quiz
      title={pick(content.title)}
      help={pick(content.help)}
      buildQuestions={buildQuestions}
      lastScore={lastScore}
      onFinish={onFinish}
      onStudyAgain={onStudyAgain}
      onContinue={onContinue}
    />
  );
}
