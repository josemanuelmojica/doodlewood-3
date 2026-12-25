/**
 * Tactile Web Audio Foley Soundboard for Doodlewood Story Stage puppet theatre.
 * Synthesizes 8 storybook foley effects 100% offline with zero external audio files.
 */

export type FoleySoundId =
  | 'applause'
  | 'boing'
  | 'chime'
  | 'footsteps'
  | 'rain'
  | 'whoosh'
  | 'drumroll'
  | 'fanfare';

export interface FoleySoundSpec {
  id: FoleySoundId;
  label: string;
  accent: string;
  shortHint: string;
}

export const FOLEY_SOUNDS: FoleySoundSpec[] = [
  { id: 'applause', label: 'Applause', accent: '#ffe9c4', shortHint: 'Theatre claps' },
  { id: 'boing', label: 'Boing!', accent: '#d6f0c2', shortHint: 'Spring bounce' },
  { id: 'chime', label: 'Magic Chime', accent: '#fff3b8', shortHint: 'Sparkle bells' },
  { id: 'footsteps', label: 'Footsteps', accent: '#f3e3c2', shortHint: 'Wood stage taps' },
  { id: 'rain', label: 'Paper Rain', accent: '#cfe3f8', shortHint: 'Soft shower' },
  { id: 'whoosh', label: 'Curtain Whoosh', accent: '#ffd9d2', shortHint: 'Breeze sweep' },
  { id: 'drumroll', label: 'Drumroll', accent: '#e5d8f8', shortHint: 'Snare suspense' },
  { id: 'fanfare', label: 'Fanfare', accent: '#ffe4a8', shortHint: 'Triumph brass' },
];

export const QUICK_SPEECH_LINES: string[] = [
  'Hello there!',
  'Let us explore!',
  'Watch out!',
  'Hooray!',
  'Once upon a time...',
  'What is that glow?',
];

let foleyCtx: AudioContext | null = null;

function getFoleyContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!foleyCtx) foleyCtx = new Ctx();
  const state = foleyCtx.state as string;
  if (state === 'suspended' || state === 'interrupted') {
    void foleyCtx.resume().catch(() => {});
  }
  return foleyCtx;
}

export function unlockFoleyAudio(): void {
  const ctx = getFoleyContext();
  if (!ctx || ctx.state === 'running') return;
  try {
    const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
    const src = ctx.createBufferSource();
    src.buffer = silent;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore pre-gesture restriction
  }
}

function makeNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
  const len = Math.max(1, Math.floor(ctx.sampleRate * durationSec));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  return buf;
}

export function playFoleySound(id: FoleySoundId, calm = false): void {
  const ctx = getFoleyContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const vol = calm ? 0.14 : 0.28;

  if (id === 'boing') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(175, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.36);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.44);
    return;
  }

  if (id === 'chime') {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + idx * 0.065;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(vol * 0.75, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.5);
    });
    return;
  }

  if (id === 'footsteps') {
    [0, 0.16, 0.32, 0.48].forEach((offset, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + offset;
      osc.frequency.setValueAtTime(idx % 2 === 0 ? 155 : 132, t);
      osc.frequency.exponentialRampToValueAtTime(68, t + 0.07);
      gain.gain.setValueAtTime(vol, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.1);
    });
    return;
  }

  if (id === 'fanfare') {
    const seq = [
      { f: 392.0, t: 0, d: 0.14 },
      { f: 523.25, t: 0.15, d: 0.14 },
      { f: 659.25, t: 0.3, d: 0.14 },
      { f: 783.99, t: 0.46, d: 0.45 },
    ];
    seq.forEach(item => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(item.f, now + item.t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1600, now + item.t);
      gain.gain.setValueAtTime(0.001, now + item.t);
      gain.gain.linearRampToValueAtTime(vol * 0.65, now + item.t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + item.t + item.d);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + item.t);
      osc.stop(now + item.t + item.d + 0.02);
    });
    return;
  }

  if (id === 'drumroll') {
    for (let i = 0; i < 10; i += 1) {
      const src = ctx.createBufferSource();
      src.buffer = makeNoiseBuffer(ctx, 0.07);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(900 + i * 45, now + i * 0.065);
      const gain = ctx.createGain();
      const t = now + i * 0.065;
      gain.gain.setValueAtTime(vol * (0.4 + i * 0.06), t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(t);
    }
    return;
  }

  if (id === 'whoosh') {
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(ctx, 0.55);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(2.5, now);
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.24);
    filter.frequency.exponentialRampToValueAtTime(320, now + 0.52);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    return;
  }

  if (id === 'rain') {
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(ctx, 0.9);
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1500, now);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(vol * 0.55, now + 0.15);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.88);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    return;
  }

  // applause: overlapping warm filtered claps
  for (let i = 0; i < 14; i += 1) {
    const src = ctx.createBufferSource();
    src.buffer = makeNoiseBuffer(ctx, 0.09);
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100 + (i % 5) * 210, now);
    const gain = ctx.createGain();
    const t = now + i * 0.055 + (i % 3) * 0.014;
    gain.gain.setValueAtTime(vol * 0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
  }
}
