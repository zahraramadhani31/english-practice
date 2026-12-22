// Garis kecil per soal atau kartu. states: 'todo' | 'current' | 'right' | 'wrong'
export default function ProgressBars({ states, large = false }) {
  return (
    <span className={large ? 'bars bars--large' : 'bars'} aria-hidden="true">
      {states.map((state, index) => <span key={index} className={`bars__item bars__item--${state}`} />)}
    </span>
  );
}
