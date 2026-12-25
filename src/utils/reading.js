// Membandingkan kalimat yang dibaca pengguna dengan teks yang ditangkap browser.
// Ini hanya menghitung kata yang tertangkap, bukan menilai pelafalan.
import { normalize } from './answers.js';

const ONES = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS = 'twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const NAMES = new Set(['rani']); // browser sering salah menulis nama orang, jadi tidak ikut dihitung

function numberToWords(digits) {
  const number = Number(digits);
  if (number > 99) return digits;
  if (number < 20) return ONES[number];
  return [TENS[Math.floor(number / 10) - 2], number % 10 ? ONES[number % 10] : ''].join(' ').trim();
}

// "I leave at 7:30." dan "I leave at seven thirty" menghasilkan daftar kata yang sama.
export function toWords(text) {
  return normalize(text)
    .replace(/'s\b/g, ' is')
    .replace(/\b1st\b/g, 'first')
    .replace(/:00\b/g, '')
    .replace(/\d+/g, (digits) => ` ${numberToWords(digits)} `)
    .replace(/[^a-z0-9']+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

// Browser bisa menulis "book store" untuk "bookstore". Kalau gabungannya ada di kalimat, dianggap satu kata.
function joinCompounds(heard, target) {
  const result = [];
  for (let index = 0; index < heard.length; index += 1) {
    const joined = heard[index] + (heard[index + 1] ?? '');
    const isCompound = joined !== heard[index] && target.includes(joined);
    result.push(isCompound ? joined : heard[index]);
    if (isCompound) index += 1;
  }
  return result;
}

// Posisi kata di target yang tertangkap dengan urutan yang sama (longest common subsequence).
function findMatches(target, heard) {
  const length = Array.from({ length: target.length + 1 }, () => new Array(heard.length + 1).fill(0));
  for (let i = target.length - 1; i >= 0; i -= 1) {
    for (let j = heard.length - 1; j >= 0; j -= 1) {
      length[i][j] = target[i] === heard[j] ? length[i + 1][j + 1] + 1 : Math.max(length[i + 1][j], length[i][j + 1]);
    }
  }
  const matches = new Set();
  let i = 0;
  let j = 0;
  while (i < target.length && j < heard.length) {
    if (target[i] === heard[j]) {
      matches.add(i);
      i += 1;
      j += 1;
    } else if (length[i + 1][j] >= length[i][j + 1]) i += 1;
    else j += 1;
  }
  return matches;
}

// Hasil: { words: [{ text, status }], heard, total }, status = 'heard', 'missed', atau 'skipped' (nama orang).
export function compareReading(sentence, transcript) {
  const words = sentence.split(/\s+/).map((text) => ({ text, parts: toWords(text) }));
  const target = words.flatMap((word) => word.parts);
  const matches = findMatches(target, joinCompounds(toWords(transcript), target));
  let position = 0;
  const result = words.map(({ text, parts }) => {
    const isHeard = parts.every((_, index) => matches.has(position + index));
    position += parts.length;
    if (NAMES.has(parts[0])) return { text, status: 'skipped' };
    return { text, status: isHeard ? 'heard' : 'missed' };
  });
  const counted = result.filter((word) => word.status !== 'skipped');
  return { words: result, heard: counted.filter((word) => word.status === 'heard').length, total: counted.length };
}

// "breakfast." menjadi "breakfast"
export const stripPunctuation = (word) => word.replace(/^[^\w]+|[^\w]+$/g, '');
