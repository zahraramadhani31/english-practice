// Langkah 3: kartu kata. Pengguna mengingat artinya dulu, lalu menilai diri sendiri.
import { useEffect, useRef, useState } from 'react';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { useFocusOnMount } from '../../hooks/useFocusOnMount.js';
import { useSpeech } from '../../hooks/useSpeech.js';
import Icon from '../../components/common/Icon.jsx';
import Toast from '../../components/common/Toast.jsx';
import ProgressBars from '../../components/learning/ProgressBars.jsx';

export default function FlashcardStep({ words, onFinish, onContinue }) {
  const { data, toggleFavorite } = useAppData();
  const { t, pick, language } = useI18n();
  const { say, message } = useSpeech();
  const [deck, setDeck] = useState(words); // kartu di putaran ini
  const [index, setIndex] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [unknown, setUnknown] = useState([]);
  const wordRef = useRef(null);
  const meaningRef = useRef(null);
  const hasMoved = useRef(false);

  // Fokus mengikuti kartu: ke artinya saat dibuka, ke kata baru saat berganti.
  useEffect(() => {
    if (!hasMoved.current) return;
    (isOpen ? meaningRef : wordRef).current?.focus({ preventScroll: true });
  }, [index, isOpen]);

  function rate(isKnown) {
    hasMoved.current = true;
    if (!isKnown) setUnknown([...unknown, deck[index]]);
    setIsOpen(false);
    setIndex(index + 1);
    // Langkah dihitung selesai setelah semua kata dilihat, bukan saat mengulang sebagian.
    if (index + 1 === deck.length && deck === words) onFinish();
  }

  function restart(nextDeck) {
    hasMoved.current = true;
    setDeck(nextDeck);
    setUnknown([]);
    setIsOpen(false);
    setIndex(0);
  }

  if (index >= deck.length) {
    return <FlashcardResult total={deck.length} unknown={unknown} onContinue={onContinue} onReview={() => restart(unknown.length ? unknown : words)} />;
  }

  const card = deck[index];
  const isFavorite = data.favorites.includes(card.word);

  return (
    <>
      <div>
        <h1 tabIndex={-1} className="step-title">{t('vocab.cards')}</h1>
        <p className="lead">{t('vocab.cards.help')}</p>
      </div>
      <div>
        <p className="small muted bars-label">{t('cards.count', { number: index + 1, total: deck.length })}</p>
        <ProgressBars states={deck.map((_, i) => (i <= index ? 'current' : 'todo'))} />
      </div>
      <section className="card flashcard">
        <button
          type="button"
          className="icon-button flashcard__star"
          aria-pressed={isFavorite}
          aria-label={t('cards.favorite', { word: card.word })}
          onClick={() => toggleFavorite(card.word)}
        >
          <Icon name="star" size={24} filled={isFavorite} />
        </button>
        <h2 ref={wordRef} tabIndex={-1} lang="en" className="flashcard__word">{card.word}</h2>
        <p className="muted">{t(`pos.${card.pos}`)}</p>
        <button type="button" className="button button--quiet" onClick={() => say(card.word)}><Icon name="sound" /> {t('audio.listen')}</button>
        {isOpen && (
          <div ref={meaningRef} tabIndex={-1} className="flashcard__meaning">
            <p className="section-title">{pick(card.meaning)}</p>
            <p lang="en">{card.example}</p>
            {card.translation[language] && <p className="small muted">{card.translation[language]}</p>}
          </div>
        )}
      </section>
      <div className={isOpen ? 'lesson-actions lesson-actions--two' : 'lesson-actions lesson-actions--wide'}>
        {isOpen ? (
          <>
            <button type="button" className="button button--secondary" onClick={() => rate(false)}>{t('cards.still')}</button>
            <button type="button" className="button button--primary" onClick={() => rate(true)}>{t('cards.know')}</button>
          </>
        ) : (
          <button type="button" className="button button--primary" onClick={() => { hasMoved.current = true; setIsOpen(true); }}>{t('cards.show')}</button>
        )}
      </div>
      <Toast message={message} />
    </>
  );
}

function FlashcardResult({ total, unknown, onContinue, onReview }) {
  const { t, pick } = useI18n();
  const titleRef = useFocusOnMount();
  const hasUnknown = unknown.length > 0;
  return (
    <>
      <div className="card result-card">
        <h1 ref={titleRef} tabIndex={-1} className="step-title">{t('cards.result', { known: total - unknown.length, total })}</h1>
        <p className="lead">{t(hasUnknown ? 'cards.result.some' : 'cards.result.all')}</p>
      </div>
      {hasUnknown && (
        <section>
          <h2 className="section-title">{t('cards.review')}</h2>
          <ul className="card preview">
            {unknown.map((item) => (
              <li key={item.word}><strong lang="en">{item.word}</strong><p className="small muted">{pick(item.meaning)}</p></li>
            ))}
          </ul>
        </section>
      )}
      <div className="actions">
        <button type="button" className="button button--primary" onClick={onContinue}>{t('lesson.continue', { step: t('step.4') })}</button>
        <button type="button" className="button button--secondary" onClick={onReview}>{t(hasUnknown ? 'cards.reviewAgain' : 'cards.again')}</button>
      </div>
    </>
  );
}
