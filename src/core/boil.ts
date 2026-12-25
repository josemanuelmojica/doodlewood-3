import { hashSeed } from './paper';

export interface BoilPoint {
  x: number;
  y: number;
}

/**
 * Pure 3-fps stepped frame index (0, 1, 2). Always returns 0 when paused (Calm or drawing).
 */
export function boilFrameIndex(elapsedMs: number, paused: boolean): 0 | 1 | 2 {
  if (paused || !Number.isFinite(elapsedMs) || elapsedMs < 0) {
    return 0;
  }
  const step = Math.floor((elapsedMs / 1000) * 3);
  return ((step % 3 + 3) % 3) as 0 | 1 | 2;
}

/**
 * Deterministic seeded nudge for a stroke polyline.
 * - Frame 0 returns exact points (unboiled, safe for export).
 * - First and last endpoints stay strictly fixed.
 * - Max offset is capped at 1.5px at 1024px canvas width (scales proportionally).
 */
export function boilStroke(
  points: readonly BoilPoint[],
  frame: 0 | 1 | 2,
  seed: number,
  canvasWidth = 1024
): BoilPoint[] {
  if (frame === 0 || points.length <= 2) {
    return points.map(p => ({ x: p.x, y: p.y }));
  }

  const maxOffset = Math.max(0.25, (1.5 * canvasWidth) / 1024);
  const out: BoilPoint[] = new Array(points.length);
  out[0] = { x: points[0].x, y: points[0].y };
  out[points.length - 1] = {
    x: points[points.length - 1].x,
    y: points[points.length - 1].y,
  };

  for (let i = 1; i < points.length - 1; i++) {
    const hx = hashSeed(`${seed}:${frame}:${i}:x`);
    const hy = hashSeed(`${seed}:${frame}:${i}:y`);
    const dx = ((hx / 4294967295) * 2 - 1) * maxOffset;
    const dy = ((hy / 4294967295) * 2 - 1) * maxOffset;
    out[i] = {
      x: points[i].x + dx,
      y: points[i].y + dy,
    };
  }

  return out;
}
