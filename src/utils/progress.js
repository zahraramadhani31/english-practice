// Semua angka progres dihitung dari catatan latihan (records). Tidak ada angka yang dikarang.
import { SKILLS, STEP_COUNT } from '../data/constants.js';

export const LEVEL_STEP_TOTAL = SKILLS.length * STEP_COUNT;

const belongsTo = (unit) => (record) => record.level === unit.level && record.skill === unit.skill;

// Jumlah langkah berbeda yang selesai di satu unit. Mengulang langkah yang sama tidak menambah.
export function countStepsDone(records, level, skill) {
  const steps = records.filter(belongsTo({ level, skill })).map((record) => record.step);
  return new Set(steps).size;
}

export function countLevelSteps(records, level) {
  return SKILLS.reduce((sum, skill) => sum + countStepsDone(records, level, skill), 0);
}

// Langkah pertama yang belum selesai, atau null kalau unitnya sudah tamat.
export function getNextStep(records, unit) {
  const done = new Set(records.filter(belongsTo(unit)).map((record) => record.step));
  for (let step = 1; step <= STEP_COUNT; step += 1) if (!done.has(step)) return step;
  return null;
}

// Nilai kuis terakhir di satu unit, misalnya { correct: 10, total: 12 }.
export function getLastScore(records, unit) {
  return records.filter(belongsTo(unit)).findLast((record) => record.score)?.score ?? null;
}

// Unit yang disarankan: yang terakhir dikerjakan kalau belum tamat, kalau tidak unit pertama yang belum tamat.
export function getCurrentUnit(records, units) {
  const open = units.filter((unit) => getNextStep(records, unit) !== null);
  const lastRecord = records.findLast((record) => open.some((unit) => belongsTo(unit)(record)));
  return open.find((unit) => lastRecord && belongsTo(unit)(lastRecord)) ?? open[0] ?? null;
}

// Aktivitas hari ini menurut jam perangkat pengguna. Mengulang latihan tetap dihitung sebagai aktivitas.
export function countToday(records, now = new Date()) {
  const today = now.toDateString();
  return records.filter((record) => new Date(record.at).toDateString() === today).length;
}

// 'today', 'yesterday', atau null untuk hari lain.
export function getRelativeDay(at, now = new Date()) {
  const yesterday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const day = new Date(at).toDateString();
  if (day === now.toDateString()) return 'today';
  return day === yesterday.toDateString() ? 'yesterday' : null;
}

export function getDayPart(hour) {
  if (hour >= 4 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 15) return 'midday';
  if (hour >= 15 && hour < 18) return 'afternoon';
  return 'evening';
}

// Tujuh hari terakhir, dari yang paling lama sampai hari ini: [{ date, records }]
export function getLastWeek(records, now = new Date()) {
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6 + index);
    return { date, records: records.filter((record) => new Date(record.at).toDateString() === date.toDateString()) };
  });
}

// Berapa hari berturut-turut ada langkah selesai. Hari ini yang masih kosong belum memutus hitungan.
export function countStreak(records, now = new Date()) {
  const days = new Set(records.map((record) => new Date(record.at).toDateString()));
  const dayBefore = (count) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - count).toDateString();
  let offset = days.has(dayBefore(0)) ? 0 : 1;
  let streak = 0;
  while (days.has(dayBefore(offset))) {
    streak += 1;
    offset += 1;
  }
  return streak;
}

// Riwayat per hari, terbaru di atas: [{ at, records }]
export function groupByDay(records) {
  const groups = [];
  for (const record of [...records].sort((a, b) => Date.parse(b.at) - Date.parse(a.at))) {
    const last = groups.at(-1);
    if (last && new Date(last.at).toDateString() === new Date(record.at).toDateString()) last.records.push(record);
    else groups.push({ at: record.at, records: [record] });
  }
  return groups;
}
