import type { Joint, Level, LevelPlatform } from '../types';

export interface HeroState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  grounded: boolean;
  won: boolean;
  bounced: boolean;
}

export interface HeroInput {
  left: boolean;
  right: boolean;
  jump: boolean;
}

const GRAVITY = 960;
const MOVE_SPEED = 240;
const JUMP_VELOCITY = -450;
const BOUNCE_VELOCITY = -620;
const HERO_W = 36;
const HERO_H = 44;

export function createHero(level: Level): HeroState {
  return {
    x: level.spawn.x,
    y: level.spawn.y,
    vx: 0,
    vy: 0,
    grounded: false,
    won: false,
    bounced: false,
  };
}

export function stepHero(hero: HeroState, input: HeroInput, level: Level, dt: number): HeroState {
  const safeDt = Math.min(0.05, Math.max(0.001, dt));
  let vx = 0;
  if (input.left) vx -= MOVE_SPEED;
  if (input.right) vx += MOVE_SPEED;

  let vy = hero.vy + GRAVITY * safeDt;
  let grounded = false;
  let won = hero.won;
  let bounced = false;

  if (input.jump && hero.grounded) {
    vy = JUMP_VELOCITY;
  }

  let nx = Math.max(8, Math.min(level.width - HERO_W - 8, hero.x + vx * safeDt));
  let ny = hero.y + vy * safeDt;

  for (const p of level.platforms) {
    const overlapX = nx + HERO_W > p.x && nx < p.x + p.w;
    const overlapY = ny + HERO_H > p.y && ny < p.y + p.h;
    if (!overlapX || !overlapY) continue;

    if (p.kind === 'goal') {
      won = true;
      continue;
    }

    if (p.kind === 'hazard') {
      // Gentle soft reset to spawn (never a red X or game over!)
      return {
        x: level.spawn.x,
        y: level.spawn.y,
        vx: 0,
        vy: 0,
        grounded: false,
        won: false,
        bounced: false,
      };
    }

    // Landing on top of solid or bounce pad
    const prevBottom = hero.y + HERO_H;
    if (vy >= 0 && prevBottom <= p.y + 18) {
      ny = p.y - HERO_H;
      if (p.kind === 'bounce') {
        vy = BOUNCE_VELOCITY;
        grounded = false;
        bounced = true;
      } else {
        vy = 0;
        grounded = true;
      }
    }
  }

  // Soft loop back to spawn if falling below the paper edge
  if (ny > level.height + 60) {
    return createHero(level);
  }

  return { x: nx, y: ny, vx, vy, grounded, won, bounced };
}

/**
 * Pure BFS reachability check for Marker Worlds.
 * Returns reachable flag and warm, kid-friendly hints (never punishing).
 */
export function checkLevelReachability(level: Level): { reachable: boolean; warnings: string[] } {
  const goal = level.platforms.find(p => p.kind === 'goal');
  if (!goal) {
    return { reachable: false, warnings: ['Add a blue goal flag so your hero has a finish spot.'] };
  }

  const walkables = level.platforms.filter(p => p.kind === 'solid' || p.kind === 'bounce' || p.kind === 'goal');
  const startNode: LevelPlatform = {
    x: level.spawn.x - 16,
    y: level.spawn.y + HERO_H,
    w: 64,
    h: 12,
    kind: 'solid',
  };
  const nodes = [startNode, ...walkables];
  const visited = new Set<number>([0]);
  const queue = [0];

  while (queue.length > 0) {
    const idx = queue.shift()!;
    const a = nodes[idx];
    if (a.kind === 'goal') {
      return { reachable: true, warnings: [] };
    }

    const maxJumpUp = a.kind === 'bounce' ? 210 : 125;
    const maxGapX = a.kind === 'bounce' ? 250 : 185;

    for (let j = 1; j < nodes.length; j++) {
      if (visited.has(j)) continue;
      const b = nodes[j];
      const horizontalGap = Math.max(0, b.x - (a.x + a.w), a.x - (b.x + b.w));
      const verticalRise = a.y - b.y; // positive if b is higher than a
      if (horizontalGap <= maxGapX && verticalRise <= maxJumpUp) {
        visited.add(j);
        queue.push(j);
      }
    }
  }

  return {
    reachable: false,
    warnings: ['The blue flag looks high up. Try adding a green bounce pad to help your hero hop there.'],
  };
}

/**
 * Heuristic 16-joint humanoid skeleton generator (portable replacement for PyTorch pose model).
 */
export function guessSkeleton(width = 300, height = 340): Joint[] {
  const cx = width * 0.5;
  return [
    { name: 'root', x: cx, y: height * 0.56 },
    { name: 'hip', x: cx, y: height * 0.54 },
    { name: 'torso', x: cx, y: height * 0.40 },
    { name: 'neck', x: cx, y: height * 0.25 },
    { name: 'left_shoulder', x: cx - width * 0.16, y: height * 0.30 },
    { name: 'left_elbow', x: cx - width * 0.27, y: height * 0.43 },
    { name: 'left_hand', x: cx - width * 0.33, y: height * 0.55 },
    { name: 'right_shoulder', x: cx + width * 0.16, y: height * 0.30 },
    { name: 'right_elbow', x: cx + width * 0.27, y: height * 0.43 },
    { name: 'right_hand', x: cx + width * 0.33, y: height * 0.55 },
    { name: 'left_hip', x: cx - width * 0.11, y: height * 0.58 },
    { name: 'left_knee', x: cx - width * 0.13, y: height * 0.74 },
    { name: 'left_foot', x: cx - width * 0.15, y: height * 0.90 },
    { name: 'right_hip', x: cx + width * 0.11, y: height * 0.58 },
    { name: 'right_knee', x: cx + width * 0.13, y: height * 0.74 },
    { name: 'right_foot', x: cx + width * 0.15, y: height * 0.90 },
  ];
}
