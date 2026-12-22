// Garis progres: satu ruas = satu langkah. Angkanya selalu ditulis juga sebagai teks di dekatnya.
export default function StepTrack({ done, total, large = false }) {
  return (
    <span className={large ? 'track track--large' : 'track'} aria-hidden="true">
      {Array.from({ length: total }, (_, index) => {
        const state = index >= done ? '' : done >= total ? ' track__bar--done' : ' track__bar--active';
        return <span key={index} className={`track__bar${state}`} />;
      })}
    </span>
  );
}
