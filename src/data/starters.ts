import { assetUrl } from '../core/assetUrl';
import { getDefaultMovesForBody } from '../core/craftEngine';
import { guessSkeleton } from '../core/platformer';
import type {
  BandChannel,
  ColourLesson,
  Creation,
  DrawingStencil,
  FlipBookData,
  LookingArtwork,
  Scene,
  SoundShape,
  StarterIdea,
  Stroke,
  TraditionalTune,
} from '../types';
import { CUTOUT_SVGS } from './cutouts';

// Local generated cut-paper assets (zero external URLs)
export const GENERATED_BACKDROPS = {
  meadow: assetUrl('src/assets/images/backdrop_meadow_1796190379529.jpg'),
  nightSky: assetUrl('src/assets/images/backdrop_night_sky_1796190380757.jpg'),
  oceanCove: assetUrl('src/assets/images/backdrop_ocean_cove_1796190380289.jpg'),
  treehouse: assetUrl('src/assets/images/backdrop_treehouse_1796190382554.jpg'),
  alpineRiver: assetUrl('src/assets/images/diorama_alpine_river_1796264671059.jpg'),
  lanternVillage: assetUrl('src/assets/images/diorama_lantern_village_1796264673045.jpg'),
  sunsetCove: assetUrl('src/assets/images/diorama_sunset_cove_1796264673471.jpg'),
  stillLife: assetUrl('src/assets/images/art_paper_still_life_1796190383196.jpg'),
  folkTown: assetUrl('src/assets/images/art_paper_folk_town_1796190383985.jpg'),
} as const;

export const CRAFT_MEDIA = {
  sketchbook: assetUrl('src/assets/images/craft_sketchbook_desk_1796238942979.jpg'),
  puppetTheatre: assetUrl('src/assets/images/craft_puppet_theatre_1796238943665.jpg'),
  soundGarden: assetUrl('src/assets/images/craft_sound_garden_1796238943783.jpg'),
  flipbook: assetUrl('src/assets/images/craft_flipbook_stack_1796238944730.jpg'),
  critterBand: assetUrl('src/assets/images/craft_critter_band_1796238945067.jpg'),
  ideaTray: assetUrl('src/assets/images/craft_idea_jar_1796238946902.jpg'),
} as const;

export const STAGE_BACKDROPS = [
  { id: 'alpine', title: 'Alpine Paper River', imageUrl: GENERATED_BACKDROPS.alpineRiver, tint: '#cfe3f8' },
  { id: 'lantern', title: 'Lantern Felt Village', imageUrl: GENERATED_BACKDROPS.lanternVillage, tint: '#ffe9c4' },
  { id: 'sunset', title: 'Tissue Sunset Cove', imageUrl: GENERATED_BACKDROPS.sunsetCove, tint: '#ffd9c2' },
  { id: 'meadow', title: 'Sunny Meadow', imageUrl: GENERATED_BACKDROPS.meadow, tint: '#d6f0c2' },
  { id: 'night', title: 'Starry Hills', imageUrl: GENERATED_BACKDROPS.nightSky, tint: '#cfe3f8' },
  { id: 'ocean', title: 'Lighthouse Cove', imageUrl: GENERATED_BACKDROPS.oceanCove, tint: '#cfe3f8' },
  { id: 'treehouse', title: 'Lantern Treehouse', imageUrl: GENERATED_BACKDROPS.treehouse, tint: '#ffe9c4' },
];

/**
 * 8 Pre-stocked starter creations for "My shelf" (Critters, Pals, and playable Marker Worlds).
 */
export const STARTER_CREATIONS: Creation[] = [
  {
    id: 'a10000000001',
    kind: 'critter',
    name: 'Mossy Frog',
    status: 'ready',
    thumb_url: CUTOUT_SVGS.mossyFrog,
    cutout_url: CUTOUT_SVGS.mossyFrog,
    size: [300, 300],
    rig: {
      eyes: [
        { x: 105, y: 108, r: 14 },
        { x: 195, y: 108, r: 14 },
      ],
      ground: { x: 150, y: 248 },
      center: { x: 150, y: 165 },
    },
    craftRecipe: {
      seed: 1001,
      name: 'Mossy Frog',
      body: 'frog',
      material: 'mulberry',
      primaryColor: '#469e62',
      accentColor: '#d6f0c2',
      eyes: 'googly',
      mouth: 'smile',
      headgear: 'crown',
      accessory: 'none',
      stitched: true,
      brassBrads: true,
      customMoves: getDefaultMovesForBody('frog'),
    },
    customMoves: getDefaultMovesForBody('frog'),
    starter: true,
    accent: '#d6f0c2',
  },
  {
    id: 'a10000000002',
    kind: 'critter',
    name: 'Pip the Owl',
    status: 'ready',
    thumb_url: CUTOUT_SVGS.pipOwl,
    cutout_url: CUTOUT_SVGS.pipOwl,
    size: [300, 300],
    rig: {
      eyes: [
        { x: 122, y: 134, r: 16 },
        { x: 178, y: 134, r: 16 },
      ],
      ground: { x: 150, y: 264 },
      center: { x: 150, y: 170 },
    },
    craftRecipe: {
      seed: 1002,
      name: 'Pip the Owl',
      body: 'owl',
      material: 'mulberry',
      primaryColor: '#8a5fbf',
      accentColor: '#f7e6c4',
      eyes: 'googly',
      mouth: 'beak',
      headgear: 'none',
      accessory: 'none',
      stitched: true,
      brassBrads: true,
      customMoves: getDefaultMovesForBody('owl'),
    },
    customMoves: getDefaultMovesForBody('owl'),
    starter: true,
    accent: '#efe3ff',
  },
  {
    id: 'a10000000003',
    kind: 'pal',
    name: 'Cardboard Bot',
    status: 'ready',
    thumb_url: CUTOUT_SVGS.cardboardRobot,
    cutout_url: CUTOUT_SVGS.cardboardRobot,
    size: [300, 340],
    joints: guessSkeleton(300, 340),
    joint_source: 'guess',
    craftRecipe: {
      seed: 1003,
      name: 'Cardboard Bot',
      body: 'bot',
      material: 'corrugated',
      primaryColor: '#c59560',
      accentColor: '#f3d9b0',
      eyes: 'googly',
      mouth: 'stitched',
      headgear: 'antenna',
      accessory: 'none',
      stitched: true,
      brassBrads: true,
      customMoves: getDefaultMovesForBody('bot'),
    },
    customMoves: getDefaultMovesForBody('bot'),
    starter: true,
    accent: '#ffe2a8',
  },
  {
    id: 'a10000000004',
    kind: 'pal',
    name: 'Leaf Sprite',
    status: 'ready',
    thumb_url: CUTOUT_SVGS.leafSprite,
    cutout_url: CUTOUT_SVGS.leafSprite,
    size: [300, 340],
    joints: guessSkeleton(300, 340),
    joint_source: 'guess',
    craftRecipe: {
      seed: 1004,
      name: 'Leaf Sprite',
      body: 'sprite',
      material: 'mulberry',
      primaryColor: '#469e62',
      accentColor: '#d6f0c2',
      eyes: 'paper_dots',
      mouth: 'smile',
      headgear: 'leaf_sprout',
      accessory: 'none',
      stitched: true,
      brassBrads: true,
      customMoves: getDefaultMovesForBody('sprite'),
    },
    customMoves: getDefaultMovesForBody('sprite'),
    starter: true,
    accent: '#c9ecd0',
  },
  {
    id: 'a10000000005',
    kind: 'critter',
    name: 'Cloud Whale',
    status: 'ready',
    thumb_url: CUTOUT_SVGS.cloudWhale,
    cutout_url: CUTOUT_SVGS.cloudWhale,
    size: [320, 260],
    rig: {
      eyes: [{ x: 104, y: 132, r: 13 }],
      ground: { x: 160, y: 210 },
      center: { x: 150, y: 145 },
    },
    craftRecipe: {
      seed: 1005,
      name: 'Cloud Whale',
      body: 'whale',
      material: 'mulberry',
      primaryColor: '#3d8fd6',
      accentColor: '#cfe3f8',
      eyes: 'googly',
      mouth: 'smile',
      headgear: 'none',
      accessory: 'none',
      stitched: true,
      brassBrads: true,
      customMoves: getDefaultMovesForBody('whale'),
    },
    customMoves: getDefaultMovesForBody('whale'),
    starter: true,
    accent: '#cfe3f8',
  },
  {
    id: 'a10000000006',
    kind: 'world',
    name: 'Sunny Meadow',
    status: 'ready',
    thumb_url: CUTOUT_SVGS.sunnyMeadowWorld,
    cutout_url: CUTOUT_SVGS.sunnyMeadowWorld,
    size: [720, 420],
    level: {
      width: 720,
      height: 420,
      spawn: { x: 48, y: 278 },
      reachable: true,
      warnings: [],
      platforms: [
        { x: 24, y: 340, w: 230, h: 28, kind: 'solid' },
        { x: 286, y: 290, w: 120, h: 24, kind: 'bounce' },
        { x: 434, y: 196, w: 230, h: 26, kind: 'solid' },
        { x: 584, y: 132, w: 54, h: 64, kind: 'goal' },
      ],
    },
    starter: true,
    accent: '#fff3b8',
  },
  {
    id: 'a10000000007',
    kind: 'world',
    name: 'Paper Volcano',
    status: 'ready',
    thumb_url: CUTOUT_SVGS.paperVolcanoWorld,
    cutout_url: CUTOUT_SVGS.paperVolcanoWorld,
    size: [720, 420],
    level: {
      width: 720,
      height: 420,
      spawn: { x: 38, y: 286 },
      reachable: true,
      warnings: [],
      platforms: [
        { x: 18, y: 344, w: 170, h: 26, kind: 'solid' },
        { x: 204, y: 356, w: 136, h: 18, kind: 'hazard' },
        { x: 224, y: 274, w: 112, h: 22, kind: 'bounce' },
        { x: 384, y: 214, w: 112, h: 22, kind: 'bounce' },
        { x: 526, y: 148, w: 170, h: 26, kind: 'solid' },
        { x: 616, y: 84, w: 54, h: 64, kind: 'goal' },
      ],
    },
    starter: true,
    accent: '#ffd9d2',
  },
  {
    id: 'a10000000008',
    kind: 'world',
    name: 'Treehouse Trail',
    status: 'ready',
    thumb_url: CUTOUT_SVGS.treehouseTrailWorld,
    cutout_url: CUTOUT_SVGS.treehouseTrailWorld,
    size: [720, 420],
    level: {
      width: 720,
      height: 420,
      spawn: { x: 42, y: 288 },
      reachable: true,
      warnings: [],
      platforms: [
        { x: 22, y: 346, w: 190, h: 26, kind: 'solid' },
        { x: 244, y: 286, w: 164, h: 24, kind: 'solid' },
        { x: 454, y: 232, w: 120, h: 24, kind: 'bounce' },
        { x: 264, y: 146, w: 184, h: 24, kind: 'solid' },
        { x: 318, y: 82, w: 54, h: 64, kind: 'goal' },
      ],
    },
    starter: true,
    accent: '#d6f0c2',
  },
];

// Helper to build circle stroke dots for starter Flip Books
function circleStroke(cx: number, cy: number, rx: number, ry: number, colour: string, size = 18) {
  const dots = Array.from({ length: 18 }, (_, i) => {
    const a = (i / 17) * Math.PI * 2;
    return { x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, p: 0.7 };
  });
  return { colour, size, rub: false, fold: 1 as const, dots };
}

function makeBouncingBerryFlip(): FlipBookData {
  const ys = [170, 230, 340, 495, 555, 450, 290, 195];
  const rxs = [44, 42, 38, 42, 62, 40, 42, 44];
  const rys = [44, 46, 52, 48, 28, 50, 46, 44];
  const pages = ys.map((y, idx) => ({
    v: 1 as const,
    strokes: [
      // Ground line
      {
        colour: '#3f9b5f',
        size: 10,
        rub: false,
        fold: 1 as const,
        dots: [
          { x: 140, y: 588, p: 0.6 },
          { x: 450, y: 588, p: 0.6 },
          { x: 760, y: 588, p: 0.6 },
        ],
      },
      // Bouncing berry ball
      circleStroke(450, y, rxs[idx], rys[idx], '#e2574c', 22),
      // Little shine dot
      {
        colour: '#fffaf0',
        size: 10,
        rub: false,
        fold: 1 as const,
        dots: [
          { x: 436, y: y - rys[idx] * 0.3, p: 0.5 },
          { x: 444, y: y - rys[idx] * 0.25, p: 0.5 },
        ],
      },
    ],
  }));
  return { type: 'flip', fps: 8, pages };
}

function makeGrowingSproutFlip(): FlipBookData {
  const heights = [560, 500, 430, 340, 270, 240];
  const pages = heights.map((topY, idx) => {
    const strokes: Stroke[] = [
      {
        colour: '#a9835a',
        size: 16,
        rub: false,
        fold: 1 as const,
        dots: [
          { x: 240, y: 590, p: 0.7 },
          { x: 450, y: 578, p: 0.7 },
          { x: 660, y: 590, p: 0.7 },
        ],
      },
      {
        colour: '#3f9b5f',
        size: 14,
        rub: false,
        fold: 1 as const,
        dots: [
          { x: 450, y: 582, p: 0.7 },
          { x: 450 + (idx % 2 === 0 ? -12 : 12), y: (582 + topY) / 2, p: 0.7 },
          { x: 450, y: topY, p: 0.7 },
        ],
      },
    ];
    if (idx >= 2) {
      strokes.push({
        colour: '#3f9b5f',
        size: 14,
        rub: false,
        fold: 2 as const,
        dots: [
          { x: 450, y: topY + 60, p: 0.6 },
          { x: 395, y: topY + 38, p: 0.6 },
          { x: 360, y: topY + 56, p: 0.6 },
        ],
      });
    }
    if (idx >= 4) {
      strokes.push(circleStroke(450, topY - 12, idx === 5 ? 48 : 26, idx === 5 ? 48 : 26, '#f4b63f', 20));
      strokes.push(circleStroke(450, topY - 12, 16, 16, '#f07c38', 14));
    }
    return { v: 1 as const, strokes };
  });
  return { type: 'flip', fps: 4, pages };
}

export const STARTER_SCENES: Scene[] = [
  {
    id: 'b20000000001',
    name: 'Bouncing Berry',
    created_at: 1730000001,
    type: 'flip',
    starter: true,
    data: makeBouncingBerryFlip() as unknown as Record<string, unknown>,
  },
  {
    id: 'b20000000002',
    name: 'Growing Sprout',
    created_at: 1730000002,
    type: 'flip',
    starter: true,
    data: makeGrowingSproutFlip() as unknown as Record<string, unknown>,
  },
  {
    id: 'b20000000003',
    name: 'Rainy Roof Beat',
    created_at: 1730000003,
    type: 'song',
    starter: true,
    data: {
      type: 'song',
      pattern: {
        v: 1,
        steps: 8,
        tempo: 104,
        scale: 'pentatonic',
        voice: 'marimba',
        notes: [
          [1, 0, 0, 0, 1, 0, 3, 0],
          [0, 0, 1, 0, 0, 0, 1, 0],
          [0, 1, 0, 0, 0, 2, 0, 0],
          [0, 0, 0, 1, 0, 0, 0, 1],
          [1, 0, 0, 0, 0, 0, 0, 0],
        ],
        drums: [
          [1, 0, 0, 0, 1, 0, 0, 0],
          [0, 0, 1, 0, 0, 0, 1, 0],
          [0, 1, 0, 1, 0, 1, 0, 1],
        ],
      },
    },
  },
  {
    id: 'b20000000004',
    name: 'Frog Hop Groove',
    created_at: 1730000004,
    type: 'song',
    starter: true,
    data: {
      type: 'song',
      pattern: {
        v: 1,
        steps: 8,
        tempo: 118,
        scale: 'warm',
        voice: 'kalimba',
        notes: [
          [0, 0, 2, 0, 0, 0, 1, 0],
          [0, 1, 0, 0, 0, 1, 0, 0],
          [1, 0, 0, 1, 1, 0, 0, 0],
          [0, 0, 0, 0, 0, 0, 0, 1],
          [1, 0, 0, 0, 1, 0, 0, 0],
        ],
        drums: [
          [1, 0, 0, 1, 1, 0, 0, 0],
          [0, 0, 1, 0, 0, 0, 2, 0],
          [1, 1, 0, 1, 1, 1, 0, 1],
        ],
      },
    },
  },
  {
    id: 'b20000000005',
    name: 'Twinkle Lantern',
    created_at: 1730000005,
    type: 'sheet',
    starter: true,
    data: {
      type: 'sheet',
      score: {
        v: 1,
        tempo: 98,
        notes: [
          { p: 0, d: 2 },
          { p: 0, d: 2 },
          { p: 7, d: 2 },
          { p: 7, d: 2 },
          { p: 9, d: 2 },
          { p: 9, d: 2 },
          { p: 7, d: 4 },
          { p: 5, d: 2 },
          { p: 5, d: 2 },
          { p: 4, d: 2 },
          { p: 4, d: 2 },
          { p: 2, d: 2 },
          { p: 2, d: 2 },
          { p: 0, d: 4 },
        ],
      },
    },
  },
  {
    id: 'b20000000006',
    name: 'Meadow Picnic Show',
    created_at: 1730000006,
    type: 'stage',
    starter: true,
    data: {
      type: 'stage',
      backdropId: 'meadow',
      actors: [
        { uid: 'act-1', creationId: 'a10000000001', x: 180, y: 270, scale: 0.9, flip: false },
        { uid: 'act-2', creationId: 'a10000000002', x: 480, y: 230, scale: 0.85, flip: true },
        { uid: 'act-3', creationId: 'a10000000004', x: 340, y: 260, scale: 0.85, flip: false },
      ],
      props: [
        { id: 'pr-1', stampId: 'teacup', x: 330, y: 340, scale: 0.85, rotation: -4 },
        { id: 'pr-2', stampId: 'sun', x: 640, y: 74, scale: 0.9, rotation: 8 },
      ],
      frames: [],
    },
  },
];

/**
 * 12 Visual Drawing Stencils (faint kraft-pencil guide layers inside Sketch Pad).
 */
export const DRAWING_STENCILS: DrawingStencil[] = [
  {
    id: 'half-butterfly',
    title: 'Half a Butterfly',
    hint: 'Trace one wing with 2x mirror on and watch both wings appear.',
    recommendedFold: 2,
    category: 'critter',
    paths: [
      [{ x: 450, y: 200 }, { x: 450, y: 520 }],
      [{ x: 450, y: 260 }, { x: 310, y: 170 }, { x: 200, y: 250 }, { x: 250, y: 360 }, { x: 450, y: 360 }],
      [{ x: 450, y: 360 }, { x: 290, y: 380 }, { x: 250, y: 495 }, { x: 360, y: 520 }, { x: 450, y: 460 }],
      [{ x: 450, y: 210 }, { x: 410, y: 140 }],
    ],
  },
  {
    id: 'snowflake-star',
    title: 'Snowflake Mandala',
    hint: 'Use 4x mirror fold to turn tiny doodles into a giant paper doily.',
    recommendedFold: 4,
    category: 'craft',
    paths: [
      [{ x: 450, y: 360 }, { x: 260, y: 180 }],
      [{ x: 350, y: 265 }, { x: 350, y: 190 }],
      [{ x: 350, y: 265 }, { x: 270, y: 265 }],
      [{ x: 450, y: 360 }, { x: 450, y: 140 }],
      [{ x: 450, y: 360 }, { x: 220, y: 360 }],
    ],
  },
  {
    id: 'friendly-monster',
    title: 'Finish the Monster',
    hint: 'Give this goofy blob three eyes, funky horns, or silly shoes.',
    recommendedFold: 1,
    category: 'critter',
    paths: [
      [{ x: 320, y: 560 }, { x: 290, y: 340 }, { x: 340, y: 190 }, { x: 450, y: 160 }, { x: 560, y: 190 }, { x: 610, y: 340 }, { x: 580, y: 560 }],
      [{ x: 350, y: 560 }, { x: 350, y: 630 }, { x: 310, y: 630 }],
      [{ x: 550, y: 560 }, { x: 550, y: 630 }, { x: 590, y: 630 }],
      [{ x: 380, y: 390 }, { x: 450, y: 430 }, { x: 520, y: 390 }],
    ],
  },
  {
    id: 'paper-mask',
    title: 'Paper Animal Mask',
    hint: 'Draw stripes, whiskers, and ears with 2x mirror symmetry.',
    recommendedFold: 2,
    category: 'craft',
    paths: [
      [{ x: 450, y: 170 }, { x: 300, y: 200 }, { x: 240, y: 340 }, { x: 280, y: 500 }, { x: 450, y: 560 }],
      [{ x: 330, y: 210 }, { x: 260, y: 110 }, { x: 375, y: 175 }],
      [{ x: 330, y: 330 }, { x: 370, y: 315 }, { x: 395, y: 340 }, { x: 365, y: 360 }, { x: 330, y: 330 }],
    ],
  },
  {
    id: 'cardboard-castle',
    title: 'Cardboard Castle',
    hint: 'Colour the towers, draw a drawbridge, or turn it into a Marker World.',
    recommendedFold: 1,
    category: 'world',
    paths: [
      [{ x: 180, y: 580 }, { x: 180, y: 260 }, { x: 290, y: 260 }, { x: 290, y: 350 }, { x: 610, y: 350 }, { x: 610, y: 260 }, { x: 720, y: 260 }, { x: 720, y: 580 }, { x: 180, y: 580 }],
      [{ x: 180, y: 260 }, { x: 235, y: 160 }, { x: 290, y: 260 }],
      [{ x: 610, y: 260 }, { x: 665, y: 160 }, { x: 720, y: 260 }],
      [{ x: 395, y: 580 }, { x: 395, y: 455 }, { x: 450, y: 425 }, { x: 505, y: 455 }, { x: 505, y: 580 }],
    ],
  },
  {
    id: 'rocket-ship',
    title: 'Cardboard Rocket',
    hint: 'Add a cozy window and draw who is flying to the moon.',
    recommendedFold: 2,
    category: 'pal',
    paths: [
      [{ x: 450, y: 110 }, { x: 365, y: 250 }, { x: 365, y: 500 }, { x: 450, y: 500 }],
      [{ x: 365, y: 410 }, { x: 280, y: 530 }, { x: 365, y: 500 }],
      [{ x: 450, y: 290 }, { x: 405, y: 315 }, { x: 405, y: 365 }, { x: 450, y: 390 }],
    ],
  },
  {
    id: 'silly-bus',
    title: 'Critter Bus',
    hint: 'Draw animals peeking out of every square window.',
    recommendedFold: 1,
    category: 'craft',
    paths: [
      [{ x: 170, y: 480 }, { x: 170, y: 260 }, { x: 710, y: 260 }, { x: 740, y: 360 }, { x: 740, y: 480 }, { x: 170, y: 480 }],
      [{ x: 220, y: 300 }, { x: 320, y: 300 }, { x: 320, y: 380 }, { x: 220, y: 380 }, { x: 220, y: 300 }],
      [{ x: 360, y: 300 }, { x: 460, y: 300 }, { x: 460, y: 380 }, { x: 360, y: 380 }, { x: 360, y: 300 }],
      [{ x: 500, y: 300 }, { x: 600, y: 300 }, { x: 600, y: 380 }, { x: 500, y: 380 }, { x: 500, y: 300 }],
      [{ x: 270, y: 510 }, { x: 310, y: 495 }, { x: 310, y: 535 }, { x: 270, y: 535 }, { x: 270, y: 510 }],
      [{ x: 600, y: 510 }, { x: 640, y: 495 }, { x: 640, y: 535 }, { x: 600, y: 535 }, { x: 600, y: 510 }],
    ],
  },
  {
    id: 'submarine',
    title: 'Yellow Submarine',
    hint: 'Draw sea turtles, bubbles, and deep-sea fish outside.',
    recommendedFold: 1,
    category: 'critter',
    paths: [
      [{ x: 240, y: 390 }, { x: 300, y: 310 }, { x: 600, y: 310 }, { x: 670, y: 390 }, { x: 600, y: 470 }, { x: 300, y: 470 }, { x: 240, y: 390 }],
      [{ x: 410, y: 310 }, { x: 410, y: 220 }, { x: 500, y: 220 }, { x: 500, y: 310 }],
      [{ x: 455, y: 220 }, { x: 455, y: 155 }, { x: 505, y: 155 }],
      [{ x: 380, y: 390 }, { x: 415, y: 360 }, { x: 450, y: 390 }, { x: 415, y: 420 }, { x: 380, y: 390 }],
    ],
  },
  {
    id: 'dancing-pal',
    title: 'Dancing Paper Pal',
    hint: 'Give your Pal a fun hat, wild sleeves, and big dancing boots.',
    recommendedFold: 2,
    category: 'pal',
    paths: [
      [{ x: 450, y: 155 }, { x: 395, y: 185 }, { x: 395, y: 240 }, { x: 450, y: 265 }],
      [{ x: 450, y: 270 }, { x: 360, y: 280 }, { x: 340, y: 440 }, { x: 450, y: 440 }],
      [{ x: 360, y: 300 }, { x: 240, y: 255 }],
      [{ x: 390, y: 440 }, { x: 365, y: 600 }],
    ],
  },
  {
    id: 'garden-beetle',
    title: 'Garden Beetle',
    hint: 'Paint polka dots or zig-zag stripes on both halves of the shell.',
    recommendedFold: 2,
    category: 'critter',
    paths: [
      [{ x: 450, y: 180 }, { x: 345, y: 230 }, { x: 310, y: 375 }, { x: 350, y: 520 }, { x: 450, y: 560 }],
      [{ x: 450, y: 180 }, { x: 450, y: 560 }],
      [{ x: 330, y: 280 }, { x: 240, y: 250 }],
      [{ x: 315, y: 375 }, { x: 225, y: 385 }],
      [{ x: 340, y: 475 }, { x: 255, y: 525 }],
    ],
  },
  {
    id: 'world-jumps',
    title: 'Bouncy World Map',
    hint: 'Trace black ground, green bounce pads, and a blue goal flag.',
    recommendedFold: 1,
    category: 'world',
    paths: [
      [{ x: 90, y: 560 }, { x: 310, y: 560 }],
      [{ x: 360, y: 450 }, { x: 510, y: 450 }],
      [{ x: 560, y: 320 }, { x: 800, y: 320 }],
      [{ x: 720, y: 320 }, { x: 720, y: 210 }, { x: 785, y: 238 }, { x: 720, y: 266 }],
    ],
  },
  {
    id: 'sleepy-dragon',
    title: 'Cozy Dragon',
    hint: 'Add scales, tiny wings, and puffs of rainbow smoke.',
    recommendedFold: 1,
    category: 'critter',
    paths: [
      [{ x: 250, y: 510 }, { x: 320, y: 390 }, { x: 480, y: 370 }, { x: 590, y: 440 }, { x: 640, y: 520 }, { x: 250, y: 510 }],
      [{ x: 290, y: 395 }, { x: 260, y: 260 }, { x: 350, y: 230 }, { x: 380, y: 310 }, { x: 350, y: 385 }],
      [{ x: 430, y: 370 }, { x: 470, y: 240 }, { x: 565, y: 320 }, { x: 520, y: 390 }],
      [{ x: 640, y: 510 }, { x: 740, y: 485 }, { x: 765, y: 445 }],
    ],
  },
];

/**
 * 14 Creative Starter Ideas (researched from Pok Pok, Chrome Music Lab, Bandimal, Draw & Tell, FlipaClip, Sago Mini).
 */
export const STARTER_IDEAS: StarterIdea[] = [
  {
    id: 'idea-kandinsky',
    title: 'Paint a Singing Rainbow',
    prompt: 'Draw big circles and wavy lines that turn into chimes and flute notes.',
    category: 'music',
    inspiredBy: 'Kandinsky Sound Art',
    doorColor: '#cfe3f8',
    icon: 'soundpaint',
    targetRoute: 'soundpaint',
  },
  {
    id: 'idea-bandimal',
    title: 'Start a Critter Band',
    prompt: 'Tap Frog, Owl, Fox, and Bird to build a goofy woodland groove.',
    category: 'music',
    inspiredBy: 'Animal Loop Orchestra',
    doorColor: '#ffe2a8',
    icon: 'band',
    targetRoute: 'band',
  },
  {
    id: 'idea-puppet-picnic',
    title: 'Direct a Puppet Show',
    prompt: 'Pick a cut-paper backdrop, drop in your Pals, and record a tiny play.',
    category: 'story',
    inspiredBy: 'Three-Act Puppet Stage',
    doorColor: '#ffd9d2',
    icon: 'stage',
    targetRoute: 'stage',
  },
  {
    id: 'idea-mirror-butterfly',
    title: 'Mirror Wing Creature',
    prompt: 'Switch on 2x mirror fold and draw a butterfly or silly bug in seconds.',
    category: 'draw',
    inspiredBy: 'Symmetry Paper Fold',
    doorColor: '#d6f0c2',
    icon: 'mirror',
    targetRoute: 'sketch',
    targetParam: 'half-butterfly',
  },
  {
    id: 'idea-bounce-flip',
    title: 'Bouncing Ball Flipbook',
    prompt: 'Open the 8-page Bouncing Berry loop and draw a hat or face on every page.',
    category: 'animate',
    inspiredBy: 'Flipbook Starter Grid',
    doorColor: '#ffe9c4',
    icon: 'flip',
    targetRoute: 'flip',
    targetParam: 'b20000000001',
  },
  {
    id: 'idea-sprout-flip',
    title: 'Grow a Secret Flower',
    prompt: 'Trace the Growing Sprout flipbook and make it bloom into a silly monster.',
    category: 'animate',
    inspiredBy: 'Stop-Motion Seed Loop',
    doorColor: '#c9ecd0',
    icon: 'leaf',
    targetRoute: 'flip',
    targetParam: 'b20000000002',
  },
  {
    id: 'idea-snowflake-doily',
    title: '4-Way Paper Snowflake',
    prompt: 'Turn on 4x mirror fold and make lacy patterns like folded scissor-paper.',
    category: 'craft',
    inspiredBy: 'Folded Paper Cutouts',
    doorColor: '#efe3ff',
    icon: 'stencil',
    targetRoute: 'sketch',
    targetParam: 'snowflake-star',
  },
  {
    id: 'idea-monster-finish',
    title: 'Finish the Mystery Blob',
    prompt: 'Start from a faint wobbly shape and turn it into a hopping Critter.',
    category: 'draw',
    inspiredBy: 'Finish-the-Doodle Prompt',
    doorColor: '#ffe2a8',
    icon: 'critter',
    targetRoute: 'sketch',
    targetParam: 'friendly-monster',
  },
  {
    id: 'idea-world-remix',
    title: 'Play a Hill as a Song',
    prompt: 'Jump across Sunny Meadow, then press Remix to hear the hills sing.',
    category: 'music',
    inspiredBy: 'Terrain-to-Melody Toy',
    doorColor: '#fff3b8',
    icon: 'world',
    targetRoute: 'play',
    targetParam: 'a10000000006',
  },
  {
    id: 'idea-color-potion',
    title: 'Mix a New Paint Colour',
    prompt: 'Blend two paper pigments in the Colour Mixer and give your shade a story.',
    category: 'craft',
    inspiredBy: 'Montessori Colour Lab',
    doorColor: '#f3e3c2',
    icon: 'mix',
    targetRoute: 'look',
  },
  {
    id: 'idea-quick-warmup',
    title: 'Ten-Second Sketch Sprint',
    prompt: 'Loosen up with fat markers and silly prompts. Go untimed in Calm mode.',
    category: 'draw',
    inspiredBy: 'Gesture Warmup Strip',
    doorColor: '#ffd9d2',
    icon: 'quickdraw',
    targetRoute: 'quickdraw',
  },
  {
    id: 'idea-cardboard-pal',
    title: 'Make a Brass-Pin Puppet',
    prompt: 'Open Cardboard Bot and swing its arms and legs with springy paper pins.',
    category: 'animate',
    inspiredBy: 'Paper Brad Puppets',
    doorColor: '#cfe3f8',
    icon: 'puppet',
    targetRoute: 'play',
    targetParam: 'a10000000003',
  },
  {
    id: 'idea-collage-town',
    title: 'Stamp a Storybook Town',
    prompt: 'Layer paper suns, tents, bridges, and wildflowers right on the Sketch Pad.',
    category: 'story',
    inspiredBy: 'Sticker Book Collage',
    doorColor: '#d6f0c2',
    icon: 'stamp',
    targetRoute: 'sketch',
    targetParam: 'cardboard-castle',
  },
  {
    id: 'idea-folk-tune',
    title: 'Flip a Tune Backwards',
    prompt: 'Open a traditional folk melody in Song Book and hear it upside-down.',
    category: 'music',
    inspiredBy: 'Playful Music Toybox',
    doorColor: '#fff3b8',
    icon: 'songbook',
    targetRoute: 'music',
    targetParam: 'sheet',
  },
];

/**
 * 6 Looking Shelf Artworks using our 6 generated local cut-paper illustrations.
 */
export const LOOKING_ARTWORKS: LookingArtwork[] = [
  {
    id: 'still-life',
    title: 'Blue Pitcher and Lemons',
    maker: 'Paper Cut Studio',
    year: 'Cut Construction Paper',
    imageUrl: GENERATED_BACKDROPS.stillLife,
    story: 'Notice how bright yellow lemons pop against deep royal blue paper. Cutting big simple leaf shapes makes the whole table feel lively without drawing tiny lines.',
    tryThis: 'Try placing one bright warm colour next to a cool dark background on your Sketch Pad.',
    swatches: [
      { name: 'Pitcher Sky', hex: '#3d8fd6' },
      { name: 'Lemon Sun', hex: '#f4b63f' },
      { name: 'Cherry Berry', hex: '#e2574c' },
      { name: 'Olive Leaf', hex: '#3f9b5f' },
    ],
  },
  {
    id: 'folk-town',
    title: 'Crooked Paper Village',
    maker: 'Storybook Collage',
    year: 'Layered Matte Paper',
    imageUrl: GENERATED_BACKDROPS.folkTown,
    story: 'Every house leans just a little bit, like a friendly crowd standing together. A curvy blue brook winds across the bottom to lead your eyes over the tiny bridge.',
    tryThis: 'Draw three tilted houses side by side with different roof shapes and bright doors.',
    swatches: [
      { name: 'Ochre Roof', hex: '#f07c38' },
      { name: 'Plum Wall', hex: '#8a5fbf' },
      { name: 'Brook Blue', hex: '#3d8fd6' },
      { name: 'Meadow Green', hex: '#3f9b5f' },
    ],
  },
  {
    id: 'sunny-meadow',
    title: 'Layered Hills at Noon',
    maker: 'Cut-Paper Landscape',
    year: 'Torn Edge Collage',
    imageUrl: GENERATED_BACKDROPS.meadow,
    story: 'When you stack five shades of green paper from dark to light, flat shapes suddenly look like miles of rolling hills. Tiny red dots become a whole field of flowers.',
    tryThis: 'Stack three wavy bands of colour from bottom to top to make your own backdrop.',
    swatches: [
      { name: 'Warm Sun', hex: '#f4b63f' },
      { name: 'Pine Shadow', hex: '#2c7646' },
      { name: 'Sprout Hill', hex: '#3f9b5f' },
      { name: 'Poppy Dot', hex: '#e2574c' },
    ],
    backdropEligible: true,
  },
  {
    id: 'starry-hills',
    title: 'Quiet Moon Over Pines',
    maker: 'Night Paper Craft',
    year: 'Layered Silhouette',
    imageUrl: GENERATED_BACKDROPS.nightSky,
    story: 'Dark plum and indigo paper make the tiny cream stars and golden crescent moon feel cozy and glowing without needing bright neon colours.',
    tryThis: 'Fill a page with dark blue or plum first, then add white chalk stars on top.',
    swatches: [
      { name: 'Night Ink', hex: '#2b2a33' },
      { name: 'Sleepy Plum', hex: '#8a5fbf' },
      { name: 'Pine Teal', hex: '#2e9f99' },
      { name: 'Moon Gold', hex: '#f4b63f' },
    ],
    backdropEligible: true,
  },
  {
    id: 'ocean-cove',
    title: 'Red Lighthouse and Waves',
    maker: 'Torn Paper Seascape',
    year: 'Scallop Wave Study',
    imageUrl: GENERATED_BACKDROPS.oceanCove,
    story: 'Repeating one bumpy wave shape over and over creates rhythm, just like a song. One tall red-and-white stripe stands out immediately in a sea of cool blues.',
    tryThis: 'Make a sea of repeating curves, then hide one tiny red boat in the waves.',
    swatches: [
      { name: 'Lighthouse Red', hex: '#e2574c' },
      { name: 'Wave Teal', hex: '#2e9f99' },
      { name: 'Sky Foam', hex: '#3d8fd6' },
      { name: 'Sandy Kraft', hex: '#c9a274' },
    ],
    backdropEligible: true,
  },
  {
    id: 'treehouse',
    title: 'Lanterns in the Canopy',
    maker: 'Woodland Diorama',
    year: 'Cut Leaf Collage',
    imageUrl: GENERATED_BACKDROPS.treehouse,
    story: 'Hundreds of simple almond-shaped paper leaves layered around a warm kraft trunk create a secret hideout. Warm yellow windows make the tiny room feel welcoming.',
    tryThis: 'Draw a tree trunk first, then stamp leaves all around to hide a secret clubhouse.',
    swatches: [
      { name: 'Kraft Bark', hex: '#a9835a' },
      { name: 'Canopy Leaf', hex: '#3f9b5f' },
      { name: 'Lantern Glow', hex: '#f4b63f' },
      { name: 'Dotted Cream', hex: '#f7f1e1' },
    ],
    backdropEligible: true,
  },
];

export const COLOUR_LESSONS: ColourLesson[] = [
  {
    id: 'lesson-warm-cool',
    title: 'Warm Sun vs Cool Sky',
    summary: 'Warm colours like sun yellow and berry red step forward. Cool colours like river sky and teal step back quietly.',
    artworkId: 'still-life',
    leftHex: '#f4b63f',
    leftName: 'Warm Sun',
    rightHex: '#3d8fd6',
    rightName: 'River Sky',
    tip: 'Mix Warm Sun and River Sky in the mixer below to grow a fresh Garden Leaf green.',
  },
  {
    id: 'lesson-quiet-night',
    title: 'Cozy Night Glow',
    summary: 'Deep plum and dark ink make a small spot of golden yellow feel like a real lantern.',
    artworkId: 'starry-hills',
    leftHex: '#8a5fbf',
    leftName: 'Soft Plum',
    rightHex: '#f4b63f',
    rightName: 'Moon Gold',
    tip: 'Try pairing a tiny bright shape with lots of dark quiet space.',
  },
  {
    id: 'lesson-rhythm-waves',
    title: 'Colour Rhythm',
    summary: 'Switching between two sister colours, like sky blue and pond teal, makes water feel like it is swaying.',
    artworkId: 'ocean-cove',
    leftHex: '#3d8fd6',
    leftName: 'Sky Foam',
    rightHex: '#2e9f99',
    rightName: 'Pond Teal',
    tip: 'Use one surprise red shape to give your eyes a place to land.',
  },
  {
    id: 'lesson-meadow-layers',
    title: 'Stacking Paper Hills',
    summary: 'Lighter greens look sunny and close, while deeper greens feel like cool shade under tall trees.',
    artworkId: 'sunny-meadow',
    leftHex: '#3f9b5f',
    leftName: 'Garden Leaf',
    rightHex: '#f4b63f',
    rightName: 'Warm Sun',
    tip: 'Add a dab of yellow to green for bright spring sprouts.',
  },
  {
    id: 'lesson-earth-kraft',
    title: 'Earthy Paper Friends',
    summary: 'Warm kraft brown and cream paper calm down loud colours so every house in a village feels like it belongs.',
    artworkId: 'folk-town',
    leftHex: '#e2574c',
    leftName: 'Wild Berry',
    rightHex: '#f4b63f',
    rightName: 'Honey Sun',
    tip: 'Blend Berry and Sun to make warm Tangerine Clay for rooftops.',
  },
  {
    id: 'lesson-berry-plum',
    title: 'Twilight Berries',
    summary: 'Mixing sky blue into berry red turns bright afternoon fruit into sleepy evening plum.',
    artworkId: 'treehouse',
    leftHex: '#e2574c',
    leftName: 'Wild Berry',
    rightHex: '#3d8fd6',
    rightName: 'River Sky',
    tip: 'Use plum for shadows instead of plain black ink.',
  },
];

export const TRADITIONAL_TUNES: TraditionalTune[] = [
  {
    id: 'tune-twinkle',
    title: 'Twinkle Lantern',
    origin: 'Traditional Lullaby',
    story: 'A gentle climbing melody with big open skips that sounds lovely on bells or marimba.',
    score: {
      v: 1,
      tempo: 96,
      notes: [
        { p: 0, d: 2 }, { p: 0, d: 2 }, { p: 7, d: 2 }, { p: 7, d: 2 },
        { p: 9, d: 2 }, { p: 9, d: 2 }, { p: 7, d: 4 },
        { p: 5, d: 2 }, { p: 5, d: 2 }, { p: 4, d: 2 }, { p: 4, d: 2 },
        { p: 2, d: 2 }, { p: 2, d: 2 }, { p: 0, d: 4 },
      ],
    },
  },
  {
    id: 'tune-boat',
    title: 'Rowing on the Brook',
    origin: 'Folk Round',
    story: 'Try turning on Round mode in Song Book so a second friendly voice chases the first.',
    score: {
      v: 1,
      tempo: 108,
      notes: [
        { p: 0, d: 3 }, { p: 0, d: 3 }, { p: 0, d: 2 }, { p: 2, d: 1 }, { p: 4, d: 3 },
        { p: 4, d: 2 }, { p: 2, d: 1 }, { p: 4, d: 2 }, { p: 5, d: 1 }, { p: 7, d: 6 },
      ],
    },
  },
  {
    id: 'tune-bells',
    title: 'Paper Bells',
    origin: 'Morning Round',
    story: 'Four simple phrases that echo back and forth like bells in a quiet paper town.',
    score: {
      v: 1,
      tempo: 104,
      notes: [
        { p: 0, d: 2 }, { p: 2, d: 2 }, { p: 4, d: 2 }, { p: 0, d: 2 },
        { p: 4, d: 2 }, { p: 5, d: 2 }, { p: 7, d: 4 },
        { p: 7, d: 1 }, { p: 9, d: 1 }, { p: 7, d: 1 }, { p: 5, d: 1 }, { p: 4, d: 2 }, { p: 0, d: 2 },
      ],
    },
  },
  {
    id: 'tune-rain',
    title: 'Raindrop Polka',
    origin: 'Playroom Skipping Song',
    story: 'Short bouncy hops that sound great when flipped upside-down or played backwards.',
    score: {
      v: 1,
      tempo: 116,
      notes: [
        { p: 7, d: 2 }, { p: 4, d: 2 }, { p: 7, d: 2 }, { p: 9, d: 2 },
        { p: 7, d: 4 }, { p: 4, d: 4 },
        { p: 5, d: 2 }, { p: 2, d: 2 }, { p: 4, d: 2 }, { p: 2, d: 2 },
        { p: 0, d: 6 },
      ],
    },
  },
];

export const SOUND_PAINT_STARTERS: { id: string; title: string; shapes: SoundShape[] }[] = [
  {
    id: 'raindrop-song',
    title: 'Raindrop Song',
    shapes: [
      {
        id: 'sp-1',
        instrument: 'chime',
        colour: '#f4b63f',
        kind: 'circle',
        dots: Array.from({ length: 16 }, (_, i) => ({ x: 120 + Math.cos((i / 15) * 6.28) * 34, y: 120 + Math.sin((i / 15) * 6.28) * 34 })),
        cx: 120, cy: 120, minX: 86, maxX: 154,
      },
      {
        id: 'sp-2',
        instrument: 'marimba',
        colour: '#3f9b5f',
        kind: 'line',
        dots: [{ x: 185, y: 245 }, { x: 260, y: 200 }, { x: 335, y: 235 }],
        cx: 260, cy: 226, minX: 185, maxX: 335,
      },
      {
        id: 'sp-3',
        instrument: 'flute',
        colour: '#3d8fd6',
        kind: 'circle',
        dots: Array.from({ length: 16 }, (_, i) => ({ x: 430 + Math.cos((i / 15) * 6.28) * 38, y: 150 + Math.sin((i / 15) * 6.28) * 38 })),
        cx: 430, cy: 150, minX: 392, maxX: 468,
      },
      {
        id: 'sp-4',
        instrument: 'pluck',
        colour: '#e2574c',
        kind: 'triangle',
        dots: [{ x: 560, y: 290 }, { x: 605, y: 205 }, { x: 650, y: 290 }, { x: 560, y: 290 }],
        cx: 605, cy: 260, minX: 560, maxX: 650,
      },
    ],
  },
  {
    id: 'mountain-echo',
    title: 'Mountain Echo',
    shapes: [
      {
        id: 'me-1',
        instrument: 'flute',
        colour: '#3d8fd6',
        kind: 'line',
        dots: [{ x: 80, y: 310 }, { x: 200, y: 140 }, { x: 320, y: 300 }],
        cx: 200, cy: 250, minX: 80, maxX: 320,
      },
      {
        id: 'me-2',
        instrument: 'chime',
        colour: '#f4b63f',
        kind: 'circle',
        dots: Array.from({ length: 16 }, (_, i) => ({ x: 370 + Math.cos((i / 15) * 6.28) * 30, y: 110 + Math.sin((i / 15) * 6.28) * 30 })),
        cx: 370, cy: 110, minX: 340, maxX: 400,
      },
      {
        id: 'me-3',
        instrument: 'marimba',
        colour: '#3f9b5f',
        kind: 'line',
        dots: [{ x: 420, y: 295 }, { x: 540, y: 165 }, { x: 660, y: 295 }],
        cx: 540, cy: 252, minX: 420, maxX: 660,
      },
    ],
  },
];

export const BAND_PRESETS: { id: string; title: string; tempo: number; channels: BandChannel[] }[] = [
  {
    id: 'forest-walk',
    title: 'Forest Walk',
    tempo: 112,
    channels: [
      { id: 'ch-frog', name: 'Mossy Frog', animal: 'frog', colour: '#3f9b5f', enabled: true, steps: [1, 0, 0, 2, 1, 0, 3, 0] },
      { id: 'ch-owl', name: 'Pip Owl', animal: 'owl', colour: '#8a5fbf', enabled: true, steps: [0, 0, 4, 0, 0, 3, 0, 5] },
      { id: 'ch-fox', name: 'Rusty Fox', animal: 'fox', colour: '#f07c38', enabled: true, steps: [1, 0, 2, 0, 1, 0, 2, 3] },
      { id: 'ch-bird', name: 'Sky Bird', animal: 'bird', colour: '#3d8fd6', enabled: true, steps: [0, 5, 0, 0, 4, 0, 0, 2] },
    ],
  },
  {
    id: 'rainy-bounce',
    title: 'Rainy Bounce',
    tempo: 124,
    channels: [
      { id: 'ch-frog', name: 'Mossy Frog', animal: 'frog', colour: '#3f9b5f', enabled: true, steps: [1, 0, 1, 0, 2, 0, 3, 0] },
      { id: 'ch-owl', name: 'Pip Owl', animal: 'owl', colour: '#8a5fbf', enabled: true, steps: [5, 0, 0, 4, 0, 3, 0, 0] },
      { id: 'ch-fox', name: 'Rusty Fox', animal: 'fox', colour: '#f07c38', enabled: true, steps: [1, 3, 2, 3, 1, 3, 2, 2] },
      { id: 'ch-bird', name: 'Sky Bird', animal: 'bird', colour: '#3d8fd6', enabled: false, steps: [0, 4, 5, 0, 0, 2, 4, 0] },
    ],
  },
  {
    id: 'sleepy-lullaby',
    title: 'Sleepy Lullaby',
    tempo: 82,
    channels: [
      { id: 'ch-frog', name: 'Mossy Frog', animal: 'frog', colour: '#3f9b5f', enabled: true, steps: [1, 0, 0, 0, 2, 0, 0, 0] },
      { id: 'ch-owl', name: 'Pip Owl', animal: 'owl', colour: '#8a5fbf', enabled: true, steps: [0, 0, 3, 0, 0, 0, 4, 0] },
      { id: 'ch-fox', name: 'Rusty Fox', animal: 'fox', colour: '#f07c38', enabled: false, steps: [1, 0, 0, 0, 2, 0, 0, 0] },
      { id: 'ch-bird', name: 'Sky Bird', animal: 'bird', colour: '#3d8fd6', enabled: true, steps: [5, 0, 0, 4, 3, 0, 0, 2] },
    ],
  },
];

export const QUICK_DRAW_PROMPTS = [
  { id: 'qd-1', prompt: 'A cat wearing tiny rain boots', colour: '#f07c38' },
  { id: 'qd-2', prompt: 'A house with chicken legs', colour: '#3f9b5f' },
  { id: 'qd-3', prompt: 'A grumpy cloud with a hat', colour: '#3d8fd6' },
  { id: 'qd-4', prompt: 'A snail carrying a birthday cake', colour: '#e2574c' },
  { id: 'qd-5', prompt: 'A robot watering a giant flower', colour: '#8a5fbf' },
  { id: 'qd-6', prompt: 'A frog sailing in a teacup', colour: '#2e9f99' },
  { id: 'qd-7', prompt: 'A bicycle made of spaghetti', colour: '#f4b63f' },
  { id: 'qd-8', prompt: 'A dragon sipping hot cocoa', colour: '#e2574c' },
];
