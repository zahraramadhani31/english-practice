// Satu-satunya file aplikasi yang menyentuh penyimpanan browser. (Pustaka Supabase menyimpan sesi masuknya sendiri.)
// Dengan akun: LocalStorage, tetap ada setelah browser ditutup.
// Tanpa akun: SessionStorage, hilang saat tab ditutup. Isinya bertahan saat halaman dimuat ulang atau pindah ke Google untuk masuk.
import levels from '../data/levels.json';
import { isCloudEnabled } from './cloud.js';
import { AVATAR_MAX_LENGTH, AVATAR_NAMES, GOALS, SKILLS, STEP_COUNT, NAME_MAX } from '../data/constants.js';

export const STORAGE_KEY = 'english-practice';
export const BACKUP_KEY = 'english-practice-unreadable';
const VERSION = 1;
const LEVEL_CODES = levels.map((level) => level.code);

// Pengguna baru: ikuti bahasa browser kalau Indonesia, selain itu Inggris.
export function detectLanguage(browserLanguage = globalThis.navigator?.language ?? '') {
  return /^(id|in)\b/i.test(browserLanguage) ? 'id' : 'en';
}

export function createDefaultData() {
  return {
    version: VERSION,
    settings: { language: detectLanguage(), name: '', level: null, goal: 3, avatar: null, onboarded: false },
    records: [], // satu langkah selesai = satu catatan
    favorites: [], // kata favorit (dipakai di modul Vocabulary)
    owner: null, // id akun pemilik data ini, null = tanpa akun
    changedAt: null, // kapan pengaturan atau favorit terakhir diubah
    clearedAt: null, // kapan progres terakhir dihapus pengguna
  };
}

// Hanya nama avatar yang dikenal, atau foto kecil hasil utils/image.js.
function cleanAvatar(value) {
  if (AVATAR_NAMES.includes(value)) return value;
  const isPhoto = typeof value === 'string' && value.length <= AVATAR_MAX_LENGTH && /^data:image\/jpeg;base64,[A-Za-z0-9+/]+=*$/.test(value);
  return isPhoto ? value : null;
}

const cleanDate = (value) => (typeof value === 'string' && !Number.isNaN(Date.parse(value)) ? value : null);

// score hanya ada di langkah kuis, misalnya { correct: 10, total: 12 }.
function isValidScore(score) {
  if (score === undefined) return true;
  const { correct, total } = score ?? {};
  return Number.isInteger(correct) && Number.isInteger(total) && total > 0 && correct >= 0 && correct <= total;
}

function isValidRecord(record) {
  return (
    record !== null &&
    typeof record === 'object' &&
    SKILLS.includes(record.skill) &&
    LEVEL_CODES.includes(record.level) &&
    Number.isInteger(record.step) &&
    record.step >= 1 &&
    record.step <= STEP_COUNT &&
    !Number.isNaN(Date.parse(record.at)) &&
    isValidScore(record.score)
  );
}

// Isi LocalStorage bisa diubah siapa pun lewat DevTools, jadi jangan langsung dipercaya.
// Bagian yang tidak masuk akal diganti nilai awal, bagian yang benar dipertahankan.
export function sanitizeData(raw) {
  const defaults = createDefaultData();
  if (raw === null || typeof raw !== 'object') return defaults;
  const saved = raw.settings ?? {};
  const level = LEVEL_CODES.includes(saved.level) ? saved.level : null;
  return {
    version: VERSION,
    settings: {
      language: ['en', 'id'].includes(saved.language) ? saved.language : defaults.settings.language,
      name: typeof saved.name === 'string' ? saved.name.slice(0, NAME_MAX) : '',
      level,
      goal: GOALS.includes(saved.goal) ? saved.goal : defaults.settings.goal,
      avatar: cleanAvatar(saved.avatar),
      onboarded: saved.onboarded === true && level !== null,
    },
    records: Array.isArray(raw.records) ? raw.records.filter(isValidRecord) : [],
    favorites: Array.isArray(raw.favorites) ? raw.favorites.filter((word) => typeof word === 'string') : [],
    owner: typeof raw.owner === 'string' ? raw.owner : null,
    changedAt: cleanDate(raw.changedAt),
    clearedAt: cleanDate(raw.clearedAt),
  };
}

// Data tamu yang masih berlaku di tab ini, atau null.
function readGuestData() {
  try {
    const text = window.sessionStorage.getItem(STORAGE_KEY);
    return text === null ? null : sanitizeData(JSON.parse(text));
  } catch {
    return null;
  }
}

// status: 'ok' | 'new' | 'unreadable' (data rusak) | 'blocked' (browser menolak penyimpanan)
export function loadData() {
  let text;
  try {
    text = window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return { data: createDefaultData(), status: 'blocked' };
  }
  const guest = isCloudEnabled ? readGuestData() : null;
  if (text === null) return { data: guest ?? createDefaultData(), status: guest ? 'ok' : 'new' };
  try {
    const saved = sanitizeData(JSON.parse(text));
    return { data: saved.owner === null && guest ? guest : saved, status: 'ok' };
  } catch {
    // Simpan salinan data rusak sebelum tertimpa, supaya masih bisa diselamatkan.
    try {
      window.localStorage.setItem(BACKUP_KEY, text);
    } catch {
      // Penyimpanan penuh: aplikasi tetap jalan tanpa salinan.
    }
    return { data: createDefaultData(), status: 'unreadable' };
  }
}

// Mengembalikan true kalau berhasil, false kalau penyimpanan penuh atau diblokir.
export function saveData(data) {
  // Kalau login belum diatur, tidak ada akun yang bisa dipakai, jadi data tamu tetap disimpan seperti biasa.
  const isGuest = isCloudEnabled && data.owner === null;
  try {
    const [target, other] = isGuest ? [window.sessionStorage, window.localStorage] : [window.localStorage, window.sessionStorage];
    target.setItem(STORAGE_KEY, JSON.stringify(data));
    other.removeItem(STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
