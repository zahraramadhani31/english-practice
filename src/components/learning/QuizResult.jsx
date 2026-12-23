// Hasil kuis. Semua angka dan jawaban berasal dari percobaan yang baru selesai.
// onContinue diisi untuk kuis latihan (langkah 3). Tanpa itu, ini hasil akhir unit (langkah 4).
import { useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '../../hooks/useI18n.js';
import { useFocusOnMount } from '../../hooks/useFocusOnMount.js';
import { isAnswerRight } from '../../utils/answers.js';
import { isLowScore } from '../../utils/quiz.js';
import Icon from '../common/Icon.jsx';
import ChipGroup from '../common/ChipGroup.jsx';
import ProgressBars from './ProgressBars.jsx';
import QuestionText from './QuestionText.jsx';

export default function QuizResult({ questions, answers, previousScore, onStudyAgain, onContinue, onRepeat }) {
  const { t } = useI18n();
  const titleRef = useFocusOnMount();
  const [filter, setFilter] = useState('wrong');

  const rows = questions.map((question, index) => ({ question, given: answers[index], isRight: isAnswerRight(question, answers[index]) }));
  const wrongRows = rows.filter((row) => !row.isRight);
  const total = rows.length;
  const correct = total - wrongRows.length;
  const isLow = !onContinue && isLowScore(correct, total);
  const canFilter = wrongRows.length > 0 && correct > 0;
  const visibleRows = canFilter && filter === 'wrong' ? wrongRows : rows;

  let summary = 'quiz.good';
  if (correct === total) summary = 'quiz.perfect';
  else if (onContinue) summary = 'quiz.practice';
  else if (isLow) summary = 'quiz.low';

  return (
    <>
      <div className="quiz-result">
        <h1 ref={titleRef} tabIndex={-1} className="score">{t('quiz.score', { correct, total })}</h1>
        <ProgressBars large states={rows.map((row) => (row.isRight ? 'right' : 'wrong'))} />
        <p className="lead">{t(summary)} {previousScore && t('quiz.lastTime', previousScore)}</p>
      </div>

      <div className="actions">
        {onContinue ? (
          <>
            <button type="button" className="button button--primary" onClick={onContinue}>{t('lesson.continue', { step: t('step.4') })}</button>
            <button type="button" className="button button--secondary" onClick={onRepeat}>{t('cards.again')}</button>
          </>
        ) : (
          <>
            {isLow && <button type="button" className="button button--primary" onClick={onStudyAgain}>{t('quiz.study')}</button>}
            <Link to="/learn" className={isLow ? 'button button--secondary' : 'button button--primary'}>{t('lesson.toPath')}</Link>
            <button type="button" className="button button--secondary" onClick={onRepeat}>{t('quiz.repeat')}</button>
          </>
        )}
      </div>

      <section>
        <div className="section-header">
          <h2 className="section-title">{t('quiz.answers')}</h2>
          {canFilter && (
            <ChipGroup
              label={t('quiz.answers')}
              value={filter}
              onChange={setFilter}
              options={[
                { value: 'wrong', label: t('quiz.toReview', { count: wrongRows.length }) },
                { value: 'all', label: t('quiz.all', { count: total }) },
              ]}
            />
          )}
        </div>
        <ol className="card answer-list">
          {visibleRows.map(({ question, given, isRight }) => (
            <li key={question.text} className={isRight ? 'answer answer--right' : 'answer answer--wrong'}>
              <Icon name={isRight ? 'check' : 'cross'} size={24} />
              <div>
                <h3 lang={question.textLang}><QuestionText text={question.text} /></h3>
                {question.translation && <p className="small muted">{question.translation}</p>}
                <p>{t('quiz.yours')} <strong lang="en" className="answer__given">{given}</strong></p>
                {!isRight && <p>{t('quiz.correct')} <strong lang="en" className="answer__key">{question.answers[0]}</strong></p>}
                {question.why && <p className="small">{question.why}</p>}
                {question.example && <p lang="en" className="small">{question.example}</p>}
                {question.exampleTranslation && <p className="small muted">{question.exampleTranslation}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
