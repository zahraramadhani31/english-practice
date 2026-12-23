// Langkah 4: kuis kosakata. Tampilan dan penilaiannya ada di components/learning/Quiz.jsx.
import { useI18n } from '../../hooks/useI18n.js';
import { buildVocabularyQuiz } from '../../utils/quiz.js';
import Quiz from '../../components/learning/Quiz.jsx';

export default function QuizStep({ words, lastScore, onFinish, onStudyAgain }) {
  const { t, pick, language } = useI18n();

  const buildQuestions = () =>
    buildVocabularyQuiz(words).map(({ item, options }) => ({
      type: 'choice',
      lead: t('quiz.which'),
      text: pick(item.meaning),
      textLang: language,
      options: options.map((option) => ({ text: option.word, meaning: pick(option.meaning) })),
      answers: [item.word],
      example: item.example,
      exampleTranslation: item.translation[language],
    }));

  return (
    <Quiz
      title={t('vocab.quiz')}
      help={t('vocab.quiz.help')}
      buildQuestions={buildQuestions}
      lastScore={lastScore}
      onFinish={onFinish}
      onStudyAgain={onStudyAgain}
    />
  );
}
