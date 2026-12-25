// Tes akun. services/cloud.js diganti tiruan, jadi tidak ada data yang dikirim ke Supabase.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { AccountProvider } from '../context/AccountContext.jsx';
import { AppDataProvider } from '../context/AppDataContext.jsx';
import * as cloud from '../services/cloud.js';
import { STORAGE_KEY, createDefaultData, sanitizeData } from '../services/storage.js';
import { adoptGuestData, getFingerprint, mergeData } from '../utils/merge.js';

vi.mock('../services/cloud.js', () => ({
  isCloudEnabled: true,
  signInWithGoogle: vi.fn(),
  getCurrentUser: vi.fn(),
  onSignedOut: vi.fn(),
  signOut: vi.fn(),
  fetchLearningData: vi.fn(),
  saveLearningData: vi.fn(),
  deleteAccount: vi.fn(),
}));

const RANI = { id: 'rani', email: 'rani@example.com' };
const record = (step, minute) => ({ skill: 'vocabulary', level: 'A2', step, at: `2026-12-23T08:${String(minute).padStart(2, '0')}:00.000Z` });
function makeData({ settings, ...extra } = {}) {
  const data = createDefaultData();
  return { ...data, settings: { language: 'en', name: '', level: 'A2', goal: 3, avatar: null, onboarded: true, ...settings }, ...extra };
}

let database; // isi tabel tiruan: { idPengguna: data }
let isOffline;
beforeEach(() => {
  database = {};
  isOffline = false;
  const online = (action) => async (...args) => {
    if (isOffline) throw new Error('offline');
    return action(...args);
  };
  cloud.getCurrentUser.mockImplementation(online(() => RANI));
  cloud.onSignedOut.mockResolvedValue(() => {});
  cloud.signOut.mockReset().mockResolvedValue();
  cloud.signInWithGoogle.mockReset().mockResolvedValue();
  cloud.fetchLearningData.mockImplementation(online((id) => database[id] ?? null));
  cloud.saveLearningData.mockReset().mockImplementation(online((id, data) => { database[id] = structuredClone(data); }));
  cloud.deleteAccount.mockImplementation(online(() => { database = {}; }));
});

function openApp(path, data) {
  if (data) (data.owner ? window.localStorage : window.sessionStorage).setItem(STORAGE_KEY, JSON.stringify(data));
  render(<MemoryRouter initialEntries={[path]}><AppDataProvider><AccountProvider><App /></AccountProvider></AppDataProvider></MemoryRouter>);
}
const local = () => sanitizeData(JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? window.sessionStorage.getItem(STORAGE_KEY)));
const isKept = () => window.localStorage.getItem(STORAGE_KEY) !== null; // masih ada setelah browser ditutup
const steps = (data) => data.records.map((item) => item.step);
const click = (role, name) => userEvent.click(screen.getByRole(role, { name }));

describe('Masuk', () => {
  it('membuka Google dari halaman masuk, dan memberi tahu progres yang akan dibawa', async () => {
    openApp('/sign-in', makeData({ records: [record(1, 1), record(2, 2)] }));
    screen.getByText('The 2 finished steps in this tab will be added to your account.');
    await click('button', 'Continue with Google');
    expect(cloud.signInWithGoogle).toHaveBeenCalledOnce();
  });

  it('menggabungkan progres tanpa akun dengan progres di akun', async () => {
    database.rani = makeData({ settings: { name: 'Rani', level: 'B1' }, records: [record(1, 1)], favorites: ['ripe'] });
    openApp('/auth/callback', makeData({ records: [record(2, 5)], favorites: ['cash'] }));
    await screen.findByRole('heading', { level: 1, name: /Rani/ });
    expect(steps(local())).toEqual([1, 2]);
    expect(steps(database.rani)).toEqual([1, 2]);
    expect(database.rani.favorites).toEqual(['ripe', 'cash']);
    expect(database.rani.settings.level).toBe('B1');
    expect(local().owner).toBe('rani');
    expect(database.rani).not.toHaveProperty('owner');
  });

  it('pengguna baru lanjut ke onboarding', async () => {
    openApp('/auth/callback');
    await waitFor(() => expect(document.body.textContent).toMatch(/1 of 3|What should we call you|name/i));
    await waitFor(() => expect(local().owner).toBe('rani'));
  });

  it('kalau gagal, progres di browser tidak berubah', async () => {
    isOffline = true;
    const before = makeData({ records: [record(1, 1)] });
    openApp('/auth/callback', before);
    await screen.findByRole('heading', { name: 'We couldn’t sign you in' });
    expect(local()).toEqual(before);
  });

  it('data milik akun lain di browser ini tidak ikut tercampur', async () => {
    openApp('/auth/callback', makeData({ owner: 'orang-lain', settings: { name: 'Budi' }, records: [record(4, 1)] }));
    await waitFor(() => expect(local().owner).toBe('rani'));
    expect(local().records).toEqual([]);
    expect(database.rani.settings.name).toBe('');
  });
});

describe('Sinkronisasi', () => {
  it('mengirim langkah baru dan mengambil progres dari perangkat lain', async () => {
    database.rani = makeData({ records: [record(1, 1), record(2, 2)] });
    openApp('/learn/a2-vocabulary/1', makeData({ owner: 'rani', records: [record(1, 1)] }));
    await waitFor(() => expect(steps(local())).toEqual([1, 2]));
    await click('button', 'Continue: Example');
    await waitFor(() => expect(steps(database.rani)).toEqual([1, 2, 1]), { timeout: 3000 });
    const calls = cloud.saveLearningData.mock.calls.length;
    await act(() => new Promise((resolve) => { setTimeout(resolve, 1300); }));
    expect(cloud.saveLearningData).toHaveBeenCalledTimes(calls); // tidak mengirim terus-menerus
  });

  it('saat offline tetap tersimpan di browser, lalu terkirim setelah online', async () => {
    isOffline = true;
    openApp('/settings', makeData({ owner: 'rani', records: [record(1, 1)] }));
    await screen.findByText(/Progress is still in this browser|Your progress is still in this browser/);
    isOffline = false;
    act(() => { window.dispatchEvent(new Event('online')); });
    await waitFor(() => expect(steps(database.rani ?? { records: [] })).toEqual([1]));
    screen.getByText('rani@example.com');
  });

  it('memberi tahu kalau sesinya berakhir', async () => {
    cloud.getCurrentUser.mockResolvedValue(null);
    openApp('/settings', makeData({ owner: 'rani', records: [record(1, 1)] }));
    await screen.findByText(/You’ve been signed out/);
    screen.getByRole('link', { name: 'Sign in again' });
    expect(local().records).toHaveLength(1);
  });
});

describe('Keluar dan hapus akun', () => {
  it('keluar mengosongkan browser, tetapi data di akun tetap ada', async () => {
    openApp('/settings', makeData({ owner: 'rani', settings: { language: 'id' }, records: [record(1, 1)] }));
    await screen.findByText('rani@example.com');
    await click('button', 'Keluar');
    await screen.findByRole('link', { name: 'Mulai belajar' });
    expect(local()).toMatchObject({ owner: null, records: [], settings: { language: 'id', onboarded: false } });
    expect(steps(database.rani)).toEqual([1]);
    expect(cloud.signOut).toHaveBeenCalled();
  });

  it('bertanya dulu kalau ada progres yang belum terkirim', async () => {
    openApp('/settings', makeData({ owner: 'rani' }));
    await screen.findByText('Your progress is saved to your account.', { selector: '[role=status]' });
    isOffline = true;
    await click('button', /^B1/);
    await click('button', 'Sign out');
    await screen.findByRole('dialog', { name: 'Sign out without saving?' });
    expect(local().owner).toBe('rani');
    await click('button', 'Sign out anyway');
    await waitFor(() => expect(local().owner).toBeNull());
  });

  it('menghapus akun setelah konfirmasi, dan memberi tahu kalau gagal', async () => {
    openApp('/settings', makeData({ owner: 'rani', records: [record(1, 1)] }));
    await screen.findByText('rani@example.com');
    isOffline = true;
    await click('button', 'Delete my account');
    await userEvent.click(screen.getAllByRole('button', { name: 'Delete my account' }).at(-1));
    await screen.findByText(/We couldn’t delete your account/);
    expect(local().records).toHaveLength(1);
    isOffline = false;
    await click('button', 'Delete my account');
    await userEvent.click(screen.getAllByRole('button', { name: 'Delete my account' }).at(-1));
    await waitFor(() => expect(local().records).toEqual([]));
    expect(database).toEqual({});
  });
});

describe('penggabungan data', () => {
  it('progres yang sudah dihapus tidak muncul lagi dari perangkat lain', () => {
    const phone = makeData({ records: [record(1, 1), record(2, 9)] });
    const laptop = makeData({ clearedAt: '2026-12-23T08:05:00.000Z', changedAt: '2026-12-23T08:05:00.000Z' });
    expect(steps(mergeData(phone, laptop))).toEqual([2]);
    expect(steps(mergeData(laptop, phone))).toEqual([2]);
  });

  it('pengaturan mengikuti perubahan terbaru, dari perangkat mana pun', () => {
    const old = makeData({ settings: { goal: 1 }, favorites: ['a'], changedAt: '2026-12-23T08:00:00.000Z' });
    const fresh = makeData({ settings: { goal: 5 }, favorites: [], changedAt: '2026-12-23T09:00:00.000Z' });
    for (const merged of [mergeData(old, fresh), mergeData(fresh, old)]) {
      expect(merged.settings.goal).toBe(5);
      expect(merged.favorites).toEqual([]);
    }
  });

  it('hasilnya sama walaupun digabung berulang kali atau urutan JSON berubah', () => {
    const a = makeData({ records: [record(1, 1)] });
    const once = adoptGuestData(a, makeData({ records: [{ at: record(1, 1).at, step: 1, level: 'A2', skill: 'vocabulary' }] }), 'rani');
    expect(once.records).toHaveLength(1);
    expect(getFingerprint(mergeData(once, once))).toBe(getFingerprint(once));
  });
});

describe('tanpa akun', () => {
  it('progres hanya ada di tab ini, bertahan saat dimuat ulang, dan hilang saat tab ditutup', async () => {
    openApp('/learn/a2-vocabulary/1', makeData());
    await click('button', 'Continue: Example');
    expect(steps(local())).toEqual([1]);
    expect(isKept()).toBe(false);
    cleanup();
    openApp('/dashboard'); // dimuat ulang
    screen.getByRole('heading', { name: 'Your progress isn’t saved yet' });
    cleanup();
    window.sessionStorage.clear(); // tab ditutup
    openApp('/dashboard');
    screen.getByRole('link', { name: /^(Start learning|Mulai belajar)$/ });
  });

  it('setelah masuk, progres tab ini tersimpan permanen dan salinan tamunya dihapus', async () => {
    openApp('/auth/callback', makeData({ records: [record(1, 1)] }));
    await waitFor(() => expect(isKept()).toBe(true));
    expect(steps(database.rani)).toEqual([1]);
    expect(window.sessionStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(screen.queryByText('Your progress isn’t saved yet')).toBeNull();
  });

  it('progres lama tanpa akun dari versi sebelumnya masih terbaca dan bisa dibawa ke akun', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(makeData({ records: [record(1, 1), record(2, 2)] })));
    openApp('/sign-in');
    screen.getByText('The 2 finished steps in this tab will be added to your account.');
  });

  it('keluar tidak meninggalkan data akun di browser', async () => {
    openApp('/settings', makeData({ owner: 'rani', records: [record(1, 1)] }));
    await screen.findByText('rani@example.com');
    await click('button', 'Sign out');
    await waitFor(() => expect(isKept()).toBe(false));
    expect(local().records).toEqual([]);
  });

  it('aplikasi tidak menghubungi Supabase sama sekali', async () => {
    cloud.getCurrentUser.mockClear();
    openApp('/learn/a2-vocabulary/1', makeData());
    await click('button', 'Continue: Example');
    cleanup();
    expect(cloud.getCurrentUser).not.toHaveBeenCalled();
    expect(cloud.fetchLearningData).not.toHaveBeenCalled();
    expect(cloud.saveLearningData).not.toHaveBeenCalled();
  });
});

describe('Kebijakan privasi', () => {
  it('bisa dibuka siapa saja, dan ada di halaman masuk', async () => {
    openApp('/sign-in');
    await userEvent.click(screen.getByRole('link', { name: /^(Privacy policy|Kebijakan privasi)$/ }));
    screen.getByRole('heading', { level: 1, name: /^(Privacy policy|Kebijakan privasi)$/ });
  });

  it('pengguna baru yang masuk diberi tahu namanya disimpan di akun', async () => {
    openApp('/onboarding/name', { ...makeData({ settings: { onboarded: false, level: null } }), owner: 'rani' });
    await screen.findByText(/saved to your account/);
  });
});
