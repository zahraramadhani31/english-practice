// Satu soal contoh di halaman Welcome. Jawabannya tidak disimpan sebagai progres.
import { useState } from 'react';
import { useI18n } from '../../hooks/useI18n.js';

const QUESTION = {
  text: 'She ____ to campus by bus every day.',
  translation: { id: 'Dia pergi ke kampus naik bus setiap hari.' },
  options: ['go', 'goes', 'going'],
  answer: 'goes',
};

export default function TryQuestion() {
  const { language, t } = useI18n();
  const [picked, setPicked] = useState(null);
  const [checked, setChecked] = useState(false);
  const isRight = picked === QUESTION.answer;
  const translation = QUESTION.translation[language];

  function handleSubmit(event) {
    event.preventDefault();
    if (picked) setChecked(true);
  }

  function getOptionState(option) {
    if (checked && option === QUESTION.answer) return 'right';
    if (checked && option === picked) return 'wrong';
    return option === picked ? 'picked' : 'idle';
  }

  return (
    <form className="card try" onSubmit={handleSubmit}>
      <fieldset className="options">
        <legend>
          <span className="muted">{t('try.lead')}</span>
          <span lang="en" className="question">{QUESTION.text}</span>
          {translation && <span className="translation">{translation}</span>}
        </legend>
        {QUESTION.options.map((option) => {
          const state = getOptionState(option);
          return (
            <label key={option} className={`option option--${state}`}>
              <input
                type="radio"
                name="try"
                checked={option === picked}
                onChange={() => {
                  setPicked(option);
                  setChecked(false);
                }}
              />
              <span lang="en" className="option__text">{option}</span>
              {state === 'right' && <span className="option__tag">{t('answer.correctTag')}</span>}
              {state === 'wrong' && <span className="option__tag">{t('answer.yoursTag')}</span>}
            </label>
          );
        })}
      </fieldset>
      <div role="status">
        {checked && (
          <p className={isRight ? 'feedback feedback--right' : 'feedback feedback--wrong'}>
            <strong>{t(isRight ? 'answer.right' : 'answer.wrong')}</strong> {t('try.why')}
          </p>
        )}
      </div>
      <button type="submit" className="button button--secondary" disabled={!picked}>{t('answer.check')}</button>
    </form>
  );
}
