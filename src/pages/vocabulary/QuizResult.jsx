// Hasil kuis. Semua angka dan jawaban berasal dari percobaan yang baru selesai.
import { useState } from 'react';
import { Link } from 'react-router';
import { useI18n } from '../../hooks/useI18n.js';
import { useFocusOnMount } from '../../hooks/useFocusOnMount.js';
import { isLowScore } from '../../utils/quiz.js';
import Icon from '../../components/common/Icon.jsx';
import ChipGroup from '../../components/common/ChipGroup.jsx';
import ProgressBars from '../../components/learning/ProgressBars.jsx';

export default function QuizResult({ quiz, answers, previousScore, onStudyAgain, onRepeat }) {
  const { t, pick, language } = useI18n();
  const titleRef = useFocusOnMount();
  const [filter, setFilter] = useState('wrong');

  const rows = quiz.map(({ item }, index) => ({ item, answer: answers[index], isRight: answers[index] === item }));
  const wrongRows = rows.filter((row) => !row.isRight);
  const total = rows.length;
  const correct = total - wrongRows.length;
  const isLow = isLowScore(correct, total);
  const canFilter = wrongRows.length > 0 && correct > 0;
  const visibleRows = canFilter && filter === 'wrong' ? wrongRows : rows;

  let summary = 'quiz.good';
  if (correct === total) summary = 'quiz.perfect';
  else if (isLow) summary = 'quiz.low';

  return (
    <>
      <div className="quiz-result">
        <h1 ref={titleRef} tabIndex={-1} className="score">{t('quiz.score', { correct, total })}</h1>
        <ProgressBars large states={rows.map((row) => (row.isRight ? 'right' : 'wrong'))} />
        <p className="lead">{t(summary)} {previousScore && t('quiz.lastTime', previousScore)}</p>
      </div>

      <div className="actions">
        {isLow && <button type="button" className="button button--primary" onClick={onStudyAgain}>{t('quiz.study')}</button>}
        <Link to="/learn" className={isLow ? 'button button--secondary' : 'button button--primary'}>{t('lesson.toPath')}</Link>
        <button type="button" className="button button--secondary" onClick={onRepeat}>{t('quiz.repeat')}</button>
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
          {visibleRows.map(({ item, answer, isRight }) => (
            <li key={item.word} className={isRight ? 'answer answer--right' : 'answer answer--wrong'}>
              <Icon name={isRight ? 'check' : 'cross'} size={24} />
              <div>
                <h3>{pick(item.meaning)}</h3>
                <p>{t('quiz.yours')} <strong lang="en" className="answer__given">{answer.word}</strong></p>
                {!isRight && <p>{t('quiz.correct')} <strong lang="en" className="answer__key">{item.word}</strong></p>}
                <p lang="en" className="small">{item.example}</p>
                {item.translation[language] && <p className="small muted">{item.translation[language]}</p>}
              </div>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
