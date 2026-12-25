// Tes alur: mencoba aplikasi seperti pengguna (klik, ketik, muat ulang).
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { AccountProvider } from '../context/AccountContext.jsx';
import { AppDataProvider } from '../context/AppDataContext.jsx';
import { STORAGE_KEY, createDefaultData } from '../services/storage.js';

function openApp(path = '/') {
  render(
    <MemoryRouter initialEntries={[path]}>
      <AppDataProvider><AccountProvider><App /></AccountProvider></AppDataProvider>
    </MemoryRouter>,
  );
}

function seed({ settings = {}, records = [] } = {}) {
  const data = createDefaultData();
  data.settings = { language: 'en', name: 'Rani', level: 'A2', goal: 3, onboarded: true, ...settings };
  data.records = records;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const saved = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY));
const click = (role, name) => userEvent.click(screen.getByRole(role, { name }));
const heading = (name) => screen.getByRole('heading', { level: 1, name });

afterEach(() => vi.restoreAllMocks());

describe('Welcome dan onboarding', () => {
  it('menjalankan alur lengkap dan tetap tersimpan setelah dimuat ulang', async () => {
    openApp();
    await click('link', 'Start learning');
    await userEvent.type(screen.getByLabelText('What should we call you?'), '  Zahra ');
    await click('button', 'Continue');

    // Level wajib dipilih.
    await click('button', 'Continue');
    expect(screen.getByRole('alert').textContent).toBe('Choose one sentence to continue.');
    await userEvent.click(screen.getByRole('radio', { name: /Last weekend/ }));
    expect(screen.queryByRole('alert')).toBeNull();
    await click('button', 'Continue');

    await click('button', '5 activities a day');
    await click('button', 'Go to my dashboard');
    heading('Welcome, Zahra');
    expect(saved().settings).toEqual({ language: 'en', name: 'Zahra', level: 'A2', goal: 5, avatar: null, onboarded: true });

    cleanup();
    openApp();
    heading('Welcome, Zahra');
    screen.getByText('of 5 activities');
  });

  it('nama boleh kosong', async () => {
    openApp('/onboarding/name');
    await click('button', 'Continue');
    await userEvent.click(screen.getByRole('radio', { name: /My name is Rani/ }));
    await click('button', 'Continue');
    await click('button', 'Go to my dashboard');
    heading('Welcome');
  });

  it('tidak bisa melompati langkah lewat alamat', () => {
    openApp('/onboarding/goal');
    heading('Which sentence can you understand easily?');
    cleanup();
    openApp('/dashboard');
    heading('Learn English with structure');
  });

  it('mengganti bahasa dan memeriksa soal contoh', async () => {
    openApp();
    await click('button', 'Bahasa Indonesia');
    heading('Belajar bahasa Inggris dengan arah yang jelas');
    screen.getByText('Dia pergi ke kampus naik bus setiap hari.');
    expect(screen.getByRole('button', { name: 'Periksa jawaban' }).disabled).toBe(true);
    await userEvent.click(screen.getByRole('radio', { name: 'go' }));
    await click('button', 'Periksa jawaban');
    screen.getByText('Belum tepat.');
    await userEvent.click(screen.getByRole('radio', { name: /^goes/ }));
    await click('button', 'Periksa jawaban');
    screen.getByText('Benar.');
    expect(saved().settings.language).toBe('id');
    expect(document.documentElement.lang).toBe('id');
  });
});

describe('Dashboard', () => {
  it('menghitung angka dari catatan latihan', () => {
    const at = new Date().toISOString();
    // Langkah 1 diulang: aktivitasnya bertambah, langkah selesainya tidak.
    seed({ records: [1, 2, 3, 4, 1].map((step) => ({ skill: 'vocabulary', level: 'A2', step, at })) });
    openApp('/dashboard');
    screen.getByText('4 of 16 steps done');
    screen.getByText('Completed');
    expect(document.querySelector('.big-number').textContent).toBe('5');
    screen.getByText('Goal reached. Anything more today is a bonus.');
  });
});

describe('Settings', () => {
  it('menyimpan semua perubahan', async () => {
    seed();
    openApp('/settings');
    await click('button', 'B1, Intermediate');
    await click('button', '1 activity a day');
    const name = screen.getByLabelText('Your name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Zahra{Enter}');
    expect(screen.getByText('Saved')).toBeTruthy();
    await click('button', 'Bahasa Indonesia');
    heading('Profil & pengaturan');
    screen.getByText('Tersimpan');
    expect(saved().settings).toMatchObject({ level: 'B1', goal: 1, name: 'Zahra', language: 'id' });
  });

  it('menghapus progres hanya setelah dikonfirmasi', async () => {
    seed({ records: [{ skill: 'grammar', level: 'A2', step: 1, at: new Date().toISOString() }] });
    openApp('/settings');
    screen.getByText('1 finished step is saved.');
    await click('button', 'Delete my progress');
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Keep my progress' }));
    expect(saved().records).toHaveLength(1);

    await click('button', 'Delete my progress');
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete progress' }));
    expect(saved().records).toEqual([]);
    expect(saved().settings.name).toBe('Rani');
    expect(screen.getByRole('button', { name: 'Delete my progress' }).disabled).toBe(true);
  });

  it('memberi tahu kalau penyimpanan gagal, lalu bisa dicoba lagi', async () => {
    seed();
    openApp('/settings');
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('full'); });
    await click('button', 'C1, Advanced');
    screen.getByText('Your changes aren’t being saved');
    expect(screen.queryByText('Saved')).toBeNull();
    setItem.mockRestore();
    await click('button', 'Try saving again');
    expect(screen.queryByText('Your changes aren’t being saved')).toBeNull();
    expect(saved().settings.level).toBe('C1');
  });
});

describe('Keadaan lain', () => {
  it('menjelaskan kalau data lama rusak', async () => {
    window.localStorage.setItem(STORAGE_KEY, 'bukan json');
    openApp();
    screen.getByText('We couldn’t read your saved progress');
    await click('button', 'Got it');
    expect(screen.queryByText('We couldn’t read your saved progress')).toBeNull();
  });

  it('menampilkan halaman untuk alamat yang salah', () => {
    openApp('/tidak-ada');
    heading('Page not found');
  });
});
