// Tes alur belajar kosakata dari awal sampai hasil kuis.
import { describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { vocabulary } from '../data/vocabulary/index.js';
import { AppDataProvider } from '../context/AppDataContext.jsx';
import { STORAGE_KEY, createDefaultData } from '../services/storage.js';

const WORDS = vocabulary['a2-vocabulary'];
const step = (number, extra) => ({ skill: 'vocabulary', level: 'A2', step: number, at: new Date().toISOString(), ...extra });

function openApp(path, { records = [], language = 'en' } = {}) {
  const data = createDefaultData();
  data.settings = { language, name: 'Rani', level: 'A2', goal: 3, onboarded: true };
  data.records = records;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  render(<MemoryRouter initialEntries={[path]}><AppDataProvider><App /></AppDataProvider></MemoryRouter>);
}

const saved = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY));
const click = (role, name) => userEvent.click(screen.getByRole(role, { name }));
const heading = (name) => screen.getByRole('heading', { level: 1, name });

// Menjawab seluruh kuis. wrongCount = jumlah soal pertama yang sengaja dijawab salah.
async function answerQuiz(wrongCount, language = 'en') {
  for (let i = 0; i < WORDS.length; i += 1) {
    const meaning = document.querySelector('.question').textContent;
    const word = WORDS.find((item) => item.meaning[language] === meaning).word;
    const radios = screen.getAllByRole('radio');
    const isKey = (radio) => radio.closest('label').querySelector('[lang=en]').textContent === word;
    await userEvent.click(radios.find((radio) => isKey(radio) === i >= wrongCount));
    await userEvent.click(document.querySelector('button[type=submit]'));
    screen.getByText(i < wrongCount ? /^(Not quite|Belum tepat)\.$/ : /^(Correct|Benar)\.$/);
    await userEvent.click(document.querySelector('button[type=submit]'));
  }
}

describe('Modul Vocabulary', () => {
  it('bisa diselesaikan dari dashboard sampai hasil kuis', async () => {
    openApp('/dashboard');
    await click('link', 'Start with this unit');
    heading('Food and shopping');
    await click('link', 'Start unit');
    expect(screen.getAllByRole('button', { name: /^Listen: / })).toHaveLength(12);
    await click('button', 'Continue: Example');
    screen.getByText('Can I have the receipt, please?');
    await click('button', 'Continue: Practice');
    expect(saved().records.map((r) => r.step)).toEqual([1, 2]);

    for (let i = 0; i < 12; i += 1) {
      await click('button', 'Show meaning');
      if (i === 0) await click('button', 'Favorite word: receipt');
      await click('button', i < 2 ? 'Still learning' : 'I know this');
    }
    heading('You knew 10 of 12 words');
    expect(saved().favorites).toEqual(['receipt']);
    await click('button', 'Review these words');
    screen.getByText('Card 1 of 2');
    for (let i = 0; i < 2; i += 1) {
      await click('button', 'Show meaning');
      await click('button', 'I know this');
    }
    expect(saved().records.map((r) => r.step)).toEqual([1, 2, 3]); // ulangan sebagian tidak dicatat
    await click('button', 'Continue: Check');

    await answerQuiz(2);
    heading('10 of 12 correct');
    expect(document.activeElement).toBe(heading('10 of 12 correct'));
    expect(saved().records.at(-1)).toMatchObject({ step: 4, score: { correct: 10, total: 12 } });
    expect(screen.getAllByText('Correct answer:')).toHaveLength(2);
    await click('button', 'All (12)');
    expect(screen.getAllByText('Your answer:')).toHaveLength(12);

    await click('link', 'Back to learning path');
    screen.getByText('4 of 16 steps done');
    await click('link', 'Repeat: Food and shopping');
    screen.getByText('Last result: 10 of 12 correct.');
  }, 20000);

  it('menyarankan belajar lagi kalau nilainya rendah, dan menampilkan nilai sebelumnya', async () => {
    openApp('/learn/a2-vocabulary/4', { language: 'id', records: [step(1), step(2), step(3), step(4, { score: { correct: 9, total: 12 } })] });
    await answerQuiz(6, 'id');
    heading('6 dari 12 benar');
    screen.getByText(/Percobaan sebelumnya: 9 dari 12\./);
    await click('button', 'Pelajari lagi');
    heading('12 kata: Makanan dan belanja');
  }, 20000);

  it('arti pilihan baru muncul setelah jawaban diperiksa', async () => {
    openApp('/learn/a2-vocabulary/4', { language: 'id', records: [step(1), step(2), step(3)] });
    expect(document.querySelectorAll('.option .translation')).toHaveLength(0);
    await userEvent.click(screen.getAllByRole('radio')[0]);
    await click('button', 'Periksa jawaban');
    expect(document.querySelectorAll('.option .translation')).toHaveLength(4);
  });

  it('tidak bisa melompati langkah lewat alamat', () => {
    openApp('/learn/a2-vocabulary/4', { records: [step(1)] });
    heading('Food and shopping');
    screen.getByRole('link', { name: 'Continue: Example' });
  });

  it('memberi tahu kalau suara tidak tersedia', async () => {
    openApp('/learn/a2-vocabulary/1');
    await click('button', 'Listen: receipt');
    screen.getByText('Audio isn’t available in this browser.');
  });

  it('membacakan kata kalau suara tersedia', async () => {
    const synth = { speak: vi.fn(), cancel: vi.fn() };
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
    openApp('/learn/a2-vocabulary/1');
    await click('button', 'Listen: receipt');
    expect(synth.speak.mock.calls[0][0]).toMatchObject({ text: 'receipt', lang: 'en-US' });
    cleanup();
    vi.unstubAllGlobals();
  });
});

describe('Learning path', () => {
  it('melihat level lain tidak mengubah level sendiri, kecuali diminta', async () => {
    openApp('/learn');
    await click('button', /^B1/);
    screen.getByRole('heading', { name: 'B1 units' });
    screen.getByRole('link', { name: 'Start: Work and study' });
    expect(screen.getAllByText('Coming soon')).toHaveLength(1);
    expect(saved().settings.level).toBe('A2');
    await click('button', 'Make B1 my level');
    expect(saved().settings.level).toBe('B1');
    screen.getByRole('heading', { name: 'Your B1 units' });
  });

  it('menjelaskan unit yang belum dibuka dan alamat yang salah', () => {
    openApp('/learn/a2-speaking');
    heading('This unit isn’t open yet');
    cleanup();
    openApp('/learn/tidak-ada');
    heading('Page not found');
    expect(within(screen.getByRole('main')).getByRole('link', { name: 'Learning path' })).toBeTruthy();
  });

  it('dashboard memberi tahu kalau semua unit yang tersedia selesai', () => {
    openApp('/dashboard', { records: [1, 2, 3, 4].flatMap((n) => [step(n), step(n, { skill: 'grammar' }), step(n, { skill: 'listening' })]) });
    screen.getByText('You’ve finished every A2 unit that’s open');
  });
});
