import { GOALS } from '../../data/constants.js';
import { useI18n } from '../../hooks/useI18n.js';
import ChipGroup from '../../components/common/ChipGroup.jsx';

export default function GoalStep({ value, onChange }) {
  const { t } = useI18n();
  return (
    <>
      <div>
        <h1 id="goal-title" tabIndex={-1} className="page-title">{t('onboarding.goal')}</h1>
        <p className="lead">{t('onboarding.goal.help')}</p>
      </div>
      <ChipGroup
        labelledBy="goal-title"
        equal
        large
        value={value}
        onChange={onChange}
        options={GOALS.map((count) => ({ value: count, label: count, ariaLabel: t('goal.count', { count }) }))}
      />
      <p role="status"><strong>{t('goal.count', { count: value })}.</strong> {t('onboarding.goal.later')}</p>
    </>
  );
}
