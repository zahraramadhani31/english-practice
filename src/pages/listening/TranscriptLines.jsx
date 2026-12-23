// Teks audio per baris. isPlain = hanya teks Inggris, tanpa terjemahan dan tanpa petunjuk jawaban.
import { useI18n } from '../../hooks/useI18n.js';

export default function TranscriptLines({ content, isPlain = false }) {
  const { t, pick, language } = useI18n();
  return (
    <ol className={isPlain ? 'transcript transcript--plain' : 'card transcript'}>
      {content.lines.map((line) => {
        const answers = isPlain ? null : line.answers;
        return (
          <li key={line.text} className="transcript__line">
            <span className="transcript__who">{pick(content.speakers[line.speaker].name)}</span>
            <div>
              <p lang="en" className={answers ? 'transcript__key' : undefined}>{line.text}</p>
              {!isPlain && line.translation[language] && <p className="small muted">{line.translation[language]}</p>}
              {answers && <p className="small sentence-row__note">{t('listening.answers', { count: answers.length, numbers: answers.join(t('listening.and')) })}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
