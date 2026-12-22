// Pengguna memilih kalimat, bukan kode level, karena pemula sering belum tahu arti "A2".
// Artinya sengaja tidak ditampilkan: kalimat ini dipakai untuk mengukur pemahaman.
import levels from '../../data/levels.json';
import { useI18n } from '../../hooks/useI18n.js';

export default function LevelStep({ value, showError, onChange }) {
  const { t, pick } = useI18n();
  return (
    <>
      <div>
        <h1 id="level-title" tabIndex={-1} className="page-title">{t('onboarding.level')}</h1>
        <p className="lead">{t('onboarding.level.help')}</p>
      </div>
      {showError && <p id="level-error" role="alert" className="error">{t('onboarding.level.error')}</p>}
      <fieldset
        aria-labelledby="level-title"
        aria-describedby={showError ? 'level-error' : undefined}
        className={showError ? 'choices choices--error' : 'choices'}
      >
        {levels.map((level) => (
          <label key={level.code} className={level.code === value ? 'choice choice--picked' : 'choice'}>
            <input type="radio" name="level" checked={level.code === value} onChange={() => onChange(level.code)} />
            <span className="level-code">{level.code}</span>
            <span>
              <span lang="en" className="choice__sample">{level.sample}</span>
              <span className="small muted">{pick(level.name)}</span>
            </span>
          </label>
        ))}
      </fieldset>
    </>
  );
}
