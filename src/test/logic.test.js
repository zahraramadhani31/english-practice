// Tes logika: penyimpanan, perhitungan progres, terjemahan, dan data materi.
import { afterEach, describe, expect, it, vi } from 'vitest';
import levels from '../data/levels.json';
import units from '../data/units.json';
import { vocabulary } from '../data/vocabulary/index.js';
import { grammar } from '../data/grammar/index.js';
import { listening } from '../data/listening/index.js';
import { speaking } from '../data/speaking/index.js';
import { countSentences, formatTime } from '../utils/speaking.js';
import { isAnswerRight, isTypedAnswerRight } from '../utils/answers.js';
import { buildGrammarQuiz, buildVocabularyQuiz, isLowScore } from '../utils/quiz.js';
import { SKILLS } from '../data/constants.js';
import { dictionaries, translate } from '../i18n/translate.js';
import { BACKUP_KEY, STORAGE_KEY, createDefaultData, detectLanguage, loadData, sanitizeData, saveData } from '../services/storage.js';
import { countLevelSteps, countStepsDone, countToday, getCurrentUnit, getDayPart, getLastScore, getNextStep, getRelativeDay, countStreak, getLastWeek, groupByDay } from '../utils/progress.js';
import { ANIMALS } from '../components/avatar/animals.jsx';
import { AVATAR_NAMES } from '../data/constants.js';
import { getCrop } from '../utils/image.js';

const record = (changes) => ({ skill: 'vocabulary', level: 'A2', step: 1, at: '2026-12-22T10:00:00', ...changes });

afterEach(() => vi.restoreAllMocks());

describe('penyimpanan', () => {
  it('memulai dengan data kosong untuk pengguna baru', () => {
    const { data, status } = loadData();
    expect(status).toBe('new');
    expect(data.records).toEqual([]);
    expect(data.settings.level).toBeNull();
  });

  it('membaca kembali data yang disimpan', () => {
    const data = createDefaultData();
    data.settings = { language: 'id', name: 'Rani', level: 'B1', goal: 5, avatar: null, onboarded: true };
    data.records = [record()];
    expect(saveData(data)).toBe(true);
    expect(loadData()).toEqual({ data, status: 'ok' });
  });

  it('mengganti nilai yang tidak masuk akal dan mempertahankan yang benar', () => {
    const data = sanitizeData({
      settings: { language: 'fr', name: 'x'.repeat(99), level: 'Z9', goal: 100, onboarded: true },
      records: [record(), record({ step: 9 }), record({ skill: 'dance' }), record({ at: 'kemarin' }), record({ score: { correct: 13, total: 12 } }), null],
      favorites: ['ripe', 7],
    });
    expect(['en', 'id']).toContain(data.settings.language);
    expect(data.settings).toMatchObject({ level: null, goal: 3, onboarded: false });
    expect(data.settings.name).toHaveLength(30);
    expect(data.records).toEqual([record()]);
    expect(data.favorites).toEqual(['ripe']);
  });

  it('membuat salinan kalau data rusak', () => {
    window.localStorage.setItem(STORAGE_KEY, '{rusak');
    expect(loadData().status).toBe('unreadable');
    expect(window.localStorage.getItem(BACKUP_KEY)).toBe('{rusak');
  });

  it('melaporkan gagal kalau penyimpanan diblokir', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    expect(loadData().status).toBe('blocked');
    expect(saveData(createDefaultData())).toBe(false);
  });

  it('mengikuti bahasa browser', () => {
    expect(detectLanguage('id-ID')).toBe('id');
    expect(detectLanguage('en-US')).toBe('en');
    expect(detectLanguage('')).toBe('en');
  });
});

describe('progres', () => {
  const records = [record(), record(), record({ step: 2 }), record({ level: 'B1' }), record({ skill: 'grammar', at: '2026-12-21T23:59:00' })];

  it('mengulang langkah yang sama tidak menambah langkah selesai', () => {
    expect(countStepsDone(records, 'A2', 'vocabulary')).toBe(2);
    expect(countLevelSteps(records, 'A2')).toBe(3);
  });

  it('hanya menghitung aktivitas hari ini', () => {
    expect(countToday(records, new Date('2026-12-22T20:00:00'))).toBe(4);
    expect(countToday(records, new Date('2026-12-23T00:01:00'))).toBe(0);
  });

  it('menentukan langkah dan unit berikutnya', () => {
    const unit = { level: 'A2', skill: 'vocabulary' };
    const grammar = { level: 'A2', skill: 'grammar' };
    expect(getNextStep([], unit)).toBe(1);
    expect(getNextStep(records, unit)).toBe(3);
    expect(getNextStep([1, 2, 3, 4].map((step) => record({ step })), unit)).toBeNull();
    expect(getCurrentUnit([], [unit, grammar])).toBe(unit);
    expect(getCurrentUnit(records, [unit, grammar])).toBe(grammar);
    expect(getCurrentUnit([1, 2, 3, 4].map((step) => record({ step })), [unit])).toBeNull();
    const score = { correct: 9, total: 12 };
    expect(getLastScore([record({ step: 4, score }), record()], unit)).toBe(score);
  });

  it('mengenali hari ini dan kemarin', () => {
    const now = new Date('2026-12-22T00:05:00');
    expect(['2026-12-22T00:01:00', '2026-12-21T23:59:00', '2026-12-20T12:00:00'].map((at) => getRelativeDay(at, now))).toEqual(['today', 'yesterday', null]);
  });

  it('menentukan sapaan menurut jam', () => {
    expect([3, 4, 10, 11, 14, 15, 17, 18].map(getDayPart)).toEqual(['evening', 'morning', 'morning', 'midday', 'midday', 'afternoon', 'afternoon', 'evening']);
  });
});

describe('terjemahan', () => {
  it('punya kunci dan isian yang sama di kedua bahasa', () => {
    expect(Object.keys(dictionaries.id)).toEqual(Object.keys(dictionaries.en));
    const slots = (text) => (text.match(/\{\w+\}/g) ?? []).sort();
    for (const key of Object.keys(dictionaries.en)) expect(slots(dictionaries.id[key]), key).toEqual(slots(dictionaries.en[key]));
  });

  it('mengisi angka dan memakai bentuk tunggal', () => {
    expect(translate('en', 'goal.count', { count: 1 })).toBe('1 activity a day');
    expect(translate('en', 'goal.count', { count: 3 })).toBe('3 activities a day');
    expect(translate('id', 'goal.count', { count: 3 })).toBe('3 aktivitas sehari');
  });
});

describe('data materi', () => {
  it('punya 4 unit untuk setiap level, lengkap dalam dua bahasa', () => {
    expect(units).toHaveLength(levels.length * SKILLS.length);
    for (const level of levels) expect(units.filter((u) => u.level === level.code).map((u) => u.skill)).toEqual(SKILLS);
    for (const unit of units) for (const text of [unit.title, unit.aim]) expect(text.en && text.id, unit.id).toBeTruthy();
  });

  it('punya 12 kata lengkap di setiap level, tanpa kata atau arti yang sama', () => {
    expect(Object.keys(vocabulary)).toEqual(units.filter((u) => u.skill === 'vocabulary').map((u) => u.id));
    for (const words of Object.values(vocabulary)) {
      expect(words).toHaveLength(12);
      expect(new Set(words.map((w) => w.meaning.en)).size).toBe(12);
      expect(new Set(words.map((w) => w.meaning.id)).size).toBe(12);
      for (const w of words) {
        expect(w.example && w.translation.id, w.word).toBeTruthy();
        expect(dictionaries.en[`pos.${w.pos}`], w.pos).toBeTruthy();
      }
    }
    const all = Object.values(vocabulary).flat().map((w) => w.word);
    expect(new Set(all).size).toBe(all.length);
  });
});

describe('kuis', () => {
  it('membuat satu soal per kata dengan empat pilihan berbeda dan satu jawaban benar', () => {
    for (const words of Object.values(vocabulary)) {
      const quiz = buildVocabularyQuiz(words);
      expect(new Set(quiz.map((q) => q.item)).size).toBe(12);
      for (const { item, options } of quiz) {
        expect(new Set(options).size).toBe(4);
        expect(options).toContain(item);
      }
    }
  });

  it('memakai batas 60%', () => {
    expect(isLowScore(7, 12)).toBe(true);
    expect(isLowScore(8, 12)).toBe(false);
  });
});

describe('materi grammar', () => {
  it('lengkap di setiap level', () => {
    expect(Object.keys(grammar)).toEqual(units.filter((u) => u.skill === 'grammar').map((u) => u.id));
    for (const content of Object.values(grammar)) {
      expect([content.learn, content.example, content.practice, content.check].map((part) => part.items.length)).toEqual([5, 6, 5, 5]);
      for (const part of Object.values(content)) {
        for (const item of [part.title, part.help, ...part.items.map((i) => i.note ?? i.why)]) expect(item.en && item.id).toBeTruthy();
        for (const item of part.items) expect(item.translation.id, item.text).toBeTruthy();
      }
    }
  });

  it('setiap soal bisa dijawab benar, dan soal perbaikan memang salah', () => {
    for (const content of Object.values(grammar)) {
      for (const question of buildGrammarQuiz([...content.practice.items, ...content.check.items])) {
        for (const answer of question.answers) expect(isAnswerRight(question, answer), answer).toBe(true);
        if (question.type === 'choice') {
          expect(new Set(question.options).size).toBe(3);
          expect(question.options).toContain(question.answers[0]);
        }
        if (question.type === 'fix') expect(isAnswerRight(question, question.text), question.text).toBe(false);
        else expect(question.text).toContain('____');
      }
    }
  });
});

describe('jawaban yang diketik', () => {
  it('menerima perbedaan yang bukan kesalahan grammar', () => {
    const right = [
      ['i didnt go out'.replace('didnt', "didn't"), 'I didn’t go out.'],
      ['  I  did not go out ', 'I didn’t go out.'],
      ['Yesterday, I watched TV!', 'Yesterday I watched TV.'],
      ['She’s lived here since 2020', 'She has lived here since 2020.'],
      ["If he'd studied harder, he'd have passed", 'If he had studied harder, he would have passed.'],
      ["We've met before", 'We have met before.'],
    ];
    for (const [typed, answer] of right) expect(isTypedAnswerRight(typed, [answer]), typed).toBe(true);
  });

  it('tetap menolak grammar yang salah', () => {
    const wrong = [
      ['I didn’t went out', 'I didn’t go out.'],
      ['If I would more money', 'If I had more money'],
      ['She have lived here', 'She has lived here'],
      ['', 'went'],
      ['wents', 'went'],
    ];
    for (const [typed, answer] of wrong) expect(isTypedAnswerRight(typed, [answer]), typed).toBe(false);
  });

  it('menerima seluruh kalimat untuk soal isian', () => {
    const question = { type: 'fill', text: 'I ____ (play) soccer yesterday.', answers: ['played'] };
    expect(isAnswerRight(question, 'played')).toBe(true);
    expect(isAnswerRight(question, 'I played soccer yesterday.')).toBe(true);
    expect(isAnswerRight(question, 'I play soccer yesterday.')).toBe(false);
  });
});

describe('materi listening', () => {
  it('lengkap, bisa dijawab benar, dan setiap soal detail punya baris jawaban', () => {
    expect(Object.keys(listening)).toEqual(units.filter((u) => u.skill === 'listening').map((u) => u.id));
    for (const { speakers, words, lines, gist, details } of Object.values(listening)) {
      expect([words.length, gist.length, details.length]).toEqual([8, 1, 5]);
      for (const word of words) expect(word.meaning.en && word.meaning.id).toBeTruthy();
      for (const line of lines) expect(speakers[line.speaker].name.id && line.translation.id, line.text).toBeTruthy();
      expect(new Set(lines.map((line) => line.text)).size).toBe(lines.length);
      expect([...new Set(lines.flatMap((line) => line.answers ?? []))].sort()).toEqual([1, 2, 3, 4, 5]);
      for (const question of [...gist, ...details]) {
        expect(question.translation.id && question.why.en && question.why.id).toBeTruthy();
        expect(question.options.map((option) => option.text)).toContain(question.answers[0]);
        expect(new Set(question.options.map((option) => option.text)).size).toBe(question.type === 'trueFalse' ? 2 : 3);
        for (const option of question.options) expect(option.meaning.id).toBeTruthy();
        // Kutipan di penjelasan harus benar-benar ada di audio.
        const script = lines.map((line) => line.text).join(' ').toLowerCase();
        for (const [, quote] of question.why.en.matchAll(/“([^”…]+)”/g)) expect(script, quote).toContain(quote.toLowerCase().replace(/[.,]$/, ''));
      }
    }
  });
});

describe('materi speaking', () => {
  it('lengkap, dan contoh jawabannya memenuhi jumlah kalimat minimal', () => {
    expect(Object.keys(speaking)).toEqual(units.filter((u) => u.skill === 'speaking').map((u) => u.id));
    for (const { prompt, task, seconds, minSentences, learn, sample, checks } of Object.values(speaking)) {
      expect([learn.items.length, checks.length]).toEqual([6, 3]);
      expect(prompt.translation.id && task.en && task.id && seconds >= 30).toBeTruthy();
      for (const line of [...learn.items, ...sample]) expect(line.translation.id, line.text).toBeTruthy();
      for (const check of checks) expect(check.question.en && check.question.id && check.tip.en && check.tip.id).toBeTruthy();
      expect(countSentences(sample.map((line) => line.text).join(' '))).toBeGreaterThanOrEqual(minSentences);
    }
  });

  it('menghitung kalimat dan menulis waktu', () => {
    expect(countSentences('I get up at 7.30 every day. Then I eat! OK. Do you?')).toBe(3);
    expect(countSentences('I get up\nI eat rice')).toBe(2);
    expect(countSentences('... . !')).toBe(0);
    expect([0, 9, 75, 120].map(formatTime)).toEqual(['0:00', '0:09', '1:15', '2:00']);
  });
});

describe('halaman progres', () => {
  const now = new Date('2026-12-25T10:00:00');
  const on = (day, hour = 9) => ({ skill: 'vocabulary', level: 'A2', step: 1, at: `2026-12-${day}T${String(hour).padStart(2, '0')}:00:00` });

  it('menghitung tujuh hari terakhir', () => {
    const week = getLastWeek([on(18), on(19), on(25), on(25, 8)], now);
    expect(week.map((day) => day.records.length)).toEqual([1, 0, 0, 0, 0, 0, 2]);
    expect(week[6].date.getDate()).toBe(25);
  });

  it('menghitung hari berturut-turut, dan hari ini yang kosong belum memutusnya', () => {
    expect(countStreak([on(23), on(24), on(25)], now)).toBe(3);
    expect(countStreak([on(23), on(24)], now)).toBe(2);
    expect(countStreak([on(22), on(23)], now)).toBe(0);
    expect(countStreak([], now)).toBe(0);
  });

  it('mengelompokkan riwayat per hari, terbaru di atas', () => {
    expect(groupByDay([on(24), on(25, 8), on(25, 9)]).map((day) => day.records.map((r) => r.at.slice(8, 13)))).toEqual([['25T09', '25T08'], ['24T09']]);
  });
});

describe('foto profil', () => {
  const clean = (avatar) => sanitizeData({ settings: { avatar } }).settings.avatar;
  it('hanya menerima avatar yang dikenal dan foto kecil', () => {
    expect(clean('cat')).toBe('cat');
    expect(clean('data:image/jpeg;base64,/9j/4AA=')).toBe('data:image/jpeg;base64,/9j/4AA=');
    for (const bad of ['https://contoh.com/a.jpg', 'data:text/html;base64,AAAA', 'data:image/svg+xml;base64,AAAA', `data:image/jpeg;base64,${'A'.repeat(60000)}`, 5, undefined]) expect(clean(bad)).toBeNull();
    expect(AVATAR_NAMES).toEqual(['initial', ...Object.keys(ANIMALS)]);
  });

  it('memotong foto menjadi persegi', () => {
    expect(getCrop(400, 200)).toEqual({ x: 100, y: 0, side: 200 });
    expect(getCrop(200, 400)).toEqual({ x: 0, y: 60, side: 200 });
  });
});
