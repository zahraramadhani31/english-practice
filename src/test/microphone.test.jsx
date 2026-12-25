// Tes rekaman dan dikte. Mikrofon dan pengenal suaranya tiruan.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from '../App.jsx';
import { AccountProvider } from '../context/AccountContext.jsx';
import { AppDataProvider } from '../context/AppDataContext.jsx';
import { STORAGE_KEY, createDefaultData } from '../services/storage.js';
import { compareReading } from '../utils/reading.js';
import { speaking } from '../data/speaking/index.js';
import { addSentence, countSentences } from '../utils/speaking.js';

vi.mock('../utils/wait.js', () => ({ wait: vi.fn(async () => {}) })); // hitung mundur dilewati
vi.mock('../services/cue.js', () => ({ prepareCue: vi.fn(), playCue: vi.fn(), measureLevel: () => null }));
const { wait } = await import('../utils/wait.js');
const { playCue } = await import('../services/cue.js');
const cues = () => playCue.mock.calls.map(([name]) => name);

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

function openStep3(step = 3) {
  const data = createDefaultData();
  data.settings = { ...data.settings, language: 'en', level: 'A2', onboarded: true };
  data.records = [1, 2].map((step) => ({ skill: 'speaking', level: 'A2', step, at: new Date().toISOString() }));
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  return render(<MemoryRouter initialEntries={[`/learn/a2-speaking/${step}`]}><AppDataProvider><AccountProvider><App /></AccountProvider></AppDataProvider></MemoryRouter>);
}
const click = (name) => userEvent.click(screen.getByRole('button', { name }));

beforeEach(() => {
  track.stop.mockClear();
  playCue.mockClear();
  wait.mockImplementation(async () => {});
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
    await screen.findByText('Recording. Speak now.');
    expect(cues()).toEqual(['start']);
    await click('I’m finished');
    await userEvent.click(await screen.findByRole('button', { name: /Play recording/ }));
    expect(track.stop).toHaveBeenCalled(); // mikrofon dimatikan
    await click(/^Stop/);
    screen.getByRole('button', { name: /Play recording/ });

    await click('Try again');
    await screen.findByText('Recording. Speak now.');
    expect(cues()).toEqual(['start', 'stop', 'start']);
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
    await screen.findByText('Recording. Speak now.');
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

  it('ada hitung mundur sebelum merekam, dan bisa dibatalkan', async () => {
    let next;
    wait.mockImplementation(() => new Promise((resolve) => { next = resolve; }));
    recorder = null;
    openStep3();
    await click('Record my answer');
    await screen.findByText(/Get ready/);
    expect(document.querySelector('.speak__time--count').textContent).toBe('3');
    await act(async () => next());
    expect(document.querySelector('.speak__time--count').textContent).toBe('2');
    await click('Cancel');
    await act(async () => next());
    expect(track.stop).toHaveBeenCalled();
    expect(recorder).toBeNull();
    expect(cues()).toEqual([]);
    screen.getByRole('button', { name: 'Record my answer' });
  });

  it('kalau mikrofon dicabut, timer ikut berhenti', async () => {
    openStep3();
    await click('Record my answer');
    await screen.findByText('Recording. Speak now.');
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
      screen.getByText('Turning on the microphone…');
      act(() => recognition.onstart());
      screen.getByText('Speak now');
      act(() => recognition.onspeechstart());
      screen.getByText(/We can hear you/);
      screen.getByRole('button', { name: 'I’m done speaking' });
      hear(text);
    }
    expect(screen.getByRole('textbox').value).toBe('I eat rice. I get up at six. Then I go to campus.');
    expect(cues()).toEqual(['start', 'stop', 'start', 'stop']);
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

describe('Cek kata terdengar', () => {
  const missed = (sentence, transcript) => compareReading(sentence, transcript).words.filter((word) => word.status === 'missed').map((word) => word.text);

  it('menyamakan angka, bentuk singkat, dan tanda baca', () => {
    expect(missed('I leave home at seven thirty and take the bus to campus.', 'I leave home at 7:30 and take the bus to campus')).toEqual([]);
    expect(missed('I’m nineteen years old.', 'I am 19 years old')).toEqual([]);
    expect(missed('That’s why I got a part-time job in a bookstore.', 'that is why I got a part time job in a book store')).toEqual([]);
    expect(missed('I usually get up at six.', 'I usually get up at 6:00')).toEqual([]);
    expect(missed('At twenty-one, I won’t.', 'at 21 I will not')).toEqual([]);
  });

  it('menandai kata yang terlewat, dan urutannya berpengaruh', () => {
    expect(missed('After that, I have breakfast with my family.', 'after I have um breakfast with my family')).toEqual(['that,']);
    expect(missed('I take the bus to the campus.', 'the I take')).toEqual(['the', 'bus', 'to', 'the', 'campus.']);
    expect(compareReading('I like tea.', '')).toMatchObject({ heard: 0, total: 3 });
  });

  it('tidak menghitung nama orang', () => {
    expect(compareReading('Hi! My name is Rani.', 'hi my name is Ronnie')).toMatchObject({ heard: 4, total: 4 });
  });

  it('semua kalimat contoh bisa mendapat hasil penuh', () => {
    for (const { sample } of Object.values(speaking)) for (const { text } of sample) expect(missed(text, text.toLowerCase().replace(/[.,!?]/g, ''))).toEqual([]);
  });

  it('menampilkan hasil, lalu pindah ke kalimat berikutnya', async () => {
    let recognition;
    window.SpeechRecognition = class { constructor() { recognition = this; this.abort = vi.fn(); this.stop = vi.fn(); this.start = vi.fn(); } };
    openStep3(2);
    await click('Read this sentence');
    act(() => { recognition.onresult({ results: [[{ transcript: 'I get up at 6' }]] }); recognition.onend(); });
    screen.getByText('5 of 6 words heard');
    screen.getByRole('button', { name: 'Listen: usually' });
    screen.getByText(/isn’t a pronunciation score/);
    await click('Next sentence');
    expect(screen.queryByText(/words heard/)).toBeNull();
    screen.getByText('Sentence 2 of 5');
    await click('Read this sentence');
    await click(/^Listen: First/); // suara contoh menghentikan mikrofon
    expect(recognition.abort).toHaveBeenCalled();
    expect(window.localStorage.getItem(STORAGE_KEY)).not.toContain('get up');
  });
});
