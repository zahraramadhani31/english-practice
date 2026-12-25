// Foto profil pengguna. Pilihannya disimpan di settings.avatar:
//   null = otomatis (foto Google, atau huruf awal kalau tidak ada), 'initial' = huruf awal,
//   nama hewan = avatar bawaan, 'data:image/...' = foto yang diunggah sendiri.
import { useState } from 'react';
import { useAccount } from '../../context/AccountContext.jsx';
import { useAppData } from '../../context/AppDataContext.jsx';
import Icon from '../common/Icon.jsx';
import { ANIMALS } from './animals.jsx';

export default function Avatar({ size = 40, value }) {
  const { settings } = useAppData().data;
  const { user } = useAccount();
  const [brokenUrl, setBrokenUrl] = useState(null); // foto Google bisa gagal dimuat, misalnya saat offline

  const choice = value === undefined ? settings.avatar : value;
  const photo = choice?.startsWith('data:') ? choice : choice === null ? user?.photo : null;
  const initial = [...settings.name.trim()][0]?.toUpperCase();

  let content = initial ? <span style={{ fontSize: size * 0.45 }}>{initial}</span> : <Icon name="profile" size={size * 0.6} />;
  if (ANIMALS[choice]) content = <svg viewBox="0 0 48 48" width="100%" height="100%">{ANIMALS[choice]}</svg>;
  // no-referrer: alamat halaman yang sedang dibuka tidak ikut dikirim ke Google.
  else if (photo && photo !== brokenUrl) content = <img src={photo} alt="" referrerPolicy="no-referrer" onError={() => setBrokenUrl(photo)} />;

  return <span className="avatar" style={{ width: size, height: size }} aria-hidden="true">{content}</span>;
}
