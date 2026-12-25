import { NAME_MAX } from '../../data/constants.js';
import { useAccount } from '../../context/AccountContext.jsx';
import { useI18n } from '../../hooks/useI18n.js';

export default function NameStep({ value, onChange }) {
  const { t } = useI18n();
  const { isMember, isUnsaved } = useAccount();
  let help = 'onboarding.name.help';
  if (isMember) help = 'onboarding.name.help.account';
  else if (isUnsaved) help = 'onboarding.name.help.guest';
  return (
    <>
      <div>
        <h1 tabIndex={-1} className="page-title"><label htmlFor="name">{t('onboarding.name')}</label></h1>
        <p id="name-help" className="lead">{t(help)}</p>
      </div>
      <input
        id="name"
        type="text"
        className="field field--large"
        maxLength={NAME_MAX}
        autoComplete="given-name"
        aria-describedby="name-help"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </>
  );
}
