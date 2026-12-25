export function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Subtle handmade tilt angle in degrees (-2.4 to +2.4) for taped paper cards.
 */
export function paperTilt(id: string): number {
  const rand = seededRand(hashSeed(id));
  return Number(((rand() - 0.5) * 4.4).toFixed(2));
}

/**
 * Generates a subtle scissor-cut polygon clip-path string for a paper card.
 */
export function cutEdgeClipPath(id: string): string {
  const rand = seededRand(hashSeed(id + ':cut'));
  const jitter = () => Number((rand() * 1.1).toFixed(2));
  const tl = `${jitter()}% ${jitter()}%`;
  const tm = `50% ${(jitter() * 0.6).toFixed(2)}%`;
  const tr = `${(100 - jitter()).toFixed(2)}% ${jitter()}%`;
  const rm = `${(100 - jitter() * 0.6).toFixed(2)}% 50%`;
  const br = `${(100 - jitter()).toFixed(2)}% ${(100 - jitter()).toFixed(2)}%`;
  const bm = `50% ${(100 - jitter() * 0.6).toFixed(2)}%`;
  const bl = `${jitter()}% ${(100 - jitter()).toFixed(2)}%`;
  const lm = `${(jitter() * 0.6).toFixed(2)}% 50%`;
  return `polygon(${tl}, ${tm}, ${tr}, ${rm}, ${br}, ${bm}, ${bl}, ${lm})`;
}

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map(v => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

export interface MixedColour {
  hex: string;
  name: string;
  mood: string;
}

/**
 * Friendly subtractive-inspired pigment mixer for the Looking Shelf Colour Mixer.
 */
export function mixPigments(hexA: string, hexB: string, ratio = 0.5): MixedColour {
  const t = Math.max(0, Math.min(1, ratio));
  const [r1, g1, b1] = hexToRgb(hexA);
  const [r2, g2, b2] = hexToRgb(hexB);

  // Subtractive-leaning blend (blue + yellow yields green rather than muddy grey)
  const isBlueYellow =
    (b1 > 160 && r2 > 200 && g2 > 150 && b2 < 100) ||
    (b2 > 160 && r1 > 200 && g1 > 150 && b1 < 100);

  let r = r1 * (1 - t) + r2 * t;
  let g = g1 * (1 - t) + g2 * t;
  let b = b1 * (1 - t) + b2 * t;

  if (isBlueYellow) {
    const greenBoost = 1 - Math.abs(t - 0.5) * 2;
    r = r * (1 - 0.48 * greenBoost);
    g = Math.min(220, g + 36 * greenBoost);
    b = b * (1 - 0.35 * greenBoost);
  }

  const hex = rgbToHex(r, g, b);
  return {
    hex,
    name: describeColour(r, g, b),
    mood: colourMood(r, g, b),
  };
}

function describeColour(r: number, g: number, b: number): string {
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const lum = (r * 0.299 + g * 0.587 + b * 0.114) / 255;

  if (lum > 0.88) return 'Paper Cream';
  if (lum < 0.24) return 'Midnight Ink';
  if (max - min < 26) return lum > 0.58 ? 'Pebble Mist' : 'Warm Slate';

  if (r >= g && r >= b) {
    if (g > 165 && b < 110) return 'Honey Sun';
    if (g > 110 && b < 100) return 'Tangerine Clay';
    if (b > 120) return 'Berry Plum';
    return lum > 0.65 ? 'Peach Blossom' : 'Wild Berry';
  }
  if (g >= r && g >= b) {
    if (b > 130) return 'Pond Teal';
    if (r > 135) return 'Mossy Sprout';
    return 'Garden Leaf';
  }
  if (r > 125) return 'Lavender Cloud';
  if (g > 140) return 'River Sky';
  return 'Deep Ocean';
}

function colourMood(r: number, g: number, b: number): string {
  if (r > b + 35) return 'Warm and cozy, like afternoon sunlight.';
  if (b > r + 30) return 'Cool and calm, like quiet water.';
  if (g > r + 15) return 'Fresh and leafy, like a shaded park.';
  return 'Soft and balanced, like handmade paper.';
}
