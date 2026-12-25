import type { Dot, Fold, Sketch, Stroke } from '../types';

export const PAGE = { w: 900, h: 720 } as const;
export const MAX_STROKES = 300;
export const MAX_DOTS = 1500;

export const PAINT_POTS = [
  { id: 'ink', name: 'Charcoal Ink', colour: '#2b2a33' },
  { id: 'leaf', name: 'Garden Leaf', colour: '#3f9b5f' },
  { id: 'berry', name: 'Wild Berry', colour: '#e2574c' },
  { id: 'sky', name: 'River Sky', colour: '#3d8fd6' },
  { id: 'sun', name: 'Warm Sun', colour: '#f4b63f' },
  { id: 'plum', name: 'Soft Plum', colour: '#8a5fbf' },
  { id: 'orange', name: 'Tangerine', colour: '#f07c38' },
  { id: 'teal', name: 'Pond Teal', colour: '#2e9f99' },
  { id: 'white', name: 'Chalk White', colour: '#ffffff' },
] as const;

export const BRUSH_SIZES = [
  { id: 'thin', label: 'Fine', size: 6 },
  { id: 'medium', label: 'Marker', size: 14 },
  { id: 'fat', label: 'Crayon', size: 26 },
] as const;

export function emptySketch(): Sketch {
  return { v: 1, strokes: [], stamps: [] };
}

export function withStroke(sketch: Sketch, stroke: Stroke): Sketch {
  const trimmedDots = stroke.dots.slice(0, MAX_DOTS);
  const nextStroke: Stroke = {
    colour: stroke.colour,
    size: Math.max(2, Math.min(48, stroke.size)),
    rub: Boolean(stroke.rub),
    fold: stroke.fold === 2 || stroke.fold === 4 ? stroke.fold : 1,
    dots: trimmedDots,
  };
  const strokes = [...sketch.strokes, nextStroke].slice(-MAX_STROKES);
  return { ...sketch, strokes };
}

export function undoStroke(sketch: Sketch): Sketch {
  if (sketch.strokes.length === 0) return sketch;
  return {
    ...sketch,
    strokes: sketch.strokes.slice(0, -1),
  };
}

/**
 * Expands a stroke's dots across 1x, 2x (horizontal mirror), or 4x (quadrant mirror) symmetry.
 */
export function expandMirrorDots(dots: readonly Dot[], fold: Fold, width = PAGE.w, height = PAGE.h): Dot[][] {
  if (fold === 1) {
    return [dots.map(d => ({ ...d }))];
  }
  const mirrorX = dots.map(d => ({ x: width - d.x, y: d.y, p: d.p }));
  if (fold === 2) {
    return [dots.map(d => ({ ...d })), mirrorX];
  }
  const mirrorY = dots.map(d => ({ x: d.x, y: height - d.y, p: d.p }));
  const mirrorXY = dots.map(d => ({ x: width - d.x, y: height - d.y, p: d.p }));
  return [dots.map(d => ({ ...d })), mirrorX, mirrorY, mirrorXY];
}

export function cleanSketch(raw: unknown): Sketch {
  if (!raw || typeof raw !== 'object') return emptySketch();
  const obj = raw as Partial<Sketch>;
  const strokes: Stroke[] = Array.isArray(obj.strokes)
    ? obj.strokes
        .filter((s): s is Stroke => Boolean(s && Array.isArray(s.dots) && s.dots.length > 0))
        .slice(0, MAX_STROKES)
        .map(s => ({
          colour: typeof s.colour === 'string' ? s.colour : '#2b2a33',
          size: typeof s.size === 'number' && Number.isFinite(s.size) ? Math.max(2, Math.min(48, s.size)) : 12,
          rub: Boolean(s.rub),
          fold: s.fold === 2 || s.fold === 4 ? s.fold : 1,
          dots: s.dots
            .filter(d => d && Number.isFinite(d.x) && Number.isFinite(d.y))
            .slice(0, MAX_DOTS)
            .map(d => ({ x: d.x, y: d.y, p: Number.isFinite(d.p) ? d.p : 0.6 })),
        }))
    : [];
  const stamps = Array.isArray(obj.stamps) ? obj.stamps.slice(0, 60) : [];
  return { v: 1, strokes, stamps };
}
