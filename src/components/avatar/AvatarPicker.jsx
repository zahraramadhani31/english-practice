// Memilih foto profil di Settings.
import { useRef, useState } from 'react';
import { useAccount } from '../../context/AccountContext.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { makeAvatar } from '../../utils/image.js';
import Avatar from './Avatar.jsx';
import { ANIMALS } from './animals.jsx';

export default function AvatarPicker({ labelledBy, onChange }) {
  const { avatar } = useAppData().data.settings;
  const { user } = useAccount();
  const { t } = useI18n();
  const fileRef = useRef(null);
  const [hasFailed, setHasFailed] = useState(false);

  // Tanpa foto Google, "otomatis" sama dengan huruf awal, jadi cukup ditampilkan sekali.
  const options = [user?.photo ? null : undefined, 'initial', ...Object.keys(ANIMALS)].filter((option) => option !== undefined);
  const current = avatar === null && !user?.photo ? 'initial' : avatar;

  function choose(value) {
    setHasFailed(false);
    onChange(value);
  }

  async function handleFile(event) {
    const file = event.target.files[0];
    event.target.value = ''; // supaya file yang sama bisa dipilih lagi
    if (!file) return;
    try {
      choose(await makeAvatar(file));
    } catch {
      setHasFailed(true);
    }
  }

  return (
    <div className="setting__control">
      <div className="avatar-row">
        <Avatar size={80} />
        <button type="button" className="button button--secondary button--small" onClick={() => fileRef.current.click()}>{t('avatar.upload')}</button>
        <input ref={fileRef} type="file" accept="image/*" hidden aria-label={t('avatar.upload')} onChange={handleFile} />
      </div>
      {hasFailed && <p role="alert" className="error">{t('avatar.failed')}</p>}
      <div role="group" aria-labelledby={labelledBy} className="avatar-options">
        {options.map((option) => (
          <button
            key={option ?? 'google'}
            type="button"
            className="avatar-option"
            aria-label={t(`avatar.${option ?? 'google'}`)}
            aria-pressed={option === current}
            onClick={() => choose(option)}
          >
            <Avatar size={44} value={option} />
          </button>
        ))}
      </div>
    </div>
  );
}
