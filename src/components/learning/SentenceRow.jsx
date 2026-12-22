// Satu baris belajar: teks Inggris, arti di bawahnya, dan tombol suara.
import { useI18n } from '../../hooks/useI18n.js';
import Icon from '../common/Icon.jsx';

export default function SentenceRow({ text, tag, meaning, onListen }) {
  const { t } = useI18n();
  return (
    <li className="sentence-row">
      <div>
        <p className="sentence-row__text"><span lang="en">{text}</span> {tag && <span className="sentence-row__tag">{tag}</span>}</p>
        <p className="small muted">{meaning}</p>
      </div>
      <button type="button" className="icon-button" aria-label={t('audio.listenTo', { text })} onClick={() => onListen(text)}>
        <Icon name="sound" />
      </button>
    </li>
  );
}
