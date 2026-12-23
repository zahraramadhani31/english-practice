// Kuis yang dipakai semua modul. Soal muncul satu per satu, lalu hasilnya ditampilkan.
//
// Bentuk satu soal:
//   type         'choice' (pilih), 'trueFalse' (benar atau salah), 'fill' (isi bagian kosong), atau 'fix' (ketik ulang kalimat)
//   lead, text   petunjuk dan isi soal; textLang = bahasa isi soal
//   translation  arti soal, hanya kalau antarmuka berbahasa Indonesia
//   options      [{ text, meaning }] untuk 'choice'
//   answers      jawaban yang diterima; yang pertama ditampilkan sebagai kunci
//   why          penjelasan
//   example, exampleTranslation   kalimat contoh (opsional)
//
// children        tampil di atas soal, misalnya pemutar audio
// continueLabel   kalau diisi, kuis langsung lanjut tanpa halaman hasil (untuk kuis satu soal)
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import { isAnswerRight } from '../../utils/answers.js';
import ProgressBars from './ProgressBars.jsx';
import QuestionText from './QuestionText.jsx';
import QuizResult from './QuizResult.jsx';

export default function Quiz({ title, help, buildQuestions, lastScore = null, onFinish, onStudyAgain, onContinue, continueLabel, children }) {
  const { t } = useI18n();
  const [questions, setQuestions] = useState(buildQuestions);
  const [previousScore, setPreviousScore] = useState(lastScore);
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState(''); // jawaban yang sedang dipilih atau diketik
  const [isChecked, setIsChecked] = useState(false);
  const [answers, setAnswers] = useState([]); // jawaban yang sudah diperiksa, urut sesuai soal
  const questionRef = useRef(null);
  const feedbackRef = useRef(null);

  // Di layar kecil, penjelasan dan soal baru digeser ke area yang terlihat.
  useEffect(() => {
    if (isChecked) feedbackRef.current?.scrollIntoView?.({ block: 'nearest' });
    else if (index > 0) questionRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [isChecked, index]);

  if (index >= questions.length) {
    return (
      <QuizResult
        questions={questions}
        answers={answers}
        previousScore={previousScore}
        onStudyAgain={onStudyAgain}
        onContinue={onContinue}
        onRepeat={() => {
          setPreviousScore(lastScore);
          setQuestions(buildQuestions());
          setAnswers([]);
          setIndex(0);
        }}
      />
    );
  }

  const question = questions[index];
  const isChoice = Boolean(question.options);
  // Kalimat utuh memakai kolom yang bisa beberapa baris, supaya tidak terpotong di HP.
  const TypedField = question.type === 'fix' ? 'textarea' : 'input';
  const isRight = isAnswerRight(question, draft);
  const isLast = index === questions.length - 1;
  const canCheck = draft.trim() !== '';

  function handleSubmit(event) {
    event.preventDefault();
    if (!canCheck) return;
    if (!isChecked) {
      setAnswers([...answers, draft.trim()]);
      setIsChecked(true);
      return;
    }
    if (isLast) {
      const correct = answers.filter((answer, i) => isAnswerRight(questions[i], answer)).length;
      onFinish({ correct, total: questions.length });
      if (continueLabel) {
        onContinue();
        return;
      }
    }
    setDraft('');
    setIsChecked(false);
    setIndex(index + 1);
    questionRef.current?.focus({ preventScroll: true });
  }

  // Enter memeriksa jawaban, bukan membuat baris baru.
  function handleTypedKey(event) {
    if (event.key !== 'Enter' || event.nativeEvent.isComposing) return;
    event.preventDefault();
    event.currentTarget.form.requestSubmit();
  }

  function getOptionState(text) {
    if (isChecked && text === question.answers[0]) return 'right';
    if (isChecked && text === draft) return 'wrong';
    return text === draft ? 'picked' : 'idle';
  }

  const bars = questions.map((item, i) => {
    if (i < answers.length) return isAnswerRight(item, answers[i]) ? 'right' : 'wrong';
    return i === index ? 'current' : 'todo';
  });

  return (
    <>
      <div>
        <h1 tabIndex={-1} className="step-title">{title}</h1>
        <p className="lead">{help}</p>
      </div>
      {children}
      <form className="card quiz" onSubmit={handleSubmit}>
        <div>
          <p className="small muted bars-label">{t('quiz.count', { number: index + 1, total: questions.length })}</p>
          <ProgressBars states={bars} />
        </div>
        <fieldset className="options" aria-labelledby="quiz-question">
          <div id="quiz-question" ref={questionRef} tabIndex={-1} className="quiz__question">
            <p className="small muted">{question.lead}</p>
            <p className="question" lang={question.textLang}><QuestionText text={question.text} /></p>
            {question.translation && <p className="small muted">{question.translation}</p>}
          </div>
          {isChoice ? (
            question.options.map((option) => {
              const state = getOptionState(option.text);
              return (
                <label key={option.text} className={`option option--${state}`}>
                  <input type="radio" name="answer" checked={option.text === draft} disabled={isChecked} onChange={() => setDraft(option.text)} />
                  <span className="option__text">
                    <span lang="en">{option.text}</span>
                    {/* Arti baru muncul setelah diperiksa, supaya jawabannya tidak bocor. */}
                    {isChecked && option.meaning && <span className="translation">{option.meaning}</span>}
                  </span>
                  {state === 'right' && <span className="option__tag">{t('answer.correctTag')}</span>}
                  {state === 'wrong' && <span className="option__tag">{t('answer.yoursTag')}</span>}
                </label>
              );
            })
          ) : (
            <label className="typed">
              <span>{t('quiz.type')}</span>
              {/* Koreksi otomatis dimatikan supaya jawabannya benar-benar milik pengguna. */}
              <TypedField
                key={index}
                lang="en"
                className={isChecked ? `field field--large field--${isRight ? 'right' : 'wrong'}` : 'field field--large'}
                value={draft}
                readOnly={isChecked}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="off"
                spellCheck={false}
                enterKeyHint="done"
                maxLength={200}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={handleTypedKey}
              />
            </label>
          )}
        </fieldset>
        <div role="status">
          {isChecked && (
            <div ref={feedbackRef} className={isRight ? 'feedback feedback--right' : 'feedback feedback--wrong'}>
              <strong>{t(isRight ? 'answer.right' : 'answer.wrong')}</strong>
              {!isRight && !isChoice && <p>{t('quiz.correct')} <b lang="en">{question.answers[0]}</b></p>}
              {question.why && <p>{question.why}</p>}
              {question.example && <p lang="en">{question.example}</p>}
              {question.exampleTranslation && <p className="small muted">{question.exampleTranslation}</p>}
            </div>
          )}
        </div>
        <div className="lesson-actions">
          <button type="submit" className="button button--primary" disabled={!canCheck}>
            {isChecked && isLast && continueLabel ? continueLabel : t(!isChecked ? 'answer.check' : isLast ? 'quiz.see' : 'quiz.next')}
          </button>
        </div>
      </form>
    </>
  );
}
