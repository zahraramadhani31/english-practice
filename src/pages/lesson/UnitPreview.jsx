// Cuplikan materi di halaman unit: tiga kata atau tiga kalimat pertama.
import { grammar } from '../../data/grammar/index.js';
import { listening } from '../../data/listening/index.js';
import { vocabulary } from '../../data/vocabulary/index.js';
import { useI18n } from '../../hooks/useI18n.js';

const PREVIEW_COUNT = 3;

export default function UnitPreview({ unit }) {
  const { t, pick, language } = useI18n();

  if (unit.skill === 'grammar') {
    return (
      <>
        <h2 className="section-title">{t('grammar.preview')}</h2>
        <ul className="card preview">
          {grammar[unit.id].learn.items.slice(0, PREVIEW_COUNT).map((item) => (
            <li key={item.text}>
              <p><strong lang="en">{item.text}</strong></p>
              {item.translation[language] && <p className="small muted">{item.translation[language]}</p>}
              <p className="small sentence-row__note">{pick(item.note)}</p>
            </li>
          ))}
        </ul>
      </>
    );
  }

  // Untuk Listening hanya kata-katanya, supaya isi audionya tidak bocor.
  if (unit.skill === 'listening') {
    return (
      <>
        <h2 className="section-title">{t('listening.words')}</h2>
        <ul className="card preview">
          {listening[unit.id].words.slice(0, PREVIEW_COUNT).map((item) => (
            <li key={item.text}>
              <p><strong lang="en">{item.text}</strong></p>
              <p className="small muted">{pick(item.meaning)}</p>
            </li>
          ))}
        </ul>
      </>
    );
  }

  return (
    <>
      <h2 className="section-title">{t('lesson.words')}</h2>
      <ul className="card preview">
        {vocabulary[unit.id].slice(0, PREVIEW_COUNT).map((item) => (
          <li key={item.word}>
            <p><strong lang="en">{item.word}</strong> <span className="small muted">{t(`pos.${item.pos}`)}</span></p>
            <p lang="en" className="small">{item.example}</p>
            {item.translation[language] && <p className="small muted">{item.translation[language]}</p>}
          </li>
        ))}
      </ul>
    </>
  );
}
