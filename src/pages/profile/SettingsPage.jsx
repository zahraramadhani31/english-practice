// Pengaturan. Setiap perubahan langsung disimpan, jadi tidak ada tombol "Save" yang bisa terlupa.
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import levels from '../../data/levels.json';
import { GOALS, NAME_MAX } from '../../data/constants.js';
import { useAccount } from '../../context/AccountContext.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import { useToast } from '../../hooks/useToast.js';
import { usePageTitle } from '../../hooks/usePageTitle.js';
import { translate } from '../../i18n/translate.js';
import AccountCard from '../../components/account/AccountCard.jsx';
import AvatarPicker from '../../components/avatar/AvatarPicker.jsx';
import ChipGroup from '../../components/common/ChipGroup.jsx';
import ConfirmDialog from '../../components/common/ConfirmDialog.jsx';
import Icon from '../../components/common/Icon.jsx';
import Toast from '../../components/common/Toast.jsx';
import { LANGUAGES } from '../../components/common/LanguageSwitch.jsx';

export default function SettingsPage() {
  const { data, updateSettings, deleteProgress } = useAppData();
  const { language, t, pick } = useI18n();
  const { isMember, isUnsaved } = useAccount();
  const { settings, records, favorites } = data;
  const [name, setName] = useState(settings.name);
  const { message, showMessage } = useToast();
  const [isAsking, setIsAsking] = useState(false);
  usePageTitle(t('settings.title'));

  // Nama bisa berubah dari perangkat lain saat halaman ini terbuka.
  useEffect(() => setName(settings.name), [settings.name]);

  // "Saved" hanya muncul kalau penyimpanan benar-benar berhasil.
  function save(changes) {
    const saved = updateSettings(changes);
    if (saved) showMessage(translate(changes.language ?? language, isUnsaved ? 'settings.changed' : 'settings.saved'));
  }

  function saveName() {
    const cleanName = name.trim();
    setName(cleanName);
    if (cleanName !== settings.name) save({ name: cleanName });
  }

  function handleDelete() {
    setIsAsking(false);
    if (deleteProgress()) showMessage(t('settings.deleted'));
  }

  const level = levels.find((item) => item.code === settings.level);
  const isEmpty = records.length === 0 && favorites.length === 0;

  return (
    <div className="page page--narrow">
      <header>
        <h1 tabIndex={-1} className="page-title">{t('settings.title')}</h1>
        <p className="muted">{t(isUnsaved ? 'settings.lead.guest' : 'settings.lead')}</p>
      </header>

      <div className="card settings">
        <section className="setting">
          <div>
            <h2 id="set-language" className="setting__title"><Icon name="globe" /> Language / Bahasa</h2>
            <p className="small muted">{t('settings.language.help')}</p>
          </div>
          <ChipGroup labelledBy="set-language" options={LANGUAGES} value={language} onChange={(value) => save({ language: value })} />
        </section>

        <section className="setting">
          <div>
            <h2 id="set-avatar" className="setting__title">{t('avatar.title')}</h2>
            <p className="small muted">{t('avatar.help')}</p>
          </div>
          <AvatarPicker labelledBy="set-avatar" onChange={(value) => save({ avatar: value })} />
        </section>

        <section className="setting">
          <div>
            <h2 className="setting__title"><label htmlFor="set-name">{t('settings.name')}</label></h2>
            <p id="set-name-help" className="small muted">{t('settings.name.help')}</p>
          </div>
          <input
            id="set-name"
            type="text"
            className="field"
            maxLength={NAME_MAX}
            autoComplete="given-name"
            aria-describedby="set-name-help"
            value={name}
            onChange={(event) => setName(event.target.value)}
            onBlur={saveName}
            onKeyDown={(event) => event.key === 'Enter' && saveName()}
          />
        </section>

        <section className="setting">
          <div>
            <h2 id="set-level" className="setting__title">{t('settings.level')}</h2>
            <p className="small muted">{t('settings.level.help')}</p>
          </div>
          <div className="setting__control">
            <ChipGroup
              labelledBy="set-level"
              equal
              value={settings.level}
              onChange={(value) => save({ level: value })}
              options={levels.map((item) => ({ value: item.code, label: item.code, ariaLabel: `${item.code}, ${pick(item.name)}` }))}
            />
            <p className="small"><strong>{pick(level.name)}.</strong> {pick(level.aim)}</p>
          </div>
        </section>

        <section className="setting">
          <div>
            <h2 id="set-goal" className="setting__title">{t('settings.goal')}</h2>
            <p className="small muted">{t('settings.goal.help')}</p>
          </div>
          <div className="setting__control">
            <ChipGroup
              labelledBy="set-goal"
              equal
              value={settings.goal}
              onChange={(value) => save({ goal: value })}
              options={GOALS.map((count) => ({ value: count, label: count, ariaLabel: t('goal.count', { count }) }))}
            />
            <p className="small">{t('goal.count', { count: settings.goal })}</p>
          </div>
        </section>
      </div>

      <AccountCard />

      <section>
        <h2 className="section-title">{t('settings.data')}</h2>
        <div className="card data-card">
          <ul>
            <li>{t(isMember ? 'settings.data.account' : isUnsaved ? 'settings.data.guest' : 'settings.data.local')}</li>
            <li>{t('settings.data.mic')}</li>
            {!isUnsaved && <li>{t(isMember ? 'settings.data.accountClear' : 'settings.data.clear')}</li>}
          </ul>
          <p><Link to="/privacy" className="inline-link small">{t('privacy.title')}</Link></p>
          <div className="data-card__delete">
            <p className="small muted">{isEmpty ? t('settings.data.none') : t(isUnsaved ? 'settings.data.guestCount' : 'settings.data.count', { count: records.length })}</p>
            <button type="button" className="button button--danger-line" disabled={isEmpty} onClick={() => setIsAsking(true)}>
              {t('settings.delete')}
            </button>
          </div>
        </div>
      </section>

      {isAsking && (
        <ConfirmDialog
          title={t('settings.delete.title')}
          body={t(isMember ? 'settings.delete.accountBody' : 'settings.delete.body')}
          cancelLabel={t('settings.delete.no')}
          confirmLabel={t('settings.delete.yes')}
          onCancel={() => setIsAsking(false)}
          onConfirm={handleDelete}
        />
      )}
      <Toast message={message} />
    </div>
  );
}
