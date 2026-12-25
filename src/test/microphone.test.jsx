// Tes rekaman dan dikte. Mikrofon dan pengenal suaranya tiruan.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { AccountProvider } from '../context/AccountContext.jsx';
import { AppDataProvider } from '../context/AppDataContext.jsx';
import { STORAGE_KEY, createDefaultData } from '../services/storage.js';
import { addSentence, countSentences } from '../utils/speaking.js';

const track = { stop: vi.fn() };
let getUserMedia;
let recorder;
class FakeRecorder {
  constructor() { recorder = this; this.state = 'inactive'; this.mimeType = 'audio/webm'; }
  start() { this.state = 'recording'; }
  stop() {
    this.state = 'inactive';
    queueMicrotask(() => act(() => { this.ondataavailable({ data: new Blob(['suara']) }); this.onstop(); }));
  }
}

function openStep3() {
  const data = createDefaultData();
  data.settings = { ...data.settings, language: 'en', level: 'A2', onboarded: true };
  data.records = [1, 2].map((step) => ({ skill: 'speaking', level: 'A2', step, at: new Date().toISOString() }));
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return render(<MemoryRouter initialEntries={['/learn/a2-speaking/3']}><AppDataProvider><AccountProvider><App /></AccountProvider></AppDataProvider></MemoryRouter>);
}
const click = (name) => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  track.stop.mockClear();
  getUserMedia = vi.fn(async () => ({ getTracks: () => [track] }));
  Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia } });
  window.MediaRecorder = FakeRecorder;
  let count = 0;
  URL.createObjectURL = vi.fn(() => `blob:${(count += 1)}`);
  URL.revokeObjectURL = vi.fn();
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(async function play() { this.dispatchEvent(new Event('play')); });
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(function pause() { this.dispatchEvent(new Event('pause')); });
});
afterEach(() => {
  delete navigator.mediaDevices;
  delete window.MediaRecorder;
  delete window.SpeechRecognition;
  vi.restoreAllMocks();
});

describe('Rekam jawaban', () => {
  it('merekam, memutar, merekam ulang, dan membawa rekamannya ke langkah periksa', async () => {
    const { unmount } = openStep3();
    expect(getUserMedia).not.toHaveBeenCalled(); // tidak meminta mikrofon sebelum tombolnya ditekan
    await click('Record my answer');
    screen.getByText(/^Recording\./);
    await click('I’m finished');
    await userEvent.click(await screen.findByRole('button', { name: /Play recording/ }));
    expect(track.stop).toHaveBeenCalled(); // mikrofon dimatikan
    await click(/Stop/);
    screen.getByRole('button', { name: /Play recording/ });

    await click('Try again');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:1');
    await click('I’m finished');
    await screen.findByRole('button', { name: /Play recording/ });
    await click('Check my answer');
    screen.getByText(/Listen to yourself first/);
    expect(document.querySelector('audio').getAttribute('src')).toBe('blob:2');
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toContain('blob');
    unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:2');
  });

  it('kalau izin ditolak, pengguna diberi tahu dan tetap bisa bicara tanpa rekaman', async () => {
    getUserMedia.mockRejectedValue(new DOMException('x', 'NotAllowedError'));
    openStep3();
    await click('Record my answer');
    expect((await screen.findByRole('alert')).textContent).toMatch(/microphone is blocked/);
    expect(screen.getByRole('timer').textContent).toBe('1:00'); // timer belum berjalan
    await click('Speak without recording');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'I’m finished' }));
    await click('I’m finished');
    expect(screen.queryByRole('button', { name: /Play recording/ })).toBeNull();
    await click('Try again'); // boleh berubah pikiran
    screen.getByRole('button', { name: 'Record my answer' });
    await click('Speak without recording');
    await click('I’m finished');
    await click('Check my answer');
    expect(document.querySelector('audio')).toBeNull();
  });

  it('mikrofon mati saat pengguna keluar, termasuk kalau izinnya baru diberikan setelah itu', async () => {
    const first = openStep3();
    await click('Record my answer');
    first.unmount();
    expect(recorder.state).toBe('inactive');
    expect(track.stop).toHaveBeenCalled();
    track.stop.mockClear();

    let allow;
    getUserMedia.mockReturnValue(new Promise((resolve) => { allow = resolve; }));
    const second = openStep3();
    await click('Record my answer');
    screen.getByText(/Choose “Allow”/);
    second.unmount();
    allow({ getTracks: () => [track] });
    await waitFor(() => expect(track.stop).toHaveBeenCalled());
    expect(URL.createObjectURL).not.toHaveBeenCalled();
  });

  it('kalau mikrofon dicabut, timer ikut berhenti', async () => {
    openStep3();
    await click('Record my answer');
    recorder.stop();
    await screen.findByRole('button', { name: /Play recording/ });
    screen.getByText('The time you used');
  });
});

describe('Dikte', () => {
  let recognition;
  beforeEach(() => {
    window.SpeechRecognition = class { constructor() { recognition = this; this.abort = vi.fn(); this.stop = vi.fn(); this.start = vi.fn(); } };
  });
  const hear = (text) => act(() => { recognition.onresult({ results: [[{ transcript: text }]] }); recognition.onend(); });

  it('menambahkan setiap ucapan sebagai satu kalimat', async () => {
    openStep3();
    await click('Write my answer instead');
    await userEvent.type(screen.getByRole('textbox'), 'I eat rice.');
    for (const text of ['i get up at six', 'then I go to campus']) {
      await click('Say a sentence');
      screen.getByRole('button', { name: /Listening/ });
      hear(text);
    }
    expect(screen.getByRole('textbox').value).toBe('I eat rice. I get up at six. Then I go to campus.');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('button', { name: 'Check my answer' }).disabled).toBe(false);
  });

  it('menjelaskan kalau tidak ada suara, diblokir, atau layanannya tidak bisa dipakai', async () => {
    openStep3();
    await click('Write my answer instead');
    for (const [error, message] of [['no-speech', /didn’t hear/], ['not-allowed', /is blocked/], ['network', /isn’t working/]]) {
      await click('Say a sentence');
      act(() => { recognition.onerror({ error }); recognition.onend(); });
      expect(screen.getByRole('alert').textContent).toMatch(message);
    }
    await click('Say a sentence');
    await click('Answer out loud instead');
    expect(recognition.abort).toHaveBeenCalled();
  });

  it('merapikan kalimat', () => {
    expect(addSentence('', ' i like tea ')).toBe('I like tea.');
    expect(addSentence('Hi there. ', 'Do you?')).toBe('Hi there. Do you?');
    expect(countSentences(addSentence('I like tea', 'I like rice'))).toBe(2);
  });
});
