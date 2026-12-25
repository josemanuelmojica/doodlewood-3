import type { BeatPattern, CellState, Level, Score, ScoreNote, SoundInstrument, SoundShapeKind } from '../types';

export const SCORE_LENGTHS = [1, 2, 3, 4, 6, 8] as const;

export const SCALES: Record<BeatPattern['scale'], number[]> = {
  // Offsets from C4 (in semitones), top row highest pitch
  pentatonic: [12, 9, 7, 4, 0],
  major: [12, 11, 9, 7, 4],
  warm: [14, 12, 9, 7, 2],
};

export function semitoneToFreq(semitonesFromC4: number): number {
  return 261.63 * Math.pow(2, semitonesFromC4 / 12);
}

export function transposeScore(score: Score, semitones: number): Score {
  return {
    ...score,
    notes: score.notes.map(n => ({
      ...n,
      p: n.p === null ? null : Math.max(-5, Math.min(19, n.p + semitones)),
    })),
  };
}

export function reverseScore(score: Score): Score {
  return {
    ...score,
    notes: [...score.notes].reverse(),
  };
}

export function invertScore(score: Score): Score {
  const pitched = score.notes.filter((n): n is ScoreNote & { p: number } => n.p !== null);
  if (pitched.length === 0) return score;
  const pivot = pitched[0].p;
  return {
    ...score,
    notes: score.notes.map(n => ({
      ...n,
      p: n.p === null ? null : Math.max(-5, Math.min(19, pivot - (n.p - pivot))),
    })),
  };
}

/**
 * Classifies a drawn polyline in Sound Paint (Kandinsky mode) into circle, triangle, or line.
 */
export function classifySoundShape(dots: readonly { x: number; y: number }[]): SoundShapeKind {
  if (dots.length < 5) return 'line';
  const first = dots[0];
  const last = dots[dots.length - 1];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const d of dots) {
    if (d.x < minX) minX = d.x;
    if (d.x > maxX) maxX = d.x;
    if (d.y < minY) minY = d.y;
    if (d.y > maxY) maxY = d.y;
  }
  const w = Math.max(1, maxX - minX);
  const h = Math.max(1, maxY - minY);
  const diag = Math.hypot(w, h);
  const closeDist = Math.hypot(last.x - first.x, last.y - first.y);

  if (diag < 24) return 'circle';

  // Closed loop check
  if (closeDist < diag * 0.42) {
    // Count sharp direction turns to distinguish triangle vs circle
    let sharpTurns = 0;
    const step = Math.max(1, Math.floor(dots.length / 18));
    for (let i = step; i < dots.length - step; i += step) {
      const a = dots[i - step];
      const b = dots[i];
      const c = dots[i + step];
      const v1x = b.x - a.x;
      const v1y = b.y - a.y;
      const v2x = c.x - b.x;
      const v2y = c.y - b.y;
      const m1 = Math.hypot(v1x, v1y);
      const m2 = Math.hypot(v2x, v2y);
      if (m1 > 4 && m2 > 4) {
        const cos = (v1x * v2x + v1y * v2y) / (m1 * m2);
        if (cos < 0.25) sharpTurns++;
      }
    }
    if (sharpTurns >= 2 && sharpTurns <= 4) return 'triangle';
    return 'circle';
  }

  return 'line';
}

/**
 * Converts a Marker World's terrain heights into a playable Beat Garden melody pattern.
 */
export function levelToBeatPattern(level: Level): BeatPattern {
  const steps: 8 = 8;
  const notes: CellState[][] = Array.from({ length: 5 }, () => Array(steps).fill(0) as CellState[]);
  const drums: CellState[][] = Array.from({ length: 3 }, () => Array(steps).fill(0) as CellState[]);

  for (let s = 0; s < steps; s++) {
    const sampleX = ((s + 0.5) / steps) * level.width;
    const hit = level.platforms.find(p => sampleX >= p.x && sampleX <= p.x + p.w);
    if (hit) {
      const normY = Math.max(0, Math.min(0.99, hit.y / level.height));
      const row = Math.min(4, Math.max(0, Math.floor(normY * 5)));
      notes[row][s] = hit.kind === 'bounce' ? 2 : 1;
      if (hit.kind === 'bounce') drums[1][s] = 1;
      if (hit.kind === 'goal') drums[0][s] = 1;
    }
    if (s % 2 === 0) drums[2][s] = 1;
  }

  return {
    v: 1,
    steps,
    tempo: 108,
    scale: 'pentatonic',
    voice: 'marimba',
    notes,
    drums,
  };
}

// Gentle Web Audio synthesizer (offline-first, zero external sound files)
class DoodleAudio {
  private ctx: AudioContext | null = null;
  private unlocked = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return null;
      this.ctx = new Ctx();
    }
    const state = this.ctx.state as string;
    if (state === 'suspended' || state === 'interrupted') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Unlocks Web Audio on iOS/iPadOS Safari during a direct touch/click gesture
   * by playing a 1-sample silent buffer and resuming any suspended/interrupted context.
   */
  unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.unlocked && ctx.state === 'running') return;
    try {
      const silent = ctx.createBuffer(1, 1, ctx.sampleRate);
      const src = ctx.createBufferSource();
      src.buffer = silent;
      src.connect(ctx.destination);
      src.start(0);
      this.unlocked = true;
    } catch {
      // Ignore Safari autoplay restrictions before gesture
    }
  }

  playTone(freq: number, voice: SoundInstrument | 'kalimba' | 'bass' = 'marimba', durationSec = 0.28, gainLevel = 0.16): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (voice === 'flute') {
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(gainLevel, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec + 0.12);
    } else if (voice === 'chime' || voice === 'kalimba') {
      osc.type = 'triangle';
      gain.gain.setValueAtTime(gainLevel * 1.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec + 0.2);
    } else if (voice === 'pluck') {
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(freq * 4, now);
      filter.frequency.exponentialRampToValueAtTime(freq * 1.2, now + durationSec);
      osc.connect(filter);
      filter.connect(gain);
      gain.gain.setValueAtTime(gainLevel * 0.75, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(freq, now);
      osc.start(now);
      osc.stop(now + durationSec + 0.05);
      return;
    } else if (voice === 'bass') {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq * 0.5, now);
      gain.gain.setValueAtTime(gainLevel * 1.25, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.12);
      return;
    } else {
      // marimba
      osc.type = 'sine';
      gain.gain.setValueAtTime(gainLevel, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    }

    osc.frequency.setValueAtTime(freq, now);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + durationSec + 0.24);
  }

  playDrum(kind: 'kick' | 'wood' | 'shaker'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
      return;
    }

    if (kind === 'wood') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.06);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
      return;
    }

    // soft paper shaker
    const bufferSize = Math.floor(ctx.sampleRate * 0.06);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 3200;
    const gain = ctx.createGain();
    gain.gain.value = 0.09;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
  }

  /**
   * Soft tactile paper tap sound; strictly silent when Calm is ON.
   */
  playPaperTap(calm: boolean): void {
    if (calm) return;
    this.playDrum('shaker');
  }
}

export const audio = new DoodleAudio();
