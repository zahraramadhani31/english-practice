// Langkah 2 (gagasan utama, satu soal) dan langkah 3 (detail, lima soal). Audionya bisa diputar kapan saja.
import { useI18n } from '../../hooks/useI18n.js';
import Quiz from '../../components/learning/Quiz.jsx';
import { buildListeningQuiz } from '../../utils/quiz.js';
import AudioPlayer from './AudioPlayer.jsx';

export default function ListeningQuizStep({ kind, content, lastScore, onFinish, onContinue }) {
  const { t, pick, language } = useI18n();
  const isGist = kind === 'gist';

  const buildQuestions = () =>
    buildListeningQuiz(content[kind]).map((item) => ({
      type: item.type,
      lead: t(`quiz.lead.${item.type}`),
      text: item.text,
      textLang: 'en',
      translation: item.translation[language],
      options: item.options.map((option) => ({ text: option.text, meaning: option.meaning[language] })),
      answers: item.answers,
      why: pick(item.why),
    }));

  return (
    <Quiz
      title={t(`listening.${kind}`)}
      help={t(`listening.${kind}.help`)}
      buildQuestions={buildQuestions}
      lastScore={lastScore}
      onFinish={onFinish}
      onContinue={onContinue}
      continueLabel={isGist ? t('lesson.continue', { step: t('step.3') }) : undefined}
    >
      <AudioPlayer content={content} />
    </Quiz>
  );
}
