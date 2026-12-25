import { useI18n } from '../../hooks/useI18n.js';

const KEYS = { denied: 'microphone.denied', missing: 'microphone.missing', silent: 'dictation.silent' };

export default function DictationProblem({ problem, unavailableKey }) {
  const { t } = useI18n();
  if (!problem) return null;
  return <p role="alert" className="error">{t(KEYS[problem] ?? unavailableKey)}</p>;
}
