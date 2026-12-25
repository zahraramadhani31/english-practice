// Menggabungkan data di browser dengan data di akun, supaya progres dari dua perangkat tidak saling menimpa.

const time = (value) => (value ? Date.parse(value) : 0);
const later = (a, b) => (time(b) > time(a) ? b : a);
const recordKey = (record) => [record.skill, record.level, record.step, time(record.at)].join('|');

function mergeRecords(a, b, clearedAt) {
  const unique = new Map([...a, ...b].map((record) => [recordKey(record), record]));
  // Catatan dari sebelum pengguna menghapus progresnya tidak boleh muncul lagi dari perangkat lain.
  return [...unique.values()].filter((record) => time(record.at) > time(clearedAt)).sort((x, y) => time(x.at) - time(y.at));
}

// Dua salinan dari akun yang sama. Catatan digabung, pengaturan dan favorit mengikuti perubahan terbaru.
export function mergeData(local, remote) {
  const clearedAt = later(local.clearedAt, remote.clearedAt);
  const newest = time(remote.changedAt) > time(local.changedAt) ? remote : local;
  return {
    ...local,
    settings: newest.settings,
    favorites: newest.favorites,
    changedAt: newest.changedAt,
    clearedAt,
    records: mergeRecords(local.records, remote.records, clearedAt),
  };
}

// Pengguna tanpa akun baru saja masuk: progresnya di browser ini ditambahkan ke akun.
export function adoptGuestData(guest, remote, userId, now = new Date()) {
  if (!remote) return { ...guest, owner: userId };
  return {
    ...guest,
    owner: userId,
    settings: remote.settings.onboarded ? remote.settings : guest.settings,
    favorites: [...new Set([...remote.favorites, ...guest.favorites])],
    changedAt: now.toISOString(),
    clearedAt: remote.clearedAt,
    records: mergeRecords(remote.records, guest.records, remote.clearedAt),
  };
}

// owner hanya penanda di browser, tidak perlu ikut ke akun.
export function toCloudData({ owner, ...data }) {
  return data;
}

// Ringkasan isi data, untuk tahu apakah ada yang perlu dikirim. Urutan kunci JSON tidak berpengaruh.
export function getFingerprint({ settings, favorites, records, changedAt, clearedAt }) {
  const { language, name, level, goal, avatar, onboarded } = settings;
  return JSON.stringify([
    [language, name, level, goal, avatar, onboarded],
    favorites,
    records.map((record) => [recordKey(record), record.score?.correct, record.score?.total]),
    time(changedAt),
    time(clearedAt),
  ]);
}
