// Gambar avatar sederhana buatan sendiri. Semuanya memakai kanvas 48 x 48.
const eyes = (y = 25, x = 6.5) => (
  <g fill="#172033"><circle cx={24 - x} cy={y} r="1.9" /><circle cx={24 + x} cy={y} r="1.9" /></g>
);
const smile = (y = 31) => <path d={`M20.5 ${y}q3.5 3 7 0`} fill="none" stroke="#172033" strokeWidth="1.6" strokeLinecap="round" />;

export const ANIMALS = {
  cat: (
    <>
      <rect width="48" height="48" fill="#FFE3C2" />
      <path d="M11 24V10l9 6h8l9-6v14a13 13 0 0 1-26 0z" fill="#EE9440" />
      {eyes()}{smile()}
      <path d="M22.4 28.3h3.2L24 30.2z" fill="#172033" />
      <path d="M6 27l6 1M6 32l6-1M42 27l-6 1M42 32l-6-1" stroke="#9A5514" strokeWidth="1.2" strokeLinecap="round" />
    </>
  ),
  bear: (
    <>
      <rect width="48" height="48" fill="#E4F4ED" />
      <circle cx="13" cy="14" r="5.5" fill="#8A5A3B" /><circle cx="35" cy="14" r="5.5" fill="#8A5A3B" />
      <circle cx="24" cy="26" r="14" fill="#8A5A3B" />
      <ellipse cx="24" cy="31" rx="6.5" ry="5" fill="#EBD3BC" />
      {eyes(23)}{smile(32)}
      <ellipse cx="24" cy="28.8" rx="2.2" ry="1.5" fill="#172033" />
    </>
  ),
  rabbit: (
    <>
      <rect width="48" height="48" fill="#FBD9E3" />
      <rect x="14" y="4" width="7" height="20" rx="3.5" fill="#fff" /><rect x="27" y="4" width="7" height="20" rx="3.5" fill="#fff" />
      <rect x="16" y="8" width="3" height="13" rx="1.5" fill="#F19DB6" /><rect x="29" y="8" width="3" height="13" rx="1.5" fill="#F19DB6" />
      <circle cx="24" cy="29" r="12.5" fill="#fff" />
      {eyes(27, 5.5)}{smile(33)}
      <ellipse cx="24" cy="31" rx="1.8" ry="1.2" fill="#E0718F" />
    </>
  ),
  panda: (
    <>
      <rect width="48" height="48" fill="#DCE5FF" />
      <circle cx="13" cy="14" r="5.5" fill="#172033" /><circle cx="35" cy="14" r="5.5" fill="#172033" />
      <circle cx="24" cy="26" r="14" fill="#fff" />
      <ellipse cx="17.5" cy="24" rx="4" ry="5" fill="#172033" /><ellipse cx="30.5" cy="24" rx="4" ry="5" fill="#172033" />
      <circle cx="18" cy="24" r="1.5" fill="#fff" /><circle cx="30" cy="24" r="1.5" fill="#fff" />
      <ellipse cx="24" cy="29.5" rx="2" ry="1.3" fill="#172033" />{smile(32)}
    </>
  ),
  frog: (
    <>
      <rect width="48" height="48" fill="#FFF3C4" />
      <circle cx="14.5" cy="16" r="6.5" fill="#3FA368" /><circle cx="33.5" cy="16" r="6.5" fill="#3FA368" />
      <ellipse cx="24" cy="28" rx="15" ry="12" fill="#3FA368" />
      <circle cx="14.5" cy="15.5" r="3.6" fill="#fff" /><circle cx="33.5" cy="15.5" r="3.6" fill="#fff" />
      <circle cx="14.5" cy="15.5" r="1.8" fill="#172033" /><circle cx="33.5" cy="15.5" r="1.8" fill="#172033" />
      <path d="M15 29q9 7 18 0" fill="none" stroke="#172033" strokeWidth="1.8" strokeLinecap="round" />
    </>
  ),
  penguin: (
    <>
      <rect width="48" height="48" fill="#CDEBF7" />
      <circle cx="24" cy="26" r="15" fill="#2B3A5C" />
      <path d="M24 21c-3-5-10-3-10 4 0 8 5 13 10 13s10-5 10-13c0-7-7-9-10-4z" fill="#fff" />
      {eyes(25, 4.5)}
      <path d="M21 28.5h6L24 32.5z" fill="#F0A02C" />
    </>
  ),
};
