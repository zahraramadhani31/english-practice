// Tombol mikrofon untuk ucapan jadi teks, dengan tanda jelas kapan mulai bicara.
import { useEffect, useRef } from 'react';
import { useI18n } from '../../hooks/useI18n.js';
import Icon from '../common/Icon.jsx';
import DictationProblem from './DictationProblem.jsx';

export function DictationButton({ dictation, label, className }) {
  const { t } = useI18n();
  const { isListening, toggle } = dictation;
  return (
    <button type="button" className={`button ${isListening ? 'button--recording' : className}`} onClick={toggle}>
      <Icon name={isListening ? 'stop' : 'speaking'} filled={isListening} /> {isListening ? t('dictation.stop') : label}
    </button>
  );
}

export function DictationStatus({ dictation, unavailableKey }) {
  const { t } = useI18n();
  const { status, problem } = dictation;
  const statusRef = useRef(null);
  // Di HP, tandanya bisa tertutup tombol yang menempel di bawah.
  useEffect(() => { if (status === 'starting') statusRef.current.scrollIntoView?.({ block: 'nearest' }); }, [status]);
  return (
    <>
      <div role="status" ref={statusRef} className="listening-status">
        {status !== 'idle' && (
          <p className={status === 'starting' ? 'listening' : 'listening listening--on'}>
            <span className="rec-dot" aria-hidden="true" /> {t(`dictation.${status}`)}
          </p>
        )}
      </div>
      <DictationProblem problem={problem} unavailableKey={unavailableKey} />
    </>
  );
}
