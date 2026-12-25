// Tes alur modul Listening. Suara browser diganti tiruan, karena jsdom tidak bisa berbicara.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { listening } from '../data/listening/index.js';
import { AccountProvider } from '../context/AccountContext.jsx';
import { AppDataProvider } from '../context/AppDataContext.jsx';
import { STORAGE_KEY, createDefaultData } from '../services/storage.js';

const CONTENT = listening['a2-listening'];
const step = (number) => ({ skill: 'listening', level: 'A2', step: number, at: new Date().toISOString() });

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

async function answer(questions, wrongCount = 0) {
  for (const [index, question] of questions.entries()) {
    const wrong = question.options.find((option) => option.text !== question.answers[0]).text;
    await userEvent.click(screen.getByRole('radio', { name: index < wrongCount ? wrong : question.answers[0] }));
    await userEvent.click(document.querySelector('button[type=submit]'));
    await userEvent.click(document.querySelector('button[type=submit]'));
  }
}

let synth;
beforeEach(() => {
  synth = { speak: vi.fn(), cancel: vi.fn(), getVoices: () => [{ name: 'Microsoft Zira', lang: 'en-US' }] };
  vi.stubGlobal('speechSynthesis', synth);
  vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(text) { this.text = text; } });
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
const spoken = () => synth.speak.mock.calls.map(([utterance]) => utterance);

describe('Modul Listening', () => {
  it('bisa diselesaikan dari halaman unit sampai transkrip', async () => {
    openApp('/learn/a2-listening', { language: 'id' });
    expect(screen.queryByText('That’s seven dollars.')).toBeNull();
    await click('link', 'Mulai unit');
    heading('Kata yang akan kamu dengar');
    await click('button', 'Lanjut: Contoh');

    heading('Dengarkan gagasan utamanya');
    await answer(CONTENT.gist);
    heading('Dengarkan detailnya'); // satu soal langsung lanjut tanpa halaman hasil
    expect(screen.queryByText('Totalnya tujuh dolar.')).toBeNull(); // terjemahan belum boleh muncul
    await answer(CONTENT.details, 1);
    heading('4 dari 5 benar');
    await click('button', 'Lanjut: Cek');

    heading('Baca yang tadi kamu dengar');
    screen.getByText('Totalnya tujuh dolar.');
    screen.getByText('Jawaban soal 4');
    await click('button', 'Selesaikan unit');
    expect(document.activeElement).toBe(heading('Unit menyimak selesai'));
    screen.getByText(/Hasil terakhir: 4 dari 5 benar\./);
    expect(saved().records.map((r) => [r.step, r.score])).toEqual([[1, undefined], [2, undefined], [3, { correct: 4, total: 5 }], [4, undefined]]);
  }, 20000);

  it('membacakan semua baris berurutan dan bisa dihentikan', async () => {
    openApp('/learn/a2-listening/2', { records: [step(1)] });
    await click('button', 'Play audio');
    expect(spoken().map((u) => u.text)).toEqual(CONTENT.lines.map((line) => line.text));
    expect(spoken()[1].voice.name).toBe('Microsoft Zira'); // Maya
    expect(spoken()[0].pitch).toBe(0.8); // suara pria tidak ada, jadi nadanya dibedakan
    act(() => spoken()[2].onstart());
    screen.getByText('Line 3 of 10');
    await click('button', 'Stop');
    screen.getByText('10 lines');
    act(() => spoken()[3].onstart()); // kejadian dari pemutaran lama tidak dihitung
    screen.getByText('10 lines');
    await click('button', 'Play audio');
    act(() => spoken().at(-1).onend());
    screen.getByRole('button', { name: 'Play audio' });
  });

  it('menampilkan teks kalau suara gagal, lalu bisa dicoba lagi', async () => {
    openApp('/learn/a2-listening/3', { records: [step(1), step(2)], language: 'id' });
    await click('button', 'Putar audio');
    act(() => spoken()[0].onerror({ error: 'synthesis-failed' }));
    screen.getByText('Audio tidak tersedia di browser ini');
    screen.getByText('That’s seven dollars.');
    expect(screen.queryByText('Totalnya tujuh dolar.')).toBeNull();
    await click('button', 'Coba audio lagi');
    screen.getByRole('button', { name: 'Berhenti' });
  });

  it('bisa memilih membaca, dan suara berhenti saat pindah halaman', async () => {
    openApp('/learn/a2-listening/3', { records: [step(1), step(2)] });
    await click('button', 'Read the text instead');
    screen.getByText('To go, please.');
    await click('button', 'Back to audio');
    await click('button', 'Play audio');
    synth.cancel.mockClear();
    await click('link', 'Dashboard');
    expect(synth.cancel).toHaveBeenCalled();
  });
});
