// Kelompok tombol pilihan: satu aktif dalam satu waktu. Dipakai untuk bahasa, level, dan target.
// options: [{ value, label, ariaLabel?, lang? }]
export default function ChipGroup({ options, value, onChange, labelledBy, label, equal = false, large = false }) {
  const className = ['chips', equal && 'chips--equal', large && 'chips--large'].filter(Boolean).join(' ');
  return (
    <div role="group" aria-labelledby={labelledBy} aria-label={label} className={className}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          className="chip"
          lang={option.lang}
          aria-label={option.ariaLabel}
          aria-pressed={option.value === value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
