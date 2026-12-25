// Tes foto profil, halaman Progres saya, kata favorit, dan nama pembuat.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { AccountProvider } from '../context/AccountContext.jsx';
import { AppDataProvider } from '../context/AppDataContext.jsx';
import { STORAGE_KEY, createDefaultData } from '../services/storage.js';

vi.mock('../utils/image.js', async (original) => ({ ...(await original()), makeAvatar: vi.fn() }));
const { makeAvatar } = await import('../utils/image.js');
afterEach(() => makeAvatar.mockReset());

const daysAgo = (count, step, extra) => {
  const now = new Date();
  return { skill: 'vocabulary', level: 'A2', step, at: new Date(now.getFullYear(), now.getMonth(), now.getDate() - count, 0, step).toISOString(), ...extra };
};
function openApp(path, changes = {}) {
  const data = createDefaultData();
  data.settings = { ...data.settings, language: 'en', name: 'Rani', level: 'A2', onboarded: true };
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...data, ...changes }));
  render(<MemoryRouter initialEntries={[path]}><AppDataProvider><AccountProvider><App /></AccountProvider></AppDataProvider></MemoryRouter>);
}
const saved = () => JSON.parse(window.localStorage.getItem(STORAGE_KEY));
const click = (role, name) => userEvent.click(screen.getByRole(role, { name }));

describe('Foto profil', () => {
  it('memilih karakter, mengunggah foto, dan kembali ke huruf awal', async () => {
    openApp('/settings');
    expect(screen.getByRole('button', { name: 'Initial' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.queryByRole('button', { name: 'Google photo' })).toBeNull(); // belum masuk, jadi tidak ada
    await click('button', 'Penguin');
    expect(saved().settings.avatar).toBe('penguin');
    makeAvatar.mockResolvedValue('data:image/jpeg;base64,/9j/4AAQ');
    await userEvent.upload(screen.getByLabelText('Upload a photo', { selector: 'input' }), new File(['x'], 'saya.jpg', { type: 'image/jpeg' }));
    await screen.findByText('Saved');
    expect(saved().settings.avatar).toBe('data:image/jpeg;base64,/9j/4AAQ');
    expect(document.querySelector('.avatar-row img').src).toContain('/9j/4AAQ');
    await click('button', 'Initial');
    expect(document.querySelector('.avatar-row .avatar').textContent).toBe('R');
  });

  it('memberi tahu kalau fotonya tidak bisa dibuka, dan foto lama tetap dipakai', async () => {
    openApp('/settings', { settings: { ...createDefaultData().settings, language: 'en', level: 'A2', onboarded: true, avatar: 'cat' } });
    makeAvatar.mockRejectedValue(new Error('rusak'));
    fireEvent.change(screen.getByLabelText('Upload a photo', { selector: 'input' }), { target: { files: [new File(['x'], 'a.heic')] } });
    await screen.findByText(/We couldn’t open that photo/);
    expect(saved().settings.avatar).toBe('cat');
  });
});

describe('Progres saya', () => {
  it('semua angka berasal dari catatan latihan', async () => {
    openApp('/progress', { records: [daysAgo(8, 1), daysAgo(1, 2), daysAgo(0, 3), daysAgo(0, 4, { score: { correct: 9, total: 12 } })] });
    screen.getByText('4 of 16');
    screen.getByText('1 of 4');
    screen.getByText('2 days');
    screen.getByText('Last result: 9 of 12 correct.');
    screen.getByText('Today: 2 steps.');
    await click('button', 'Yesterday: 1 step');
    screen.getByText('Yesterday: 1 step.');
    expect(screen.getAllByRole('heading', { level: 4 })).toHaveLength(4);
  });

  it('pengguna baru melihat ajakan mulai, bukan diagram kosong', () => {
    openApp('/progress');
    screen.getByRole('heading', { name: 'Your progress starts with one step' });
    expect(screen.queryByText('Last 7 days')).toBeNull();
  });
});

describe('Kata favorit', () => {
  it('menampilkan kata berbintang, dan salah tekan bisa dibatalkan', async () => {
    openApp('/progress', { favorites: ['receipt', 'deadline'] });
    await click('link', /Favorite words/);
    expect(screen.getAllByRole('heading', { level: 2 }).map((item) => item.textContent)).toEqual(['receipt noun, A2', 'deadline noun, B1']);
    const star = screen.getByRole('button', { name: 'Favorite word: receipt' });
    await userEvent.click(star);
    expect(saved().favorites).toEqual(['deadline']);
    await userEvent.click(star);
    expect(saved().favorites).toEqual(['deadline', 'receipt']);
  });
});

describe('Nama pembuat', () => {
  it('ada di halaman utama, tetapi tidak saat latihan', async () => {
    openApp('/learn/a2-vocabulary');
    within(screen.getByRole('main')).getByText('© 2026 Zahra Ramadhani Putri');
    await click('link', 'Start unit');
    expect(screen.queryByText(/Zahra Ramadhani Putri/)).toBeNull();
  });
});
