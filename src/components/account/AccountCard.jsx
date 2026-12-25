// Bagian Akun di Settings: masuk, status penyimpanan, keluar, dan hapus akun.
import { useState } from 'react';
import { Link } from 'react-router';
import { useAccount } from '../../context/AccountContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';
import ConfirmDialog from '../common/ConfirmDialog.jsx';

export default function AccountCard() {
  const { isEnabled, isMember, user, sync, isExpired, signOut, deleteAccount, retrySync } = useAccount();
  const { t } = useI18n();
  const [dialog, setDialog] = useState(null); // null, 'unsaved', atau 'delete'
  const [isBusy, setIsBusy] = useState(false);
  const [hasFailed, setHasFailed] = useState(false);
  if (!isEnabled) return null;

  async function handleSignOut() {
    setIsBusy(true);
    const isDone = await signOut();
    setIsBusy(false);
    if (!isDone) setDialog('unsaved');
  }

  async function handleDelete() {
    setDialog(null);
    setIsBusy(true);
    setHasFailed(false);
    await deleteAccount().catch(() => setHasFailed(true));
    setIsBusy(false);
  }

  return (
    <section>
      <h2 className="section-title">{t('account.title')}</h2>
      <div className="card data-card">
        {!isMember && (
          <div className="account-row">
            <p>{t('account.guest')}</p>
            <Link to="/sign-in" className="button button--secondary">{t('account.signIn')}</Link>
          </div>
        )}
        {isMember && (
          <>
            <div className="account-row">
              <div>
                {user && <p className="account-row__email"><strong>{user.email}</strong></p>}
                <p role="status" className="small muted">{t(isExpired ? 'account.expired' : `account.sync.${sync}`)}</p>
              </div>
              <div className="actions">
                {isExpired && <Link to="/sign-in" className="button button--primary">{t('account.signInAgain')}</Link>}
                {!isExpired && sync === 'failed' && <button type="button" className="button button--secondary" onClick={retrySync}>{t('account.retry')}</button>}
                <button type="button" className="button button--secondary" disabled={isBusy} onClick={handleSignOut}>
                  {t('account.signOut')}
                </button>
              </div>
            </div>
            {user && (
              <div className="data-card__delete">
                <p className="small muted">{t('account.delete.help')}</p>
                <button type="button" className="button button--danger-line" disabled={isBusy} onClick={() => setDialog('delete')}>{t('account.delete')}</button>
              </div>
            )}
            {hasFailed && <p role="alert" className="error account-error">{t('account.delete.failed')}</p>}
          </>
        )}
      </div>

      {dialog === 'unsaved' && (
        <ConfirmDialog
          title={t('account.unsaved.title')}
          body={t('account.unsaved.body')}
          cancelLabel={t('account.unsaved.no')}
          confirmLabel={t('account.unsaved.yes')}
          onCancel={() => setDialog(null)}
          onConfirm={() => signOut({ force: true })}
        />
      )}
      {dialog === 'delete' && (
        <ConfirmDialog
          title={t('account.delete.title')}
          body={t('account.delete.body')}
          cancelLabel={t('account.delete.no')}
          confirmLabel={t('account.delete')}
          onCancel={() => setDialog(null)}
          onConfirm={handleDelete}
        />
      )}
    </section>
  );
}
