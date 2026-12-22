// Langkah 4: kuis. Hasil baru dicatat setelah soal terakhir selesai.
import { useEffect, useRef, useState } from 'react';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { getLastScore } from '../../utils/progress.js';
import { buildVocabularyQuiz } from '../../utils/quiz.js';
import ProgressBars from '../../components/learning/ProgressBars.jsx';
import QuizResult from './QuizResult.jsx';

export default function QuizStep({ unit, words, onFinish, onStudyAgain }) {
  const { data } = useAppData();
  const { t, pick, language } = useI18n();
  const [quiz, setQuiz] = useState(() => buildVocabularyQuiz(words));
  const [previousScore, setPreviousScore] = useState(() => getLastScore(data.records, unit));
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState(null);
  const [isChecked, setIsChecked] = useState(false);
  const [answers, setAnswers] = useState([]); // kata yang dipilih, urut sesuai soal
  const questionRef = useRef(null);
  const feedbackRef = useRef(null);

  // Di layar kecil, penjelasan dan soal baru digeser ke area yang terlihat.
  useEffect(() => {
    if (isChecked) feedbackRef.current?.scrollIntoView?.({ block: 'nearest' });
    else if (index > 0) questionRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [isChecked, index]);

  if (index >= quiz.length) {
    return (
      <QuizResult
        quiz={quiz}
        answers={answers}
        previousScore={previousScore}
        onStudyAgain={onStudyAgain}
        onRepeat={() => {
          setPreviousScore(getLastScore(data.records, unit));
          setQuiz(buildVocabularyQuiz(words));
          setAnswers([]);
          setIndex(0);
        }}
      />
    );
  }

  const { item, options } = quiz[index];
  const isRight = picked === item;
  const isLast = index === quiz.length - 1;

  function handleSubmit(event) {
    event.preventDefault();
    if (!picked) return;
    if (!isChecked) {
      setAnswers([...answers, picked]);
      setIsChecked(true);
      return;
    }
    if (isLast) onFinish({ correct: answers.filter((answer, i) => answer === quiz[i].item).length, total: quiz.length });
    setPicked(null);
    setIsChecked(false);
    setIndex(index + 1);
    questionRef.current?.focus({ preventScroll: true });
  }

  function getOptionState(option) {
    if (isChecked && option === item) return 'right';
    if (isChecked && option === picked) return 'wrong';
    return option === picked ? 'picked' : 'idle';
  }

  const bars = quiz.map((question, i) => {
    if (i < answers.length) return answers[i] === question.item ? 'right' : 'wrong';
    return i === index ? 'current' : 'todo';
  });

  return (
    <>
      <div>
        <h1 tabIndex={-1} className="step-title">{t('vocab.quiz')}</h1>
        <p className="lead">{t('vocab.quiz.help')}</p>
      </div>
      <form className="card quiz" onSubmit={handleSubmit}>
        <div>
          <p className="small muted bars-label">{t('quiz.count', { number: index + 1, total: quiz.length })}</p>
          <ProgressBars states={bars} />
        </div>
        <fieldset className="options" aria-labelledby="quiz-question">
          <div id="quiz-question" ref={questionRef} tabIndex={-1} className="quiz__question">
            <p className="small muted">{t('quiz.which')}</p>
            <p className="question">{pick(item.meaning)}</p>
          </div>
          {options.map((option) => {
            const state = getOptionState(option);
            return (
              <label key={option.word} className={`option option--${state}`}>
                <input type="radio" name="answer" checked={option === picked} disabled={isChecked} onChange={() => setPicked(option)} />
                <span className="option__text">
                  <span lang="en">{option.word}</span>
                  {/* Arti baru muncul setelah diperiksa, supaya jawabannya tidak bocor. */}
                  {isChecked && <span className="translation">{pick(option.meaning)}</span>}
                </span>
                {state === 'right' && <span className="option__tag">{t('answer.correctTag')}</span>}
                {state === 'wrong' && <span className="option__tag">{t('answer.yoursTag')}</span>}
              </label>
            );
          })}
        </fieldset>
        <div role="status">
          {isChecked && (
            <div ref={feedbackRef} className={isRight ? 'feedback feedback--right' : 'feedback feedback--wrong'}>
              <strong>{t(isRight ? 'answer.right' : 'answer.wrong')}</strong>
              <p lang="en">{item.example}</p>
              {item.translation[language] && <p className="small muted">{item.translation[language]}</p>}
            </div>
          )}
        </div>
        <div className="lesson-actions">
          <button type="submit" className="button button--primary" disabled={!picked}>
            {t(!isChecked ? 'answer.check' : isLast ? 'quiz.see' : 'quiz.next')}
          </button>
        </div>
      </form>
    </>
  );
}
