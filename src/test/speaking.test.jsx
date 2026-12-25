// Tes alur modul Speaking: timer, menulis jawaban, dan memeriksa sendiri.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { AccountProvider } from '../context/AccountContext.jsx';
import { AppDataProvider } from '../context/AppDataContext.jsx';
import { STORAGE_KEY, createDefaultData } from '../services/storage.js';

const step = (number) => ({ skill: 'speaking', level: 'A2', step: number, at: new Date().toISOString() });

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
afterEach(() => vi.useRealTimers());

describe('Modul Speaking', () => {
  it('bisa diselesaikan dengan menulis jawaban', async () => {
    openApp('/learn/a2-speaking', { language: 'id' });
    await click('link', 'Mulai unit');
    heading('Kalimat untuk menceritakan pagimu');
    await click('button', 'Lanjut: Contoh');
    screen.getByText(/naik bus ke kampus/);
    await click('button', 'Lanjut: Latihan');

    heading('What do you usually do in the morning?');
    await click('button', 'Tulis jawaban saja');
    const next = screen.getByRole('button', { name: 'Periksa jawaban saya' });
    await userEvent.type(screen.getByRole('textbox', { name: 'Jawabanmu' }), 'I get up at six. I eat rice.');
    screen.getByText('2 dari 3 kalimat');
    expect(next.disabled).toBe(true);
    await userEvent.type(screen.getByRole('textbox'), ' Then I go to campus.');
    await userEvent.click(next);

    heading('Periksa jawabanmu sendiri');
    screen.getByText('I get up at six. I eat rice. Then I go to campus.');
    screen.getByText('Apakah tulisanmu mudah dipahami?');
    await click('checkbox', /present simple/);
    screen.getByText('1 dari 4 poin dicentang');
    await click('button', 'Simpan dan selesai');
    expect(document.activeElement).toBe(heading('Unit berbicara selesai'));
    screen.getByText(/bukan skor pelafalan/);
    expect(screen.getAllByRole('listitem').filter((item) => item.querySelector('strong'))).toHaveLength(3);

    // Jawaban tidak ikut disimpan, dan tidak ada nilai.
    expect(saved().records.map((r) => [r.step, r.score])).toEqual([[1, undefined], [2, undefined], [3, undefined], [4, undefined]]);
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toContain('campus');

    // Kembali untuk memperbaiki: teksnya masih ada.
    await click('button', 'Jawab lagi');
    expect(screen.getByRole('textbox').value).toContain('campus');
  });

  it('timer berjalan, bisa dihentikan, diulang, dan berhenti sendiri', () => {
    vi.useFakeTimers();
    openApp('/learn/a2-speaking/3', { records: [step(1), step(2)] });
    const press = (name) => fireEvent.click(screen.getByRole('button', { name }));
    const time = () => screen.getByRole('timer').textContent;
    expect(time()).toBe('1:00');
    press('Start speaking');
    act(() => vi.advanceTimersByTime(10000));
    expect(time()).toBe('0:50');
    press('I’m finished');
    act(() => vi.advanceTimersByTime(5000));
    expect(time()).toBe('0:10');
    screen.getByText('The time you used');
    press('Try again');
    act(() => vi.advanceTimersByTime(61000));
    screen.getByText(/Time’s up/);
    expect(saved().records).toHaveLength(2); // belum dicatat sampai pengguna lanjut
    press('Check my answer');
    screen.getByText('Did you speak clearly?');
    expect(saved().records).toHaveLength(3);
  });
});
