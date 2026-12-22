// Pemberitahuan jujur kalau data gagal disimpan atau data lama rusak.
import { useAppData } from '../../context/AppDataContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';

export default function StorageNotice() {
  const { saveFailed, wasUnreadable, retrySave, dismissUnreadable } = useAppData();
  const { t } = useI18n();
  if (!saveFailed && !wasUnreadable) return null;

  const kind = saveFailed ? 'failed' : 'unreadable';
  return (
    <div role="alert" className="notice">
      <div>
        <h2 className="notice__title">{t(`storage.${kind}.title`)}</h2>
        <p>{t(`storage.${kind}.help`)}</p>
      </div>
      <button type="button" className="button button--secondary" onClick={saveFailed ? retrySave : dismissUnreadable}>
        {t(saveFailed ? 'storage.failed.retry' : 'storage.unreadable.ok')}
      </button>
    </div>
  );
}
