// Tes alur modul Grammar dari halaman unit sampai hasil akhir.
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { grammar } from '../data/grammar/index.js';
import { AccountProvider } from '../context/AccountContext.jsx';
import { AppDataProvider } from '../context/AppDataContext.jsx';
import { STORAGE_KEY, createDefaultData } from '../services/storage.js';

const CONTENT = grammar['a2-grammar'];
const step = (number, extra) => ({ skill: 'grammar', level: 'A2', step: number, at: new Date().toISOString(), ...extra });

function openApp(path, { records = [], language = 'en' } = {}) {
  const data = createDefaultData();
  data.settings = { language, name: '', level: 'A2', goal: 3, onboarded: true };
  data.records = records;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  render(<MemoryRouter initialEntries={[path]}><AppDataProvider><AccountProvider><App /></AccountProvider></AppDataProvider></MemoryRouter>);
}

const saved = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY));
const click = (role, name) => userEvent.click(screen.getByRole(role, { name }));
const heading = (name) => screen.getByRole('heading', { level: 1, name });

// Menjawab semua soal hanya dengan keyboard untuk soal ketik. wrongCount = jumlah soal pertama yang dijawab salah.
async function answer(questions, wrongCount) {
  for (const [index, question] of questions.entries()) {
    const isWrong = index < wrongCount;
    if (question.type === 'choice') {
      const text = isWrong ? question.options.find((option) => option !== question.answers[0]) : question.answers[0];
      await userEvent.click(screen.getByRole('radio', { name: text }));
      await userEvent.click(document.querySelector('button[type=submit]'));
      await userEvent.click(document.querySelector('button[type=submit]'));
    } else {
      await userEvent.type(screen.getByRole('textbox'), `${isWrong ? 'salah' : question.answers[0]}{Enter}{Enter}`);
    }
  }
}

describe('Modul Grammar', () => {
  it('bisa diselesaikan dari halaman unit sampai hasil akhir', async () => {
    openApp('/learn/a2-grammar');
    await click('link', 'Start unit');
    heading('How the past simple works');
    screen.getByText('Regular verb: add -ed.');
    await click('button', 'Continue: Example');
    heading('A weekend in six sentences');
    await click('button', 'Continue: Practice');

    await answer(CONTENT.practice.items, 1);
    heading('4 of 5 correct');
    expect(saved().records.at(-1)).not.toHaveProperty('score'); // latihan tidak menyimpan nilai
    await click('button', 'Continue: Check');

    await answer(CONTENT.check.items, 0);
    heading('5 of 5 correct');
    expect(saved().records.map((r) => r.step)).toEqual([1, 2, 3, 4]);
    expect(saved().records.at(-1).score).toEqual({ correct: 5, total: 5 });
  }, 20000);

  it('menunjukkan jawaban benar, alasan, dan saran belajar lagi', async () => {
    openApp('/learn/a2-grammar/4', { language: 'id', records: [step(1), step(2), step(3)] });
    screen.getByText('Dia pergi ke Bandung.');
    expect(screen.getByRole('button', { name: 'Periksa jawaban' }).disabled).toBe(true);
    await userEvent.type(screen.getByRole('textbox', { name: 'Ketik jawabanmu' }), 'He goes to Bandung');
    await click('button', 'Periksa jawaban');
    screen.getByText('He went to Bandung.');
    screen.getByText('Go tidak beraturan: go, went.');
    await click('button', 'Soal berikutnya');
    await answer(CONTENT.check.items.slice(1), 2);
    heading('2 dari 5 benar');
    await click('button', 'Pelajari lagi');
    heading('Cara kerja past simple');
  }, 20000);

  it('dashboard mengarahkan ke Grammar setelah Vocabulary selesai', () => {
    openApp('/dashboard', { records: [1, 2, 3, 4].map((n) => step(n, { skill: 'vocabulary' })) });
    expect(screen.getByRole('link', { name: 'Start with this unit' }).getAttribute('href')).toBe('/learn/a2-grammar');
  });
});
