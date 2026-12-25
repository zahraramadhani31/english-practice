// Kata yang ditandai bintang di kartu kata, dari semua level.
import { useState } from 'react';
import { Link } from 'react-router';
import { getUnit } from '../../data/units.js';
import { vocabulary } from '../../data/vocabulary/index.js';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { useSpeech } from '../../hooks/useSpeech.js';
import Icon from '../../components/common/Icon.jsx';
import Toast from '../../components/common/Toast.jsx';

const ALL_WORDS = Object.entries(vocabulary).flatMap(([unitId, words]) => words.map((item) => ({ ...item, level: getUnit(unitId).level })));

export default function FavoritesPage() {
  const { data, toggleFavorite } = useAppData();
  const { t, pick, language } = useI18n();
  const { say, message } = useSpeech();
  // Kata yang bintangnya baru dilepas tetap terlihat sampai halaman ditutup, supaya salah tekan bisa dibatalkan.
  const [removed, setRemoved] = useState([]);
  usePageTitle(t('favorites.title'));

  const isFavorite = (word) => data.favorites.includes(word);
  const words = ALL_WORDS.filter((item) => isFavorite(item.word) || removed.includes(item.word));

  function toggle(word) {
    if (isFavorite(word)) setRemoved([...removed, word]);
    toggleFavorite(word);
  }

  return (
    <div className="page">
      <header>
        <Link to="/progress" className="back-link"><Icon name="back" /> {t('nav.progress')}</Link>
        <h1 tabIndex={-1} className="page-title">{t('favorites.title')}</h1>
        <p className="muted">{t('favorites.lead')}</p>
      </header>
      {words.length === 0 ? (
        <section className="empty">
          <h2 className="section-title">{t('favorites.none')}</h2>
          <p className="muted empty__text">{t('favorites.none.help')}</p>
          <Link to="/learn" className="button button--primary">{t('progress.new.start')}</Link>
        </section>
      ) : (
        <ul className="card favorites">
          {words.map((item) => (
            <li key={item.word}>
              <div>
                <h2 className="favorites__word"><span lang="en">{item.word}</span> <span className="sentence-row__tag">{t(`pos.${item.pos}`)}, {item.level}</span></h2>
                <p>{pick(item.meaning)}</p>
                <p lang="en" className="small">{item.example}</p>
                {item.translation[language] && <p className="small muted">{item.translation[language]}</p>}
              </div>
              <button type="button" className="icon-button" aria-label={t('audio.listenTo', { text: item.word })} onClick={() => say(item.word)}><Icon name="sound" /></button>
              <button type="button" className="icon-button" aria-label={t('cards.favorite', { word: item.word })} aria-pressed={isFavorite(item.word)} onClick={() => toggle(item.word)}>
                <Icon name="star" filled={isFavorite(item.word)} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Toast message={message} />
    </div>
  );
}
