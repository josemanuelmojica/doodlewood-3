import type {
  CraftAccessoryId,
  CraftBodyId,
  CraftDebris,
  CraftEyeId,
  CraftHeadgearId,
  CraftMaterialId,
  CraftMouthId,
  CraftPartSlot,
  CraftPartTransform,
  CraftRecipe,
  CustomCharacterMove,
  CustomMoveMotion,
  CustomMoveSound,
  MaterialPhysicsState,
} from '../types';
import { buildCraftSvgDefs, CRAFT_MATERIALS, getMaterialFill } from './textures';

export const CRAFT_BODIES: { id: CraftBodyId; label: string }[] = [
  { id: 'frog', label: 'Woodland Frog' },
  { id: 'owl', label: 'Feathered Owl' },
  { id: 'bot', label: 'Cardboard Bot' },
  { id: 'bear', label: 'Button Bear' },
  { id: 'fox', label: 'Paper Fox' },
  { id: 'bunny', label: 'Floppy Bunny' },
  { id: 'cat', label: 'Whisker Cat' },
  { id: 'whale', label: 'Cloud Whale' },
  { id: 'monster', label: 'Friendly Monster' },
  { id: 'sprite', label: 'Leaf Sprite' },
  { id: 'bird', label: 'Song Bird' },
  { id: 'hedgehog', label: 'Pinecone Hedgehog' },
];

export const CRAFT_PALETTES: { id: string; label: string; primary: string; accent: string }[] = [
  { id: 'moss', label: 'Moss & Cream', primary: '#469e62', accent: '#d6f0c2' },
  { id: 'berry', label: 'Berry & Peach', primary: '#dc564c', accent: '#ffd9d2' },
  { id: 'sky', label: 'Sky & Cloud', primary: '#3d8fd6', accent: '#cfe3f8' },
  { id: 'sun', label: 'Marigold & Butter', primary: '#eba934', accent: '#fff3b8' },
  { id: 'plum', label: 'Plum & Lavender', primary: '#8a5fbf', accent: '#efe3ff' },
  { id: 'kraft', label: 'Cardboard & Ochre', primary: '#c59560', accent: '#f3d9b0' },
  { id: 'teal', label: 'Lagoon & Mint', primary: '#2e9f99', accent: '#c9ecd0' },
  { id: 'tangerine', label: 'Fox Orange & Sand', primary: '#e87938', accent: '#ffe9c4' },
  { id: 'cocoa', label: 'Acorn Brown & Cream', primary: '#8b5e3c', accent: '#f7e6c4' },
  { id: 'rose', label: 'Wild Rose & Blush', primary: '#d46883', accent: '#fce0e8' },
  { id: 'slate', label: 'Midnight & Gold', primary: '#3c5173', accent: '#ffe2a8' },
  { id: 'sage', label: 'Meadow Sage & Lemon', primary: '#6f9c76', accent: '#f5ebad' },
];

export const PART_COLOR_SWATCHES: { label: string; hex: string }[] = [
  { label: 'Royal Berry', hex: '#c9473d' },
  { label: 'Marigold Gold', hex: '#e59a24' },
  { label: 'Woodland Moss', hex: '#388751' },
  { label: 'Lagoon Teal', hex: '#288580' },
  { label: 'Storybook Sky', hex: '#367ec2' },
  { label: 'Velvet Plum', hex: '#7a4fb0' },
  { label: 'Warm Apricot', hex: '#e07234' },
  { label: 'Rosy Blush', hex: '#e67d8a' },
  { label: 'Acorn Cocoa', hex: '#7f5333' },
  { label: 'Midnight Ink', hex: '#384663' },
  { label: 'Soft Cream', hex: '#f4e3be' },
  { label: 'Peach Cheek', hex: '#f2a499' },
];

export const CRAFT_EYES: { id: CraftEyeId; label: string; isGoogly?: boolean }[] = [
  { id: 'googly', label: 'Googly Eyes', isGoogly: true },
  { id: 'googly_wide', label: 'Big Googly Eyes', isGoogly: true },
  { id: 'button', label: 'Stitched Buttons' },
  { id: 'paper_dots', label: 'Paper Cut Dots' },
  { id: 'sleepy', label: 'Cozy Sleepy' },
  { id: 'star_cut', label: 'Gold Star Eyes' },
  { id: 'glasses', label: 'Paper Glasses' },
  { id: 'wink', label: 'Happy Wink' },
  { id: 'big_bright', label: 'Bright Cutouts' },
  { id: 'patch', label: 'Felt Eye Patch' },
];

export const CRAFT_MOUTHS: { id: CraftMouthId; label: string }[] = [
  { id: 'smile', label: 'Warm Smile' },
  { id: 'beak', label: 'Folded Beak' },
  { id: 'cat_w', label: 'Whisker Grin' },
  { id: 'surprised', label: 'Little Ooh' },
  { id: 'tooth', label: 'Paper Tooth' },
  { id: 'stitched', label: 'Stitched Yarn' },
  { id: 'whistle', label: 'Happy Whistle' },
  { id: 'grin', label: 'Big Cheer' },
];

export const CRAFT_HEADGEAR: { id: CraftHeadgearId; label: string; materialNote: string }[] = [
  { id: 'none', label: 'No Hat', materialNote: 'paper' },
  { id: 'crown', label: 'Gold Foil Crown', materialNote: 'foil' },
  { id: 'party_hat', label: 'Polka Party Hat', materialNote: 'paper' },
  { id: 'leaf_sprout', label: 'Pressed Leaf', materialNote: 'felt' },
  { id: 'yarn_tuft', label: 'Yarn Pom-Pom', materialNote: 'yarn' },
  { id: 'bow', label: 'Washi Paper Bow', materialNote: 'tape' },
  { id: 'antenna', label: 'Pipe-Cleaner Antenna', materialNote: 'wire' },
  { id: 'acorn_cap', label: 'Cork Acorn Cap', materialNote: 'cork' },
];

export const CRAFT_ACCESSORIES: { id: CraftAccessoryId; label: string }[] = [
  { id: 'none', label: 'None' },
  { id: 'scarf', label: 'Felt Scarf' },
  { id: 'bowtie', label: 'Paper Bowtie' },
  { id: 'cape', label: 'Tissue Cape' },
  { id: 'pocket_patch', label: 'Stitched Pocket' },
  { id: 'wings', label: 'Folded Wings' },
  { id: 'satchel', label: 'Kraft Satchel' },
  { id: 'guitar', label: 'Cardboard Ukulele' },
];

export const CRAFT_PART_SLOTS: { id: CraftPartSlot; label: string; colorable?: boolean }[] = [
  { id: 'headgear', label: 'Hat / Crown', colorable: true },
  { id: 'eyes', label: 'Eyes' },
  { id: 'mouth', label: 'Mouth' },
  { id: 'cheeks', label: 'Rosy Cheeks', colorable: true },
  { id: 'accessory', label: 'Cape / Accessory', colorable: true },
  { id: 'leftArm', label: 'Left Arm' },
  { id: 'rightArm', label: 'Right Arm' },
  { id: 'leftFoot', label: 'Left Foot' },
  { id: 'rightFoot', label: 'Right Foot' },
];

export const CUSTOM_MOVE_MOTIONS: { id: CustomMoveMotion; label: string; hint: string }[] = [
  { id: 'hop', label: 'Bouncy Hop', hint: 'Springy leap with squash on landing' },
  { id: 'wiggle', label: 'Happy Wiggle', hint: 'Side-to-side paper shimmy' },
  { id: 'spin', label: 'Twirl Spin', hint: 'Playful 360 cutout twirl' },
  { id: 'flutter', label: 'Wing Flutter', hint: 'Quick breezy mid-air hover' },
  { id: 'stomp', label: 'March Stomp', hint: 'Rhythmic left-right strut' },
  { id: 'zoom', label: 'Dash Zoom', hint: 'Zip forward and zip back' },
  { id: 'bow', label: 'Stage Bow', hint: 'Polite storybook curtain bow' },
  { id: 'float', label: 'Cloud Float', hint: 'Dreamy gentle bobbing drift' },
];

export const CUSTOM_MOVE_SOUNDS: { id: CustomMoveSound; label: string }[] = [
  { id: 'marimba', label: 'Wood Marimba' },
  { id: 'boing', label: 'Spring Boing' },
  { id: 'chime', label: 'Magic Chime' },
  { id: 'pluck', label: 'Paper Pluck' },
  { id: 'fanfare', label: 'Crown Fanfare' },
  { id: 'footsteps', label: 'Stage Taps' },
];

export interface BodyAnatomyRig {
  faceCenterX: number;
  eyeLeft: { x: number; y: number };
  eyeRight: { x: number; y: number };
  eyeScale: number;
  mouth: { x: number; y: number; scale: number };
  cheekLeft: { x: number; y: number };
  cheekRight: { x: number; y: number };
  cheekR: number;
  headgear: { x: number; y: number; scale: number; tilt: number };
  neckY: number;
  shoulderHalfW: number;
  torsoY: number;
  armLeft: { x: number; y: number };
  armRight: { x: number; y: number };
  armStyle: 'paw' | 'wing' | 'flipper' | 'robot' | 'leaf';
  footLeft: { x: number; y: number };
  footRight: { x: number; y: number };
  footStyle: 'pad' | 'claw' | 'boot' | 'fin';
  bradLeft: { x: number; y: number };
  bradRight: { x: number; y: number };
  /** Horizontal bounds of the face at cheekY, used for anatomy verification */
  faceBoundsAtCheekY: [number, number];
}

export const BODY_RIGS: Record<CraftBodyId, BodyAnatomyRig> = {
  frog: {
    faceCenterX: 150,
    eyeLeft: { x: 112, y: 108 },
    eyeRight: { x: 188, y: 108 },
    eyeScale: 0.96,
    mouth: { x: 150, y: 162, scale: 1.0 },
    cheekLeft: { x: 96, y: 158 },
    cheekRight: { x: 204, y: 158 },
    cheekR: 10,
    headgear: { x: 150, y: 114, scale: 0.72, tilt: 0 },
    neckY: 184,
    shoulderHalfW: 72,
    torsoY: 206,
    armLeft: { x: 68, y: 192 },
    armRight: { x: 232, y: 192 },
    armStyle: 'paw',
    footLeft: { x: 114, y: 254 },
    footRight: { x: 186, y: 254 },
    footStyle: 'pad',
    bradLeft: { x: 80, y: 188 },
    bradRight: { x: 220, y: 188 },
    faceBoundsAtCheekY: [69, 231],
  },
  owl: {
    faceCenterX: 150,
    eyeLeft: { x: 122, y: 134 },
    eyeRight: { x: 178, y: 134 },
    eyeScale: 0.94,
    mouth: { x: 150, y: 158, scale: 0.94 },
    cheekLeft: { x: 102, y: 156 },
    cheekRight: { x: 198, y: 156 },
    cheekR: 9,
    headgear: { x: 150, y: 90, scale: 0.76, tilt: 0 },
    neckY: 184,
    shoulderHalfW: 66,
    torsoY: 204,
    armLeft: { x: 72, y: 184 },
    armRight: { x: 228, y: 184 },
    armStyle: 'wing',
    footLeft: { x: 124, y: 260 },
    footRight: { x: 176, y: 260 },
    footStyle: 'claw',
    bradLeft: { x: 86, y: 174 },
    bradRight: { x: 214, y: 174 },
    faceBoundsAtCheekY: [75, 225],
  },
  bot: {
    faceCenterX: 150,
    eyeLeft: { x: 124, y: 108 },
    eyeRight: { x: 176, y: 108 },
    eyeScale: 0.84,
    mouth: { x: 150, y: 138, scale: 0.82 },
    cheekLeft: { x: 110, y: 130 },
    cheekRight: { x: 190, y: 130 },
    cheekR: 7.5,
    headgear: { x: 150, y: 78, scale: 0.86, tilt: 0 },
    neckY: 164,
    shoulderHalfW: 64,
    torsoY: 208,
    armLeft: { x: 68, y: 198 },
    armRight: { x: 232, y: 198 },
    armStyle: 'robot',
    footLeft: { x: 118, y: 266 },
    footRight: { x: 182, y: 266 },
    footStyle: 'boot',
    bradLeft: { x: 88, y: 184 },
    bradRight: { x: 212, y: 184 },
    faceBoundsAtCheekY: [94, 206],
  },
  bear: {
    faceCenterX: 150,
    eyeLeft: { x: 122, y: 132 },
    eyeRight: { x: 178, y: 132 },
    eyeScale: 0.92,
    mouth: { x: 150, y: 158, scale: 0.95 },
    cheekLeft: { x: 98, y: 154 },
    cheekRight: { x: 202, y: 154 },
    cheekR: 10,
    headgear: { x: 150, y: 94, scale: 0.82, tilt: 0 },
    neckY: 184,
    shoulderHalfW: 72,
    torsoY: 206,
    armLeft: { x: 68, y: 192 },
    armRight: { x: 232, y: 192 },
    armStyle: 'paw',
    footLeft: { x: 116, y: 260 },
    footRight: { x: 184, y: 260 },
    footStyle: 'pad',
    bradLeft: { x: 82, y: 184 },
    bradRight: { x: 218, y: 184 },
    faceBoundsAtCheekY: [70, 230],
  },
  fox: {
    faceCenterX: 150,
    eyeLeft: { x: 122, y: 140 },
    eyeRight: { x: 178, y: 140 },
    eyeScale: 0.88,
    mouth: { x: 150, y: 166, scale: 0.9 },
    cheekLeft: { x: 108, y: 158 },
    cheekRight: { x: 192, y: 158 },
    cheekR: 8.5,
    headgear: { x: 150, y: 106, scale: 0.66, tilt: 0 },
    neckY: 188,
    shoulderHalfW: 66,
    torsoY: 210,
    armLeft: { x: 72, y: 196 },
    armRight: { x: 228, y: 196 },
    armStyle: 'paw',
    footLeft: { x: 118, y: 262 },
    footRight: { x: 182, y: 262 },
    footStyle: 'pad',
    bradLeft: { x: 86, y: 188 },
    bradRight: { x: 214, y: 188 },
    faceBoundsAtCheekY: [76, 224],
  },
  bunny: {
    faceCenterX: 150,
    eyeLeft: { x: 124, y: 138 },
    eyeRight: { x: 176, y: 138 },
    eyeScale: 0.9,
    mouth: { x: 150, y: 164, scale: 0.9 },
    cheekLeft: { x: 102, y: 158 },
    cheekRight: { x: 198, y: 158 },
    cheekR: 9,
    headgear: { x: 150, y: 97, scale: 0.64, tilt: 0 },
    neckY: 186,
    shoulderHalfW: 66,
    torsoY: 208,
    armLeft: { x: 72, y: 194 },
    armRight: { x: 228, y: 194 },
    armStyle: 'paw',
    footLeft: { x: 118, y: 260 },
    footRight: { x: 182, y: 260 },
    footStyle: 'pad',
    bradLeft: { x: 84, y: 186 },
    bradRight: { x: 216, y: 186 },
    faceBoundsAtCheekY: [76, 224],
  },
  cat: {
    faceCenterX: 150,
    eyeLeft: { x: 122, y: 132 },
    eyeRight: { x: 178, y: 132 },
    eyeScale: 0.9,
    mouth: { x: 150, y: 156, scale: 0.92 },
    cheekLeft: { x: 108, y: 147 },
    cheekRight: { x: 192, y: 147 },
    cheekR: 8,
    headgear: { x: 150, y: 95, scale: 0.72, tilt: 0 },
    neckY: 184,
    shoulderHalfW: 68,
    torsoY: 206,
    armLeft: { x: 70, y: 194 },
    armRight: { x: 230, y: 194 },
    armStyle: 'paw',
    footLeft: { x: 118, y: 258 },
    footRight: { x: 182, y: 258 },
    footStyle: 'pad',
    bradLeft: { x: 84, y: 186 },
    bradRight: { x: 216, y: 186 },
    faceBoundsAtCheekY: [74, 226],
  },
  whale: {
    faceCenterX: 142,
    eyeLeft: { x: 110, y: 140 },
    eyeRight: { x: 174, y: 140 },
    eyeScale: 0.9,
    mouth: { x: 142, y: 168, scale: 0.94 },
    cheekLeft: { x: 92, y: 156 },
    cheekRight: { x: 192, y: 156 },
    cheekR: 8.5,
    headgear: { x: 144, y: 96, scale: 0.84, tilt: -4 },
    neckY: 192,
    shoulderHalfW: 74,
    torsoY: 208,
    armLeft: { x: 60, y: 196 },
    armRight: { x: 222, y: 196 },
    armStyle: 'flipper',
    footLeft: { x: 112, y: 244 },
    footRight: { x: 172, y: 244 },
    footStyle: 'fin',
    bradLeft: { x: 76, y: 190 },
    bradRight: { x: 208, y: 190 },
    faceBoundsAtCheekY: [54, 234],
  },
  monster: {
    faceCenterX: 150,
    eyeLeft: { x: 120, y: 134 },
    eyeRight: { x: 180, y: 134 },
    eyeScale: 0.96,
    mouth: { x: 150, y: 162, scale: 1.0 },
    cheekLeft: { x: 98, y: 156 },
    cheekRight: { x: 202, y: 156 },
    cheekR: 9.5,
    headgear: { x: 150, y: 86, scale: 0.78, tilt: 0 },
    neckY: 186,
    shoulderHalfW: 72,
    torsoY: 208,
    armLeft: { x: 66, y: 192 },
    armRight: { x: 234, y: 192 },
    armStyle: 'paw',
    footLeft: { x: 114, y: 260 },
    footRight: { x: 186, y: 260 },
    footStyle: 'pad',
    bradLeft: { x: 82, y: 184 },
    bradRight: { x: 218, y: 184 },
    faceBoundsAtCheekY: [74, 226],
  },
  sprite: {
    faceCenterX: 150,
    eyeLeft: { x: 132, y: 117 },
    eyeRight: { x: 168, y: 117 },
    eyeScale: 0.74,
    mouth: { x: 150, y: 141, scale: 0.74 },
    cheekLeft: { x: 122, y: 131 },
    cheekRight: { x: 178, y: 131 },
    cheekR: 6.8,
    headgear: { x: 150, y: 80, scale: 0.8, tilt: 0 },
    neckY: 168,
    shoulderHalfW: 44,
    torsoY: 212,
    armLeft: { x: 106, y: 196 },
    armRight: { x: 194, y: 196 },
    armStyle: 'leaf',
    footLeft: { x: 124, y: 266 },
    footRight: { x: 176, y: 266 },
    footStyle: 'boot',
    bradLeft: { x: 122, y: 192 },
    bradRight: { x: 178, y: 192 },
    faceBoundsAtCheekY: [106, 194],
  },
  bird: {
    faceCenterX: 146,
    eyeLeft: { x: 120, y: 134 },
    eyeRight: { x: 172, y: 134 },
    eyeScale: 0.9,
    mouth: { x: 146, y: 158, scale: 0.9 },
    cheekLeft: { x: 98, y: 154 },
    cheekRight: { x: 194, y: 154 },
    cheekR: 9,
    headgear: { x: 148, y: 94, scale: 0.8, tilt: -3 },
    neckY: 184,
    shoulderHalfW: 66,
    torsoY: 204,
    armLeft: { x: 70, y: 184 },
    armRight: { x: 222, y: 184 },
    armStyle: 'wing',
    footLeft: { x: 124, y: 252 },
    footRight: { x: 172, y: 252 },
    footStyle: 'claw',
    bradLeft: { x: 84, y: 176 },
    bradRight: { x: 208, y: 176 },
    faceBoundsAtCheekY: [72, 220],
  },
  hedgehog: {
    faceCenterX: 150,
    eyeLeft: { x: 124, y: 142 },
    eyeRight: { x: 176, y: 142 },
    eyeScale: 0.86,
    mouth: { x: 150, y: 166, scale: 0.88 },
    cheekLeft: { x: 104, y: 158 },
    cheekRight: { x: 196, y: 158 },
    cheekR: 8.5,
    headgear: { x: 150, y: 74, scale: 0.82, tilt: 0 },
    neckY: 188,
    shoulderHalfW: 64,
    torsoY: 210,
    armLeft: { x: 76, y: 198 },
    armRight: { x: 224, y: 198 },
    armStyle: 'paw',
    footLeft: { x: 118, y: 256 },
    footRight: { x: 182, y: 256 },
    footStyle: 'pad',
    bradLeft: { x: 90, y: 190 },
    bradRight: { x: 210, y: 190 },
    faceBoundsAtCheekY: [84, 216],
  },
};

export function getBodyRig(body: CraftBodyId): BodyAnatomyRig {
  return BODY_RIGS[body] ?? BODY_RIGS.frog;
}

export const CRAFT_CATALOG_SIZE = 6400;

export const TOTAL_COMBINATORIAL_VARIANTS =
  CRAFT_BODIES.length *
  CRAFT_MATERIALS.length *
  CRAFT_PALETTES.length *
  CRAFT_EYES.length *
  CRAFT_MOUTHS.length *
  CRAFT_HEADGEAR.length *
  CRAFT_ACCESSORIES.length;

const NAME_ADJECTIVES = [
  'Mossy', 'Breezy', 'Sunny', 'Paper', 'Taped', 'Cozy', 'Cardboard', 'Stitched',
  'Wiggly', 'Meadow', 'Acorn', 'Pebble', 'Velvet', 'Origami', 'Lantern', 'Gingham',
  'Button', 'Bramble', 'Clover', 'Pocket', 'Sparkle', 'Mulberry', 'Washi', 'Cedar',
];

const NAME_NOUNS: Record<CraftBodyId, string[]> = {
  frog: ['Hopper', 'Toad', 'Ribbit', 'Puddle'],
  owl: ['Hoot', 'Pip', 'Feather', 'Twigs'],
  bot: ['Clank', 'Gizmo', 'Boxbot', 'Sprocket'],
  bear: ['Bramble', 'Honey', 'Barnaby', 'Mittens'],
  fox: ['Rusty', 'Fennel', 'Brush', 'Copper'],
  bunny: ['Clover', 'Thistle', 'Cotton', 'Nibbles'],
  cat: ['Marmalade', 'Whiskers', 'Pounce', 'Tabby'],
  whale: ['Breeze', 'Cumulus', 'Drift', 'Splash'],
  monster: ['Munch', 'Giggles', 'Bloop', 'Wobble'],
  sprite: ['Fern', 'Dewdrop', 'Sprout', 'Willow'],
  bird: ['Chirp', 'Pippin', 'Lark', 'Wren'],
  hedgehog: ['Prickle', 'Pinecone', 'Nutmeg', 'Truffle'],
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    return [
      parseInt(clean[0] + clean[0], 16) || 120,
      parseInt(clean[1] + clean[1], 16) || 120,
      parseInt(clean[2] + clean[2], 16) || 120,
    ];
  }
  if (clean.length >= 6) {
    return [
      parseInt(clean.slice(0, 2), 16) || 120,
      parseInt(clean.slice(2, 4), 16) || 120,
      parseInt(clean.slice(4, 6), 16) || 120,
    ];
  }
  return [120, 120, 120];
}

function rgbToHex(r: number, g: number, b: number): string {
  const to2 = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${to2(r)}${to2(g)}${to2(b)}`;
}

export function darkenHex(hex: string, factor = 0.45): string {
  const [r, g, b] = parseHexRgb(hex);
  return rgbToHex(r * (1 - factor), g * (1 - factor), b * (1 - factor));
}

export function lightenHex(hex: string, factor = 0.35): string {
  const [r, g, b] = parseHexRgb(hex);
  return rgbToHex(r + (255 - r) * factor, g + (255 - g) * factor, b + (255 - b) * factor);
}

/**
 * Picks a storybook-harmonized color for headgear, capes, or scarves based on the
 * character's primary & accent palette so crowns and capes look coordinated rather than clashing.
 */
export function harmonizePartColor(
  primary: string,
  accent: string,
  role: 'headgear' | 'accessory' | 'cheek'
): string {
  if (role === 'cheek') {
    const [r, g, b] = parseHexRgb(primary);
    // Warm soft peach on cool/green bodies, deeper rose blush on red/pink bodies
    if (r > 190 && g < 120) return '#f7c0b8';
    if (b > 170 && r < 110) return '#f5a8a0';
    return '#f4aba0';
  }
  const key = primary.toLowerCase();
  const accessoryMap: Record<string, string> = {
    '#469e62': '#c9473d', // Moss green -> Royal Berry cape/scarf
    '#dc564c': '#2b7d78', // Berry red -> Deep Lagoon Teal
    '#3d8fd6': '#d98a2b', // Sky blue -> Marigold Gold
    '#eba934': '#7448a8', // Marigold -> Storybook Plum
    '#8a5fbf': '#d97e2b', // Plum -> Warm Amber Gold
    '#c59560': '#347c4e', // Kraft -> Woodland Moss
    '#2e9f99': '#d65d3b', // Lagoon -> Warm Terracotta
    '#e87938': '#2a7b78', // Fox Orange -> Forest Teal
    '#8b5e3c': '#c9473d', // Cocoa -> Berry Red
    '#d46883': '#3a7a5c', // Rose -> Deep Sage
    '#3c5173': '#c9473d', // Midnight -> Crimson Royal
    '#6f9c76': '#c95c3c', // Sage -> Autumn Terracotta
  };
  const headgearMap: Record<string, string> = {
    '#469e62': '#c9473d',
    '#dc564c': '#e5a329',
    '#3d8fd6': '#e5a329',
    '#eba934': '#c9473d',
    '#8a5fbf': '#e5a329',
    '#c59560': '#c9473d',
    '#2e9f99': '#e5a329',
    '#e87938': '#2c7e79',
    '#8b5e3c': '#e5a329',
    '#d46883': '#7448a8',
    '#3c5173': '#e5a329',
    '#6f9c76': '#d46842',
  };
  if (role === 'accessory') {
    return accessoryMap[key] ?? darkenHex(accent, 0.25);
  }
  return headgearMap[key] ?? primary;
}

export function getDefaultMovesForBody(body: CraftBodyId): CustomCharacterMove[] {
  const presets: Record<CraftBodyId, CustomCharacterMove[]> = {
    frog: [
      { id: 'mv-1', name: 'Lilypad Leap', motion: 'hop', height: 48, tilt: 8, speed: 2, squash: 20, sound: 'boing' },
      { id: 'mv-2', name: 'Ribbit Wiggle', motion: 'wiggle', height: 10, tilt: 16, speed: 2, squash: 12, sound: 'pluck' },
      { id: 'mv-3', name: 'Crown Twirl', motion: 'spin', height: 22, tilt: 12, speed: 2, squash: 10, sound: 'fanfare' },
    ],
    owl: [
      { id: 'mv-1', name: 'Moon Flutter', motion: 'flutter', height: 36, tilt: 14, speed: 2, squash: 10, sound: 'chime' },
      { id: 'mv-2', name: 'Wise Bow', motion: 'bow', height: 8, tilt: 20, speed: 1, squash: 12, sound: 'marimba' },
      { id: 'mv-3', name: 'Branch Hop', motion: 'hop', height: 32, tilt: 10, speed: 2, squash: 16, sound: 'pluck' },
    ],
    bot: [
      { id: 'mv-1', name: 'Gear Stomp', motion: 'stomp', height: 18, tilt: 12, speed: 2, squash: 14, sound: 'footsteps' },
      { id: 'mv-2', name: 'Turbo Zoom', motion: 'zoom', height: 14, tilt: 18, speed: 3, squash: 14, sound: 'boing' },
      { id: 'mv-3', name: 'Bolt Spin', motion: 'spin', height: 16, tilt: 10, speed: 2, squash: 8, sound: 'marimba' },
    ],
    sprite: [
      { id: 'mv-1', name: 'Breeze Float', motion: 'float', height: 34, tilt: 12, speed: 1, squash: 8, sound: 'chime' },
      { id: 'mv-2', name: 'Leaf Twirl', motion: 'spin', height: 26, tilt: 14, speed: 2, squash: 10, sound: 'pluck' },
      { id: 'mv-3', name: 'Dewdrop Hop', motion: 'hop', height: 38, tilt: 10, speed: 2, squash: 16, sound: 'marimba' },
    ],
    whale: [
      { id: 'mv-1', name: 'Cloud Float', motion: 'float', height: 36, tilt: 12, speed: 1, squash: 12, sound: 'chime' },
      { id: 'mv-2', name: 'Wave Zoom', motion: 'zoom', height: 18, tilt: 14, speed: 2, squash: 14, sound: 'boing' },
      { id: 'mv-3', name: 'Splash Bow', motion: 'bow', height: 14, tilt: 18, speed: 1, squash: 15, sound: 'marimba' },
    ],
    bunny: [
      { id: 'mv-1', name: 'Clover Hop', motion: 'hop', height: 52, tilt: 10, speed: 2, squash: 22, sound: 'boing' },
      { id: 'mv-2', name: 'Ear Wiggle', motion: 'wiggle', height: 12, tilt: 18, speed: 2, squash: 12, sound: 'pluck' },
      { id: 'mv-3', name: 'Meadow Zoom', motion: 'zoom', height: 20, tilt: 14, speed: 3, squash: 14, sound: 'footsteps' },
    ],
    fox: [
      { id: 'mv-1', name: 'Trail Dash', motion: 'zoom', height: 18, tilt: 16, speed: 3, squash: 14, sound: 'footsteps' },
      { id: 'mv-2', name: 'Pounce Hop', motion: 'hop', height: 42, tilt: 12, speed: 2, squash: 18, sound: 'boing' },
      { id: 'mv-3', name: 'Tail Twirl', motion: 'spin', height: 20, tilt: 12, speed: 2, squash: 10, sound: 'chime' },
    ],
    cat: [
      { id: 'mv-1', name: 'Pounce Hop', motion: 'hop', height: 40, tilt: 10, speed: 2, squash: 18, sound: 'boing' },
      { id: 'mv-2', name: 'Whisker Bow', motion: 'bow', height: 8, tilt: 20, speed: 1, squash: 12, sound: 'pluck' },
      { id: 'mv-3', name: 'Purr Wiggle', motion: 'wiggle', height: 10, tilt: 15, speed: 2, squash: 10, sound: 'marimba' },
    ],
    bear: [
      { id: 'mv-1', name: 'Cozy Stomp', motion: 'stomp', height: 16, tilt: 14, speed: 1, squash: 16, sound: 'footsteps' },
      { id: 'mv-2', name: 'Honey Wiggle', motion: 'wiggle', height: 10, tilt: 16, speed: 2, squash: 14, sound: 'marimba' },
      { id: 'mv-3', name: 'Big Bow', motion: 'bow', height: 8, tilt: 22, speed: 1, squash: 12, sound: 'fanfare' },
    ],
    monster: [
      { id: 'mv-1', name: 'Silly Stomp', motion: 'stomp', height: 24, tilt: 16, speed: 2, squash: 20, sound: 'footsteps' },
      { id: 'mv-2', name: 'Giggle Wiggle', motion: 'wiggle', height: 14, tilt: 22, speed: 3, squash: 18, sound: 'boing' },
      { id: 'mv-3', name: 'Dizzy Spin', motion: 'spin', height: 24, tilt: 14, speed: 2, squash: 12, sound: 'fanfare' },
    ],
    bird: [
      { id: 'mv-1', name: 'Sky Flutter', motion: 'flutter', height: 42, tilt: 14, speed: 3, squash: 10, sound: 'chime' },
      { id: 'mv-2', name: 'Chirp Hop', motion: 'hop', height: 34, tilt: 10, speed: 2, squash: 14, sound: 'pluck' },
      { id: 'mv-3', name: 'Loop Spin', motion: 'spin', height: 28, tilt: 16, speed: 2, squash: 10, sound: 'fanfare' },
    ],
    hedgehog: [
      { id: 'mv-1', name: 'Acorn Roll', motion: 'spin', height: 18, tilt: 14, speed: 2, squash: 14, sound: 'boing' },
      { id: 'mv-2', name: 'Truffle Stomp', motion: 'stomp', height: 14, tilt: 12, speed: 2, squash: 14, sound: 'footsteps' },
      { id: 'mv-3', name: 'Shy Wiggle', motion: 'wiggle', height: 8, tilt: 14, speed: 2, squash: 12, sound: 'pluck' },
    ],
  };
  return presets[body] ?? presets.frog;
}

export interface MoveFrameTransform {
  translateX: number;
  translateY: number;
  rotateDeg: number;
  scaleX: number;
  scaleY: number;
}

/**
 * Pure frame evaluator for any CustomCharacterMove at normalized phase (0..1).
 * Shared by Craft Box live move preview and PlayStageScreen.
 */
export function evaluateCustomMoveFrame(
  move: CustomCharacterMove,
  phase01: number
): MoveFrameTransform {
  const t = ((phase01 % 1) + 1) % 1;
  const tau = t * Math.PI * 2;
  const h = Math.max(0, Math.min(60, move.height));
  const tilt = Math.max(0, Math.min(35, move.tilt));
  const sq = Math.max(0, Math.min(25, move.squash)) / 100;

  switch (move.motion) {
    case 'hop': {
      const arc = Math.sin(t * Math.PI);
      const lift = -h * arc;
      const land = t < 0.14 || t > 0.86;
      return {
        translateX: 0,
        translateY: Math.round(lift * 10) / 10,
        rotateDeg: Math.round(Math.sin(tau) * tilt * 0.45 * 10) / 10,
        scaleX: Number((land ? 1 + sq : 1 - sq * 0.45 * arc).toFixed(3)),
        scaleY: Number((land ? 1 - sq * 0.85 : 1 + sq * 0.55 * arc).toFixed(3)),
      };
    }
    case 'wiggle': {
      const w = Math.sin(tau * 2);
      const lift = -Math.abs(w) * (h * 0.35);
      return {
        translateX: Math.round(w * 10 * 10) / 10,
        translateY: Math.round(lift * 10) / 10,
        rotateDeg: Math.round(w * tilt * 10) / 10,
        scaleX: Number((1 + Math.abs(w) * sq * 0.45).toFixed(3)),
        scaleY: Number((1 - Math.abs(w) * sq * 0.35).toFixed(3)),
      };
    }
    case 'spin': {
      const lift = -Math.sin(t * Math.PI) * h;
      return {
        translateX: 0,
        translateY: Math.round(lift * 10) / 10,
        rotateDeg: Math.round(t * 360),
        scaleX: Number((1 - Math.sin(t * Math.PI) * sq * 0.3).toFixed(3)),
        scaleY: Number((1 + Math.sin(t * Math.PI) * sq * 0.35).toFixed(3)),
      };
    }
    case 'flutter': {
      const hover = -h * (0.45 + 0.55 * Math.sin(t * Math.PI));
      const flap = Math.sin(tau * 4);
      return {
        translateX: Math.round(Math.sin(tau) * 14 * 10) / 10,
        translateY: Math.round((hover + flap * 5) * 10) / 10,
        rotateDeg: Math.round(flap * tilt * 0.65 * 10) / 10,
        scaleX: Number((1 + flap * sq * 0.5).toFixed(3)),
        scaleY: Number((1 - flap * sq * 0.35).toFixed(3)),
      };
    }
    case 'stomp': {
      const step = Math.sin(tau * 2);
      const bounce = -Math.max(0, step) * (h * 0.65);
      const impact = step < -0.5;
      return {
        translateX: Math.round(Math.sin(tau) * 12 * 10) / 10,
        translateY: Math.round(bounce * 10) / 10,
        rotateDeg: Math.round((t < 0.5 ? -1 : 1) * tilt * 0.65 * 10) / 10,
        scaleX: Number((impact ? 1 + sq * 0.85 : 1).toFixed(3)),
        scaleY: Number((impact ? 1 - sq * 0.7 : 1 + Math.max(0, step) * sq * 0.3).toFixed(3)),
      };
    }
    case 'zoom': {
      const sweep = Math.sin(tau);
      const lift = -Math.abs(sweep) * (h * 0.5);
      return {
        translateX: Math.round(sweep * 46 * 10) / 10,
        translateY: Math.round(lift * 10) / 10,
        rotateDeg: Math.round(sweep * tilt * 0.85 * 10) / 10,
        scaleX: Number((1 + Math.abs(sweep) * sq * 0.65).toFixed(3)),
        scaleY: Number((1 - Math.abs(sweep) * sq * 0.4).toFixed(3)),
      };
    }
    case 'bow': {
      const dip = Math.sin(t * Math.PI);
      return {
        translateX: Math.round(dip * 8 * 10) / 10,
        translateY: Math.round(dip * Math.min(18, h * 0.4 + 6) * 10) / 10,
        rotateDeg: Math.round(dip * Math.max(12, tilt) * 10) / 10,
        scaleX: Number((1 + dip * sq * 0.4).toFixed(3)),
        scaleY: Number((1 - dip * sq * 0.55).toFixed(3)),
      };
    }
    case 'float':
    default: {
      const wave = Math.sin(tau);
      const lift = -h * (0.5 + 0.45 * wave);
      return {
        translateX: Math.round(Math.cos(tau) * 10 * 10) / 10,
        translateY: Math.round(lift * 10) / 10,
        rotateDeg: Math.round(Math.sin(tau) * tilt * 0.45 * 10) / 10,
        scaleX: Number((1 - wave * sq * 0.25).toFixed(3)),
        scaleY: Number((1 + wave * sq * 0.25).toFixed(3)),
      };
    }
  }
}

/**
 * Deterministically maps any catalog seed (1..6400+) into a rich, cohesive cut-paper CraftRecipe.
 */
export function recipeFromSeed(seedInput: number): CraftRecipe {
  const seed = Math.max(1, Math.floor(Math.abs(seedInput) || 1));
  const rng = mulberry32(seed * 7919 + 104729);
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)];

  const body = pick(CRAFT_BODIES).id;
  const material = pick(CRAFT_MATERIALS).id;
  const palette = pick(CRAFT_PALETTES);
  const eyes = pick(CRAFT_EYES).id;
  const mouth = pick(CRAFT_MOUTHS).id;
  const headgear = pick(CRAFT_HEADGEAR).id;
  const accessory = pick(CRAFT_ACCESSORIES).id;
  const adj = pick(NAME_ADJECTIVES);
  const noun = pick(NAME_NOUNS[body]);

  return {
    seed,
    name: `${adj} ${noun}`,
    body,
    material,
    primaryColor: palette.primary,
    accentColor: palette.accent,
    eyes,
    mouth,
    headgear,
    accessory,
    stitched: rng() > 0.35,
    brassBrads: rng() > 0.28,
    customMoves: getDefaultMovesForBody(body),
  };
}

export function createEmptyPhysicsState(): MaterialPhysicsState {
  return {
    cuts: [],
    poppedEyes: { left: false, right: false },
    looseBeads: [],
    debris: [],
    detachedLimbs: { left: false, right: false },
    detachedHeadgear: false,
    foldedSymmetry: false,
    lastEventMessage: null,
  };
}

function pointToSegmentDistance(
  px: number,
  py: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number
): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

/**
 * Real-world Craft Material Scissor Physics Engine:
 * Uses exact per-body anatomical landmarks so snips hit each character's real eyes, headgear, and arms.
 */
export function evaluateScissorCut(
  recipe: CraftRecipe,
  current: MaterialPhysicsState,
  cut: { x1: number; y1: number; x2: number; y2: number },
  uidSeed = Date.now()
): MaterialPhysicsState {
  const cutLength = Math.hypot(cut.x2 - cut.x1, cut.y2 - cut.y1);
  if (cutLength < 10) return current;

  const rig = getBodyRig(recipe.body);
  const hidden = new Set(recipe.hiddenParts ?? []);
  const eyeOff = recipe.partOffsets?.eyes ?? { dx: 0, dy: 0 };
  const hatOff = recipe.partOffsets?.headgear ?? { dx: 0, dy: 0 };
  const lArmOff = recipe.partOffsets?.leftArm ?? { dx: 0, dy: 0 };
  const rArmOff = recipe.partOffsets?.rightArm ?? { dx: 0, dy: 0 };

  const midX = (cut.x1 + cut.x2) / 2;
  const midY = (cut.y1 + cut.y2) / 2;
  const matSpec = CRAFT_MATERIALS.find(m => m.id === recipe.material) ?? CRAFT_MATERIALS[0];
  const events: string[] = [];

  const nextPoppedEyes = { ...current.poppedEyes };
  const nextLooseBeads = [...current.looseBeads];
  const nextDebris: CraftDebris[] = [...current.debris];
  const nextDetachedLimbs = { ...current.detachedLimbs };
  let nextDetachedHeadgear = current.detachedHeadgear;

  // 1. Check Googly Eye / Button Eye dome breach using exact body eye coordinates
  const leftEyeCenter = { x: rig.eyeLeft.x + eyeOff.dx, y: rig.eyeLeft.y + eyeOff.dy };
  const rightEyeCenter = { x: rig.eyeRight.x + eyeOff.dx, y: rig.eyeRight.y + eyeOff.dy };
  const isGoogly = recipe.eyes === 'googly' || recipe.eyes === 'googly_wide';
  const eyeHitRadius = (recipe.eyes === 'googly_wide' ? 25 : 21) * Math.max(0.85, rig.eyeScale);

  const leftDist = pointToSegmentDistance(
    leftEyeCenter.x,
    leftEyeCenter.y,
    cut.x1,
    cut.y1,
    cut.x2,
    cut.y2
  );
  const rightDist = pointToSegmentDistance(
    rightEyeCenter.x,
    rightEyeCenter.y,
    cut.x1,
    cut.y1,
    cut.x2,
    cut.y2
  );

  if (!hidden.has('eyes') && isGoogly && cutLength >= 14) {
    if (leftDist <= eyeHitRadius && !nextPoppedEyes.left) {
      nextPoppedEyes.left = true;
      nextLooseBeads.push({
        id: `bead-l-${uidSeed}`,
        side: 'left',
        x: leftEyeCenter.x,
        y: leftEyeCenter.y + 4,
        vx: -2.4,
        vy: -1.8,
        r: recipe.eyes === 'googly_wide' ? 8 : 6.5,
        resting: false,
      });
      events.push(
        'Snip! Your cut opened the left googly eye dome, so the plastic black bead popped out and rolled onto the mat.'
      );
    }
    if (rightDist <= eyeHitRadius && !nextPoppedEyes.right) {
      nextPoppedEyes.right = true;
      nextLooseBeads.push({
        id: `bead-r-${uidSeed}`,
        side: 'right',
        x: rightEyeCenter.x,
        y: rightEyeCenter.y + 4,
        vx: 2.5,
        vy: -2.0,
        r: recipe.eyes === 'googly_wide' ? 8 : 6.5,
        resting: false,
      });
      events.push(
        'Snip! Your cut opened the right googly eye dome, so the plastic bead tumbled onto the craft table.'
      );
    }
  } else if (!hidden.has('eyes') && recipe.eyes === 'button' && (leftDist <= 22 || rightDist <= 22)) {
    if (leftDist <= 22 && !nextPoppedEyes.left) {
      nextPoppedEyes.left = true;
      nextDebris.push({
        id: `btn-l-${uidSeed}`,
        kind: 'button',
        x: leftEyeCenter.x,
        y: leftEyeCenter.y + 6,
        vx: -2.1,
        vy: -1.5,
        rotation: 12,
        color: '#2b2a33',
        size: 13,
      });
      events.push('Pop! Cutting the stitched thread snapped the left button eye loose.');
    }
    if (rightDist <= 22 && !nextPoppedEyes.right) {
      nextPoppedEyes.right = true;
      nextDebris.push({
        id: `btn-r-${uidSeed}`,
        kind: 'button',
        x: rightEyeCenter.x,
        y: rightEyeCenter.y + 6,
        vx: 2.2,
        vy: -1.6,
        rotation: -14,
        color: '#2b2a33',
        size: 13,
      });
      events.push('Pop! Cutting the stitched thread snapped the right button eye loose.');
    }
  }

  // 2. Check Headgear
  const hatCx = rig.headgear.x + hatOff.dx;
  const hatCy = rig.headgear.y - 20 * rig.headgear.scale + hatOff.dy;
  const hatDist = pointToSegmentDistance(hatCx, hatCy, cut.x1, cut.y1, cut.x2, cut.y2);
  if (
    !hidden.has('headgear') &&
    recipe.headgear !== 'none' &&
    !nextDetachedHeadgear &&
    hatDist <= 30
  ) {
    nextDetachedHeadgear = true;
    if (recipe.headgear === 'yarn_tuft') {
      for (let i = 0; i < 6; i++) {
        nextDebris.push({
          id: `yarn-${uidSeed}-${i}`,
          kind: 'yarn_scrap',
          x: midX + (i - 2.5) * 7,
          y: midY,
          vx: (i - 2.5) * 0.9,
          vy: -1.4 - (i % 3) * 0.5,
          rotation: i * 28,
          color: recipe.headgearColor ?? recipe.accentColor,
          size: 10,
        });
      }
      events.push('Snip! The yarn pom-pom split into fuzzy frayed strands.');
    } else if (recipe.headgear === 'antenna') {
      nextDebris.push({
        id: `wire-${uidSeed}`,
        kind: 'wire_nub',
        x: midX + 6,
        y: midY,
        vx: 1.8,
        vy: -2.2,
        rotation: 32,
        color: '#8f96a6',
        size: 12,
      });
      events.push('Snip! The pipe cleaner split cleanly and revealed a tiny metal wire nub.');
    } else {
      events.push('Snip! The cut-paper hat came loose and landed beside the character.');
    }
  }

  // 3. Check Left & Right Limb Joints
  const leftLimbDist = pointToSegmentDistance(
    rig.armLeft.x + lArmOff.dx,
    rig.armLeft.y + lArmOff.dy,
    cut.x1,
    cut.y1,
    cut.x2,
    cut.y2
  );
  const rightLimbDist = pointToSegmentDistance(
    rig.armRight.x + rArmOff.dx,
    rig.armRight.y + rArmOff.dy,
    cut.x1,
    cut.y1,
    cut.x2,
    cut.y2
  );
  if (!hidden.has('leftArm') && leftLimbDist <= 28 && !nextDetachedLimbs.left) {
    nextDetachedLimbs.left = true;
    events.push('Snip! The left paper arm detached. Re-pin it with a brass brad or tape.');
  }
  if (!hidden.has('rightArm') && rightLimbDist <= 28 && !nextDetachedLimbs.right) {
    nextDetachedLimbs.right = true;
    events.push('Snip! The right paper arm detached. Re-pin it with a brass brad or tape.');
  }

  // 4. Material-specific craft debris along the cut line
  const rng = mulberry32(uidSeed);
  const spawnCount = recipe.material === 'glitter' ? 10 : recipe.material === 'felt' ? 7 : 5;
  for (let i = 0; i < spawnCount; i++) {
    const t = i / Math.max(1, spawnCount - 1);
    const sx = cut.x1 + (cut.x2 - cut.x1) * t;
    const sy = cut.y1 + (cut.y2 - cut.y1) * t;
    const kind: CraftDebris['kind'] =
      recipe.material === 'glitter' || recipe.material === 'gold_foil'
        ? 'glitter'
        : recipe.material === 'corrugated' || recipe.material === 'cork'
        ? 'cardboard_flute'
        : recipe.material === 'felt' || recipe.material === 'linen'
        ? 'felt_fuzz'
        : 'paper_snip';

    nextDebris.push({
      id: `deb-${uidSeed}-${i}`,
      kind,
      x: sx,
      y: sy,
      vx: (rng() - 0.5) * 3.2,
      vy: -1.6 - rng() * 1.6,
      rotation: Math.round(rng() * 360),
      color:
        kind === 'glitter'
          ? i % 2 === 0
            ? '#ffe699'
            : '#fffaf0'
          : kind === 'cardboard_flute'
          ? '#9e6b3b'
          : recipe.primaryColor,
      size: kind === 'glitter' ? 5 : 7,
    });
  }

  if (events.length === 0) {
    if (current.foldedSymmetry && recipe.material === 'tissue') {
      events.push('Snip and unfold! Folded tissue paper opened into a symmetrical cut-paper pattern.');
    } else {
      events.push(`Snip! ${matSpec.label}: ${matSpec.cutRule}`);
    }
  }

  const newCut = {
    id: `cut-${uidSeed}`,
    x1: cut.x1,
    y1: cut.y1,
    x2: cut.x2,
    y2: cut.y2,
    material: recipe.material,
    effect: events[0],
  };

  const nextCuts = [...current.cuts.slice(-14), newCut];
  if (current.foldedSymmetry) {
    nextCuts.push({
      id: `cut-m-${uidSeed}`,
      x1: 300 - cut.x1,
      y1: cut.y1,
      x2: 300 - cut.x2,
      y2: cut.y2,
      material: recipe.material,
      effect: 'Folded mirror cut',
    });
  }

  return {
    cuts: nextCuts,
    poppedEyes: nextPoppedEyes,
    looseBeads: nextLooseBeads.slice(-6),
    debris: nextDebris.slice(-48),
    detachedLimbs: nextDetachedLimbs,
    detachedHeadgear: nextDetachedHeadgear,
    foldedSymmetry: current.foldedSymmetry,
    lastEventMessage: events.join(' '),
  };
}

/**
 * Pure 2D tabletop gravity + rolling physics tick for popped googly beads and craft crumbs.
 */
export function stepCraftPhysics(state: MaterialPhysicsState, floorY = 296): MaterialPhysicsState {
  let moved = false;
  const looseBeads = state.looseBeads.map(b => {
    if (b.resting) return b;
    moved = true;
    let ny = b.y + b.vy;
    let nvy = b.vy + 0.55;
    let nx = b.x + b.vx;
    let nvx = b.vx * 0.965;
    if (ny >= floorY - b.r) {
      ny = floorY - b.r;
      nvy = Math.abs(nvy) > 2.2 ? -nvy * 0.42 : 0;
      nvx *= 0.9;
    }
    if (nx < 18) {
      nx = 18;
      nvx = Math.abs(nvx) * 0.6;
    } else if (nx > 282) {
      nx = 282;
      nvx = -Math.abs(nvx) * 0.6;
    }
    const resting = ny >= floorY - b.r - 0.5 && Math.abs(nvy) < 0.25 && Math.abs(nvx) < 0.08;
    return { ...b, x: nx, y: ny, vx: nvx, vy: nvy, resting };
  });

  const debris = state.debris.map(d => {
    if (d.y >= floorY - d.size && Math.abs(d.vy) < 0.3 && Math.abs(d.vx) < 0.08) {
      return d;
    }
    moved = true;
    let ny = d.y + d.vy;
    let nvy = d.vy + 0.38;
    let nx = d.x + d.vx;
    let nvx = d.vx * 0.94;
    if (ny >= floorY - d.size) {
      ny = floorY - d.size;
      nvy = Math.abs(nvy) > 1.2 ? -nvy * 0.25 : 0;
      nvx *= 0.85;
    }
    nx = Math.max(12, Math.min(288, nx));
    return { ...d, x: nx, y: ny, vx: nvx, vy: nvy };
  });

  if (!moved) return state;
  return { ...state, looseBeads, debris };
}

function wrapPartTransform(
  inner: string,
  anchorX: number,
  anchorY: number,
  offset?: CraftPartTransform
): string {
  if (!offset) return inner;
  const dx = offset.dx || 0;
  const dy = offset.dy || 0;
  const sc = offset.scale ?? 1;
  const rot = offset.rotation ?? 0;
  if (dx === 0 && dy === 0 && sc === 1 && rot === 0) return inner;
  return `<g transform="translate(${anchorX + dx} ${anchorY + dy}) rotate(${rot}) scale(${sc}) translate(${-anchorX} ${-anchorY})">${inner}</g>`;
}

function renderEyesSvg(
  eyes: CraftEyeId,
  uid: string,
  popped: { left: boolean; right: boolean },
  rig: BodyAnatomyRig
): string {
  const s = rig.eyeScale;
  const renderOne = (cx: number, cy: number, side: 'left' | 'right'): string => {
    const isPopped = side === 'left' ? popped.left : popped.right;
    let shape = '';
    if (eyes === 'googly' || eyes === 'googly_wide') {
      const r = eyes === 'googly_wide' ? 19 : 14.5;
      if (isPopped) {
        shape = `<g>
          <circle cx="0" cy="0" r="${r}" fill="#fffaf0" stroke="#7d7468" stroke-width="2.2" stroke-dasharray="5 3"/>
          <path d="M ${-r * 0.6} ${-r * 0.5} L 0 0 L ${r * 0.5} ${r * 0.4}" stroke="#a89e8e" stroke-width="1.8" fill="none"/>
        </g>`;
      } else {
        const px = side === 'left' ? 2.5 : 1.5;
        const py = 1.8;
        shape = `<g>
          <circle cx="0" cy="0" r="${r}" fill="url(#${uid}-googly-dome)" stroke="#2b2a33" stroke-width="2.6"/>
          <circle cx="${px}" cy="${py}" r="${Math.round(r * 0.44)}" fill="#1f1e26"/>
          <circle cx="${px + 2.4}" cy="${py - 2.4}" r="2.2" fill="#ffffff"/>
          <path d="M ${-r * 0.55} ${-r * 0.35} A ${r * 0.72} ${r * 0.72} 0 0 1 ${r * 0.25} ${-r * 0.65}" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.72"/>
        </g>`;
      }
    } else if (eyes === 'button') {
      if (isPopped) {
        shape = `<path d="M -5 -5 L 5 5 M 5 -5 L -5 5" stroke="#8d7863" stroke-width="2" stroke-dasharray="2 2"/>`;
      } else {
        shape = `<g>
          <circle cx="0" cy="0" r="13" fill="#2b2a33" stroke="#18171c" stroke-width="2.2"/>
          <circle cx="-4" cy="-3" r="2" fill="#f7f1e1"/>
          <circle cx="4" cy="-3" r="2" fill="#f7f1e1"/>
          <circle cx="-4" cy="3" r="2" fill="#f7f1e1"/>
          <circle cx="4" cy="3" r="2" fill="#f7f1e1"/>
          <path d="M -4 -3 L 4 3 M 4 -3 L -4 3" stroke="#f4b63f" stroke-width="1.8"/>
        </g>`;
      }
    } else if (eyes === 'sleepy') {
      shape = `<path d="M -12 2 Q 0 12 12 2" fill="none" stroke="#2b2a33" stroke-width="4.2" stroke-linecap="round"/>`;
    } else if (eyes === 'star_cut') {
      shape = `<polygon points="0,-12 3.5,-3.5 12,-3 5,3 7.5,11.5 0,6.5 -7.5,11.5 -5,3 -12,-3 -3.5,-3.5" fill="#f4b63f" stroke="#7a5410" stroke-width="2.2" stroke-linejoin="round"/>`;
    } else if (eyes === 'glasses') {
      shape = `<g>
        <circle cx="0" cy="0" r="15.5" fill="#fffaf0" fill-opacity="0.78" stroke="#2b2a33" stroke-width="3.6"/>
        <circle cx="0" cy="0" r="5.5" fill="#2b2a33"/>
        <circle cx="2" cy="-2" r="1.8" fill="#fffaf0"/>
      </g>`;
    } else if (eyes === 'wink' && side === 'right') {
      shape = `<path d="M -11 2 Q 0 -9 11 2" fill="none" stroke="#2b2a33" stroke-width="4.2" stroke-linecap="round"/>`;
    } else if (eyes === 'patch' && side === 'right') {
      shape = `<g>
        <line x1="-38" y1="-16" x2="24" y2="4" stroke="#2b2a33" stroke-width="3.5"/>
        <ellipse cx="0" cy="0" rx="15" ry="13" fill="#4f3b31" stroke="#2b2a33" stroke-width="2.5"/>
      </g>`;
    } else if (eyes === 'big_bright') {
      shape = `<g>
        <circle cx="0" cy="0" r="14.5" fill="#fffaf0" stroke="#2b2a33" stroke-width="3"/>
        <circle cx="0" cy="0" r="8.2" fill="#3d8fd6"/>
        <circle cx="0" cy="0" r="4.4" fill="#2b2a33"/>
        <circle cx="3" cy="-3" r="2.2" fill="#fffaf0"/>
      </g>`;
    } else {
      shape = `<g>
        <circle cx="0" cy="0" r="8" fill="#2b2a33"/>
        <circle cx="-2.4" cy="-2.4" r="2.2" fill="#fffaf0"/>
      </g>`;
    }
    return `<g transform="translate(${cx} ${cy}) scale(${s})">${shape}</g>`;
  };

  const bridge =
    eyes === 'glasses'
      ? `<line x1="${rig.eyeLeft.x + 15 * s}" y1="${rig.eyeLeft.y}" x2="${rig.eyeRight.x - 15 * s}" y2="${rig.eyeRight.y}" stroke="#2b2a33" stroke-width="${(3.6 * s).toFixed(1)}"/>`
      : '';

  return `<g>${renderOne(rig.eyeLeft.x, rig.eyeLeft.y, 'left')}${renderOne(
    rig.eyeRight.x,
    rig.eyeRight.y,
    'right'
  )}${bridge}</g>`;
}

function renderMouthSvg(mouth: CraftMouthId, rig: BodyAnatomyRig): string {
  const { x, y, scale } = rig.mouth;
  let inner = '';
  switch (mouth) {
    case 'beak':
      inner = `<g>
        <polygon points="0,-10 -14,10 14,10" fill="#f4b63f" stroke="#7a5410" stroke-width="3.2" stroke-linejoin="round"/>
        <line x1="-10" y1="5" x2="10" y2="5" stroke="#b87c18" stroke-width="2" opacity="0.7"/>
      </g>`;
      break;
    case 'cat_w':
      inner = `<path d="M-18 -2 Q-9 9 0 -2 Q9 9 18 -2" fill="none" stroke="#2b2a33" stroke-width="4" stroke-linecap="round"/>`;
      break;
    case 'surprised':
      inner = `<ellipse cx="0" cy="2" rx="9" ry="11" fill="#e2574c" stroke="#2b2a33" stroke-width="3.4"/>`;
      break;
    case 'tooth':
      inner = `<g>
        <path d="M-24 -4 Q0 16 24 -4" fill="none" stroke="#2b2a33" stroke-width="4.4" stroke-linecap="round"/>
        <rect x="-6" y="0" width="12" height="10" rx="2.5" fill="#fffaf0" stroke="#2b2a33" stroke-width="2.4"/>
      </g>`;
      break;
    case 'stitched':
      inner = `<g stroke="#2b2a33" stroke-width="3.2" stroke-linecap="round">
        <path d="M-24 0 Q0 10 24 0" fill="none"/>
        <line x1="-15" y1="-4" x2="-15" y2="8"/>
        <line x1="0" y1="-2" x2="0" y2="11"/>
        <line x1="15" y1="-4" x2="15" y2="8"/>
      </g>`;
      break;
    case 'whistle':
      inner = `<circle cx="3" cy="2" r="6" fill="#2b2a33"/>`;
      break;
    case 'grin':
      inner = `<g>
        <path d="M-26 -5 Q0 24 26 -5 Z" fill="#fffaf0" stroke="#2b2a33" stroke-width="3.6" stroke-linejoin="round"/>
        <path d="M-13 6 Q0 15 13 6" fill="#f08074" opacity="0.65"/>
      </g>`;
      break;
    default:
      inner = `<path d="M-24 -4 Q0 18 24 -4" fill="none" stroke="#2b2a33" stroke-width="4.5" stroke-linecap="round"/>`;
      break;
  }
  return `<g transform="translate(${x} ${y}) scale(${scale})">${inner}</g>`;
}

/**
 * Renders headgear in local coordinates anchored at (0, 0) = bottom center brim where it touches the head!
 */
function renderHeadgearLocalSvg(
  headgear: CraftHeadgearId,
  recipe: CraftRecipe,
  uid: string
): string {
  const hgColor =
    recipe.headgearColor ?? harmonizePartColor(recipe.primaryColor, recipe.accentColor, 'headgear');
  const hgStroke = darkenHex(hgColor, 0.45);
  const accent = recipe.accentColor;

  switch (headgear) {
    case 'crown':
      return `<g>
        <!-- Velvet / colored paper inner crown lining matching character palette -->
        <path d="M-28 -4 L-23 -32 L-10 -18 L0 -38 L10 -18 L23 -32 L28 -4 Q0 4 -28 -4 Z" fill="${hgColor}" opacity="0.38"/>
        <!-- Brushed gold foil crown silhouette with curved base -->
        <path d="M-31 -4 L-26 -42 L-11 -22 L0 -46 L11 -22 L26 -42 L31 -4 Q0 6 -31 -4 Z" fill="url(#${uid}-mat-gold_foil)" stroke="#7a5410" stroke-width="3.2" stroke-linejoin="round"/>
        <!-- Lower embossed crown band -->
        <path d="M-29 -11 Q0 -3 29 -11" fill="none" stroke="#8a5f12" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M-26 -6 Q0 1 26 -6" fill="none" stroke="#fff6d6" stroke-width="2" stroke-dasharray="5 4" opacity="0.82"/>
        <!-- Coordinated paper-cut crown gems -->
        <circle cx="0" cy="-16" r="4.8" fill="${hgColor}" stroke="#7a5410" stroke-width="1.6"/>
        <circle cx="-1.3" cy="-17.3" r="1.4" fill="#fffaf0" opacity="0.85"/>
        <circle cx="-17" cy="-14" r="3.6" fill="${accent}" stroke="#7a5410" stroke-width="1.5"/>
        <circle cx="17" cy="-14" r="3.6" fill="${accent}" stroke="#7a5410" stroke-width="1.5"/>
        <!-- Tiny gold finials on crown tips -->
        <circle cx="-26" cy="-42" r="3.4" fill="#ffe184" stroke="#7a5410" stroke-width="1.6"/>
        <circle cx="0" cy="-46" r="4" fill="#ffe184" stroke="#7a5410" stroke-width="1.6"/>
        <circle cx="26" cy="-42" r="3.4" fill="#ffe184" stroke="#7a5410" stroke-width="1.6"/>
      </g>`;
    case 'party_hat':
      return `<g>
        <path d="M0 -56 L-30 2 Q0 9 30 2 Z" fill="${hgColor}" stroke="${hgStroke}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M-16 -22 Q0 -17 16 -22 M-23 -8 Q0 -3 23 -8" fill="none" stroke="${accent}" stroke-width="4.2" stroke-dasharray="6 4" stroke-linecap="round"/>
        <circle cx="0" cy="-56" r="8.5" fill="#f4b63f" stroke="#7a5410" stroke-width="2.4"/>
        <path d="M-24 2 Q0 8 24 2" fill="none" stroke="#fffaf0" stroke-width="2.5" stroke-dasharray="3 4"/>
      </g>`;
    case 'leaf_sprout': {
      const leafFill = recipe.headgearColor ?? '#3f9b5f';
      const leafStroke = darkenHex(leafFill, 0.42);
      return `<g>
        <path d="M0 2 Q-2 -22 -26 -38 Q-6 -42 2 -20 Q12 -44 30 -36 Q10 -18 0 2 Z" fill="${leafFill}" stroke="${leafStroke}" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M0 0 Q-9 -20 -19 -32 M1 -6 Q12 -22 22 -31" fill="none" stroke="${lightenHex(leafFill, 0.55)}" stroke-width="2" stroke-linecap="round"/>
      </g>`;
    }
    case 'yarn_tuft': {
      const pomColor = recipe.headgearColor ?? accent;
      return `<g>
        <circle cx="0" cy="-18" r="20" fill="${pomColor}" stroke="${darkenHex(pomColor, 0.45)}" stroke-width="3" stroke-dasharray="5 3"/>
        <path d="M-13 -23 Q0 -31 13 -23 M-13 -12 Q0 -5 13 -12" stroke="#fffaf0" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      </g>`;
    }
    case 'bow':
      return `<g>
        <path d="M0 -10 C-14 -26 -32 -26 -30 -8 C-28 6 -12 4 0 -10 Z" fill="${hgColor}" stroke="${hgStroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M0 -10 C14 -26 32 -26 30 -8 C28 6 12 4 0 -10 Z" fill="${hgColor}" stroke="${hgStroke}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-20 -13 L-9 -10 M20 -13 L9 -10" stroke="${accent}" stroke-width="2.4" stroke-linecap="round"/>
        <circle cx="0" cy="-10" r="7.5" fill="#f4b63f" stroke="#7a5410" stroke-width="2.4"/>
      </g>`;
    case 'antenna':
      return `<g>
        <path d="M-10 2 Q-20 -26 -30 -38 M10 2 Q20 -26 30 -38" stroke="#2b2a33" stroke-width="4.8" stroke-linecap="round" fill="none"/>
        <circle cx="-30" cy="-38" r="8" fill="${hgColor}" stroke="${hgStroke}" stroke-width="2.5"/>
        <circle cx="30" cy="-38" r="8" fill="${accent}" stroke="#3a2c22" stroke-width="2.5"/>
      </g>`;
    case 'acorn_cap': {
      const capColor = recipe.headgearColor ?? '#9c6c3e';
      const capStroke = darkenHex(capColor, 0.46);
      return `<g>
        <path d="M-38 2 Q0 -40 38 2 Q0 10 -38 2 Z" fill="${capColor}" stroke="${capStroke}" stroke-width="3.4" stroke-linejoin="round"/>
        <path d="M-26 -4 L-12 -18 M-10 -2 L8 -20 M8 -2 L24 -16" stroke="${capStroke}" stroke-width="1.8" opacity="0.45"/>
        <rect x="-5" y="-36" width="10" height="16" rx="3.5" fill="${capStroke}"/>
      </g>`;
    }
    default:
      return '';
  }
}

function renderHeadgearSvg(
  recipe: CraftRecipe,
  uid: string,
  rig: BodyAnatomyRig,
  detached: boolean
): string {
  if (recipe.headgear === 'none') return '';
  const local = renderHeadgearLocalSvg(recipe.headgear, recipe, uid);
  const baseTx = detached
    ? `translate(${rig.headgear.x + 84} ${rig.headgear.y + 150}) rotate(26) scale(${rig.headgear.scale})`
    : `translate(${rig.headgear.x} ${rig.headgear.y}) rotate(${rig.headgear.tilt}) scale(${rig.headgear.scale})`;
  return `<g transform="${baseTx}">${local}</g>`;
}

/**
 * Splits accessories cleanly into back-layer (draped cape behind body, folded wings behind body)
 * and front-layer (cape collar ribbon + golden clasp, scarf, bowtie, pocket, satchel, ukulele).
 */
function renderAccessoryBackSvg(recipe: CraftRecipe, rig: BodyAnatomyRig): string {
  const accColor =
    recipe.accessoryColor ??
    harmonizePartColor(recipe.primaryColor, recipe.accentColor, 'accessory');
  const accStroke = darkenHex(accColor, 0.45);
  const lining = recipe.accentColor;
  const cx = rig.faceCenterX;
  const ny = rig.neckY;
  const sw = rig.shoulderHalfW;

  if (recipe.accessory === 'cape') {
    const leftShoulderX = cx - sw * 0.86;
    const rightShoulderX = cx + sw * 0.86;
    const leftHemX = Math.max(24, cx - sw * 1.38);
    const rightHemX = Math.min(276, cx + sw * 1.38);
    const hemY = Math.min(274, ny + 86);
    return `<g>
      <!-- Outer flowing cut-paper cape drape -->
      <path d="M ${leftShoulderX} ${ny} L ${leftHemX} ${hemY} Q ${cx - sw * 0.55} ${hemY - 12} ${cx} ${hemY - 4} Q ${cx + sw * 0.55} ${hemY - 12} ${rightHemX} ${hemY} L ${rightShoulderX} ${ny} Z" fill="${accColor}" stroke="${accStroke}" stroke-width="3.4" stroke-linejoin="round"/>
      <!-- Soft inner cape lining & fold creases -->
      <path d="M ${leftHemX + 12} ${hemY - 5} Q ${cx} ${hemY - 18} ${rightHemX - 12} ${hemY - 5}" fill="none" stroke="${lining}" stroke-width="3" stroke-dasharray="7 4" opacity="0.82"/>
      <path d="M ${leftShoulderX + 8} ${ny + 16} L ${leftHemX + 20} ${hemY - 10} M ${rightShoulderX - 8} ${ny + 16} L ${rightHemX - 20} ${hemY - 10}" stroke="${accStroke}" stroke-width="2" opacity="0.32" stroke-linecap="round"/>
    </g>`;
  }

  if (recipe.accessory === 'wings') {
    const wingFill = recipe.accessoryColor ?? '#fffaf0';
    const wingStroke = darkenHex(wingFill, 0.48);
    const wy = rig.torsoY - 14;
    const lx = cx - sw * 0.92;
    const rx = cx + sw * 0.92;
    return `<g>
      <path d="M ${lx} ${wy} C ${lx - 46} ${wy - 42} ${lx - 58} ${wy - 4} ${lx - 38} ${wy + 24} C ${lx - 24} ${wy + 38} ${lx - 6} ${wy + 32} ${lx + 4} ${wy + 18} Z" fill="${wingFill}" stroke="${wingStroke}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M ${lx - 10} ${wy + 2} Q ${lx - 30} ${wy - 8} ${lx - 36} ${wy + 6} M ${lx - 8} ${wy + 12} Q ${lx - 24} ${wy + 8} ${lx - 28} ${wy + 18}" fill="none" stroke="${wingStroke}" stroke-width="2" opacity="0.5" stroke-linecap="round"/>
      <path d="M ${rx} ${wy} C ${rx + 46} ${wy - 42} ${rx + 58} ${wy - 4} ${rx + 38} ${wy + 24} C ${rx + 24} ${wy + 38} ${rx + 6} ${wy + 32} ${rx - 4} ${wy + 18} Z" fill="${wingFill}" stroke="${wingStroke}" stroke-width="3.2" stroke-linejoin="round"/>
      <path d="M ${rx + 10} ${wy + 2} Q ${rx + 30} ${wy - 8} ${rx + 36} ${wy + 6} M ${rx + 8} ${wy + 12} Q ${rx + 24} ${wy + 8} ${rx + 28} ${wy + 18}" fill="none" stroke="${wingStroke}" stroke-width="2" opacity="0.5" stroke-linecap="round"/>
    </g>`;
  }

  return '';
}

function renderAccessoryFrontSvg(recipe: CraftRecipe, rig: BodyAnatomyRig, uid: string): string {
  const accColor =
    recipe.accessoryColor ??
    harmonizePartColor(recipe.primaryColor, recipe.accentColor, 'accessory');
  const accStroke = darkenHex(accColor, 0.45);
  const cx = rig.faceCenterX;
  const ny = rig.neckY;
  const sw = rig.shoulderHalfW;
  const ty = rig.torsoY;

  switch (recipe.accessory) {
    case 'cape': {
      // Front collar strap & golden clasp so the cape visibly fastens onto the character's shoulders!
      const leftX = cx - sw * 0.72;
      const rightX = cx + sw * 0.72;
      return `<g>
        <path d="M ${leftX} ${ny - 2} Q ${cx} ${ny + 16} ${rightX} ${ny - 2}" fill="none" stroke="${accColor}" stroke-width="9" stroke-linecap="round"/>
        <path d="M ${leftX} ${ny - 2} Q ${cx} ${ny + 16} ${rightX} ${ny - 2}" fill="none" stroke="${accStroke}" stroke-width="2.4" stroke-dasharray="6 5" stroke-linecap="round" opacity="0.72"/>
        <!-- Golden brass cape clasp -->
        <circle cx="${cx}" cy="${ny + 7}" r="8.5" fill="url(#${uid}-mat-gold_foil)" stroke="#7a5410" stroke-width="2.4"/>
        <circle cx="${cx}" cy="${ny + 7}" r="3.4" fill="${accColor}" stroke="#7a5410" stroke-width="1.2"/>
      </g>`;
    }
    case 'scarf': {
      const w = Math.min(110, Math.max(76, sw * 1.48));
      const x = cx - w / 2;
      return `<g>
        <rect x="${x}" y="${ny - 6}" width="${w}" height="20" rx="10" fill="${accColor}" stroke="${accStroke}" stroke-width="3"/>
        <rect x="${cx + w * 0.16}" y="${ny + 8}" width="18" height="40" rx="6" fill="${accColor}" stroke="${accStroke}" stroke-width="3"/>
        <line x1="${x + 10}" y1="${ny + 4}" x2="${x + w - 10}" y2="${ny + 4}" stroke="${recipe.accentColor}" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/>
        <path d="M ${cx + w * 0.16 + 4} ${ny + 48} V ${ny + 54} M ${cx + w * 0.16 + 9} ${ny + 48} V ${ny + 55} M ${cx + w * 0.16 + 14} ${ny + 48} V ${ny + 54}" stroke="${accStroke}" stroke-width="2.4" stroke-linecap="round"/>
      </g>`;
    }
    case 'bowtie':
      return `<g transform="translate(${cx} ${ny + 4})">
        <polygon points="0,0 -24,-13 -24,13" fill="${accColor}" stroke="${accStroke}" stroke-width="3" stroke-linejoin="round"/>
        <polygon points="0,0 24,-13 24,13" fill="${accColor}" stroke="${accStroke}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="0" cy="0" r="6.8" fill="#f4b63f" stroke="#7a5410" stroke-width="2.4"/>
      </g>`;
    case 'pocket_patch': {
      const pocketFill = recipe.accessoryColor ?? recipe.accentColor;
      const pocketStroke = darkenHex(pocketFill, 0.45);
      return `<g transform="translate(${cx} ${ty + 14})">
        <path d="M-23 -18 H23 V10 A15 15 0 0 1 8 25 H-8 A15 15 0 0 1 -23 10 Z" fill="${pocketFill}" stroke="${pocketStroke}" stroke-width="2.8" stroke-dasharray="5 3"/>
        <circle cx="0" cy="-6" r="4" fill="#e2574c" stroke="#7a241d" stroke-width="1.4"/>
      </g>`;
    }
    case 'satchel': {
      const bagFill = recipe.accessoryColor ?? '#c99560';
      const bagStroke = darkenHex(bagFill, 0.48);
      return `<g>
        <line x1="${cx - sw * 0.58}" y1="${ny - 2}" x2="${cx + sw * 0.44}" y2="${ty + 26}" stroke="${bagStroke}" stroke-width="5.5" stroke-linecap="round"/>
        <rect x="${cx + sw * 0.18}" y="${ty + 4}" width="42" height="34" rx="6" fill="${bagFill}" stroke="${bagStroke}" stroke-width="3"/>
        <polygon points="${cx + sw * 0.18},${ty + 4} ${cx + sw * 0.18 + 21},${ty + 21} ${cx + sw * 0.18 + 42},${ty + 4}" fill="${darkenHex(bagFill, 0.16)}" stroke="${bagStroke}" stroke-width="2.4" stroke-linejoin="round"/>
        <circle cx="${cx + sw * 0.18 + 21}" cy="${ty + 19}" r="3.5" fill="#f4b63f" stroke="#7a5410" stroke-width="1.4"/>
      </g>`;
    }
    case 'guitar': {
      const gFill = recipe.accessoryColor ?? '#e89a42';
      const gStroke = darkenHex(gFill, 0.48);
      return `<g transform="translate(${cx + 8} ${ty - 12}) rotate(-18)">
        <rect x="-28" y="28" width="42" height="10" rx="3" fill="#8b5e3c" stroke="#4f3116" stroke-width="2.4"/>
        <ellipse cx="24" cy="34" rx="22" ry="17" fill="${gFill}" stroke="${gStroke}" stroke-width="3"/>
        <circle cx="24" cy="34" r="7" fill="#3a240e" stroke="#f7e6c4" stroke-width="1.8"/>
        <line x1="-24" y1="31" x2="36" y2="31" stroke="#fffaf0" stroke-width="1.2" opacity="0.8"/>
        <line x1="-24" y1="35" x2="36" y2="35" stroke="#fffaf0" stroke-width="1.2" opacity="0.8"/>
      </g>`;
    }
    default:
      return '';
  }
}

function renderArmSvg(
  side: 'left' | 'right',
  rig: BodyAnatomyRig,
  fill: string,
  accent: string
): string {
  const pt = side === 'left' ? rig.armLeft : rig.armRight;
  const dir = side === 'left' ? -1 : 1;
  switch (rig.armStyle) {
    case 'wing':
      return `<g transform="translate(${pt.x} ${pt.y}) rotate(${dir * -16})">
        <ellipse cx="0" cy="0" rx="18" ry="34" fill="${fill}" stroke="#3a2c22" stroke-width="3.8"/>
        <path d="M ${dir * 3} -12 Q ${dir * -4} 2 ${dir * 3} 16" fill="none" stroke="${accent}" stroke-width="2.4" stroke-linecap="round" opacity="0.75"/>
      </g>`;
    case 'flipper':
      return `<g transform="translate(${pt.x} ${pt.y}) rotate(${dir * 26})">
        <path d="M 0 -10 C ${dir * 28} -16 ${dir * 32} 12 ${dir * 6} 16 C ${dir * -8} 18 ${dir * -12} -4 0 -10 Z" fill="${fill}" stroke="#3a2c22" stroke-width="3.6" stroke-linejoin="round"/>
      </g>`;
    case 'robot':
      return `<g transform="translate(${pt.x} ${pt.y}) rotate(${dir * 18})">
        <rect x="-18" y="-9" width="36" height="18" rx="7" fill="${fill}" stroke="#3a2c22" stroke-width="3.6"/>
        <line x1="-6" y1="-8" x2="-6" y2="8" stroke="${accent}" stroke-width="3"/>
        <line x1="6" y1="-8" x2="6" y2="8" stroke="${accent}" stroke-width="3"/>
      </g>`;
    case 'leaf':
      return `<g transform="translate(${pt.x} ${pt.y}) rotate(${dir * 28})">
        <path d="M ${-dir * 16} 0 Q 0 -14 ${dir * 22} 0 Q 0 14 ${-dir * 16} 0 Z" fill="${fill}" stroke="#3a2c22" stroke-width="3.5" stroke-linejoin="round"/>
      </g>`;
    case 'paw':
    default:
      return `<g transform="translate(${pt.x} ${pt.y}) rotate(${dir * 24})">
        <ellipse cx="0" cy="0" rx="21" ry="13" fill="${fill}" stroke="#3a2c22" stroke-width="3.8"/>
      </g>`;
  }
}

function renderFootSvg(
  side: 'left' | 'right',
  rig: BodyAnatomyRig,
  accent: string,
  primary: string
): string {
  const pt = side === 'left' ? rig.footLeft : rig.footRight;
  const dir = side === 'left' ? -1 : 1;
  switch (rig.footStyle) {
    case 'claw':
      return `<g transform="translate(${pt.x} ${pt.y})">
        <path d="M -8 -6 L -12 8 M 0 -6 L 0 10 M 8 -6 L 12 8" stroke="#df6f2d" stroke-width="5.2" stroke-linecap="round"/>
      </g>`;
    case 'boot':
      return `<g transform="translate(${pt.x} ${pt.y})">
        <rect x="-20" y="-10" width="40" height="20" rx="8" fill="${accent}" stroke="#3a2c22" stroke-width="3.6"/>
        <line x1="-12" y1="2" x2="12" y2="2" stroke="${primary}" stroke-width="2.4" stroke-linecap="round" opacity="0.65"/>
      </g>`;
    case 'fin':
      return `<g transform="translate(${pt.x} ${pt.y}) rotate(${dir * -12})">
        <ellipse cx="0" cy="0" rx="18" ry="8" fill="${accent}" stroke="#3a2c22" stroke-width="3.2"/>
      </g>`;
    case 'pad':
    default:
      return `<g transform="translate(${pt.x} ${pt.y})">
        <ellipse cx="0" cy="0" rx="23" ry="12" fill="${accent}" stroke="#3a2c22" stroke-width="3.6"/>
      </g>`;
  }
}

function renderBodySilhouette(
  body: CraftBodyId,
  fill: string,
  accent: string,
  stitched: boolean
): string {
  const dash = stitched ? 'stroke-dasharray="7 4"' : '';
  switch (body) {
    case 'bot':
      return `<g>
        <rect x="134" y="152" width="32" height="18" rx="4" fill="${accent}" stroke="#3a2c22" stroke-width="3.5"/>
        <rect x="94" y="76" width="112" height="82" rx="14" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <rect x="86" y="166" width="128" height="96" rx="12" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <rect x="108" y="184" width="84" height="54" rx="8" fill="${accent}" stroke="#3a2c22" stroke-width="2.5" ${dash}/>
        <circle cx="130" cy="211" r="6" fill="#3f9b5f" stroke="#265435" stroke-width="1.8"/>
        <circle cx="150" cy="211" r="6" fill="#f4b63f" stroke="#7a5710" stroke-width="1.8"/>
        <circle cx="170" cy="211" r="6" fill="#e2574c" stroke="#75231d" stroke-width="1.8"/>
      </g>`;
    case 'owl':
      return `<g>
        <polygon points="90,104 110,60 132,96" fill="${fill}" stroke="#3a2c22" stroke-width="4" stroke-linejoin="round"/>
        <polygon points="210,104 190,60 168,96" fill="${fill}" stroke="#3a2c22" stroke-width="4" stroke-linejoin="round"/>
        <ellipse cx="150" cy="172" rx="76" ry="88" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <ellipse cx="150" cy="204" rx="48" ry="44" fill="${accent}" stroke="#3a2c22" stroke-width="2.4" ${dash}/>
      </g>`;
    case 'bear':
      return `<g>
        <circle cx="96" cy="86" r="24" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <circle cx="204" cy="86" r="24" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <circle cx="96" cy="86" r="12" fill="${accent}"/>
        <circle cx="204" cy="86" r="12" fill="${accent}"/>
        <ellipse cx="150" cy="174" rx="82" ry="84" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <ellipse cx="150" cy="206" rx="50" ry="40" fill="${accent}" stroke="#3a2c22" stroke-width="2.4" ${dash}/>
      </g>`;
    case 'fox':
      return `<g>
        <polygon points="84,116 96,52 138,94" fill="${fill}" stroke="#3a2c22" stroke-width="4.2" stroke-linejoin="round"/>
        <polygon points="216,116 204,52 162,94" fill="${fill}" stroke="#3a2c22" stroke-width="4.2" stroke-linejoin="round"/>
        <polygon points="94,104 102,66 126,93" fill="${accent}" opacity="0.72"/>
        <polygon points="206,104 198,66 174,93" fill="${accent}" opacity="0.72"/>
        <path d="M74 150 Q150 74 226 150 Q218 258 150 262 Q82 258 74 150 Z" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <ellipse cx="150" cy="210" rx="48" ry="40" fill="${accent}" stroke="#3a2c22" stroke-width="2.4" ${dash}/>
      </g>`;
    case 'bunny':
      return `<g>
        <ellipse cx="116" cy="54" rx="18" ry="42" transform="rotate(-10 116 54)" fill="${fill}" stroke="#3a2c22" stroke-width="4"/>
        <ellipse cx="184" cy="54" rx="18" ry="42" transform="rotate(10 184 54)" fill="${fill}" stroke="#3a2c22" stroke-width="4"/>
        <ellipse cx="116" cy="56" rx="8" ry="26" transform="rotate(-10 116 56)" fill="${accent}"/>
        <ellipse cx="184" cy="56" rx="8" ry="26" transform="rotate(10 184 56)" fill="${accent}"/>
        <ellipse cx="150" cy="176" rx="76" ry="82" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <ellipse cx="150" cy="208" rx="46" ry="38" fill="${accent}" stroke="#3a2c22" stroke-width="2.4" ${dash}/>
      </g>`;
    case 'cat':
      return `<g>
        <polygon points="88,112 92,62 134,94" fill="${fill}" stroke="#3a2c22" stroke-width="4.2" stroke-linejoin="round"/>
        <polygon points="212,112 208,62 166,94" fill="${fill}" stroke="#3a2c22" stroke-width="4.2" stroke-linejoin="round"/>
        <ellipse cx="150" cy="174" rx="78" ry="82" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <ellipse cx="150" cy="206" rx="48" ry="38" fill="${accent}" stroke="#3a2c22" stroke-width="2.4" ${dash}/>
        <path d="M64 155 L92 157 M62 166 L92 164 M236 155 L208 157 M238 166 L208 164" stroke="#2b2a33" stroke-width="3" stroke-linecap="round"/>
      </g>`;
    case 'whale':
      return `<g>
        <path d="M226 168 Q272 138 286 118 Q266 158 286 188 Q254 186 226 178 Z" fill="${fill}" stroke="#3a2c22" stroke-width="4"/>
        <ellipse cx="144" cy="168" rx="92" ry="74" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <path d="M68 194 Q144 212 214 192 Q188 238 112 238 Q80 232 68 194 Z" fill="${accent}" stroke="#3a2c22" stroke-width="2.4" ${dash}/>
      </g>`;
    case 'monster':
      return `<g>
        <polygon points="104,96 92,56 124,84" fill="${accent}" stroke="#3a2c22" stroke-width="3.8" stroke-linejoin="round"/>
        <polygon points="196,96 208,56 176,84" fill="${accent}" stroke="#3a2c22" stroke-width="3.8" stroke-linejoin="round"/>
        <rect x="74" y="84" width="152" height="174" rx="58" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <ellipse cx="150" cy="208" rx="52" ry="36" fill="${accent}" stroke="#3a2c22" stroke-width="2.4" ${dash}/>
      </g>`;
    case 'sprite':
      return `<g>
        <polygon points="150,160 82,262 218,262" fill="${fill}" stroke="#3a2c22" stroke-width="4.2" stroke-linejoin="round"/>
        <polygon points="150,180 114,252 186,252" fill="${accent}" stroke="#3a2c22" stroke-width="2.2" ${dash}/>
        <circle cx="150" cy="122" r="46" fill="#fffaf0" stroke="#3a2c22" stroke-width="4"/>
      </g>`;
    case 'bird':
      return `<g>
        <polygon points="212,196 264,172 252,214" fill="${accent}" stroke="#3a2c22" stroke-width="3.8" stroke-linejoin="round"/>
        <ellipse cx="146" cy="170" rx="76" ry="78" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <ellipse cx="146" cy="202" rx="44" ry="36" fill="${accent}" stroke="#3a2c22" stroke-width="2.4" ${dash}/>
      </g>`;
    case 'hedgehog':
      return `<g>
        <polygon points="62,158 76,110 104,82 150,68 196,82 224,110 238,158 228,214 196,252 104,252 72,214" fill="#6b4b32" stroke="#3a240e" stroke-width="4" stroke-linejoin="round"/>
        <ellipse cx="150" cy="176" rx="68" ry="74" fill="${fill}" stroke="#3a2c22" stroke-width="4"/>
        <ellipse cx="150" cy="210" rx="44" ry="32" fill="${accent}" stroke="#3a2c22" stroke-width="2.2" ${dash}/>
      </g>`;
    default: // frog
      return `<g>
        <circle cx="112" cy="108" r="30" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <circle cx="188" cy="108" r="30" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <ellipse cx="150" cy="182" rx="86" ry="70" fill="${fill}" stroke="#3a2c22" stroke-width="4.2"/>
        <ellipse cx="150" cy="208" rx="54" ry="36" fill="${accent}" stroke="#3a2c22" stroke-width="2.4" ${dash}/>
      </g>`;
  }
}

export interface PartHitRegion {
  slot: CraftPartSlot;
  label: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  attached: boolean;
}

/**
 * Computes interactive hit-boxes in 300x320 SVG space for every pluckable/draggable part,
 * accounting for the exact body rig AND any custom partOffsets.
 */
export function getPartHitRegions(recipe: CraftRecipe): PartHitRegion[] {
  const rig = getBodyRig(recipe.body);
  const hidden = new Set(recipe.hiddenParts ?? []);
  const off = (slot: CraftPartSlot) => recipe.partOffsets?.[slot] ?? { dx: 0, dy: 0 };

  const eyesCx = (rig.eyeLeft.x + rig.eyeRight.x) / 2;
  const eyesCy = (rig.eyeLeft.y + rig.eyeRight.y) / 2;
  const eyesHalfW = Math.abs(rig.eyeRight.x - rig.eyeLeft.x) / 2 + 22 * rig.eyeScale;

  const cheeksCx = (rig.cheekLeft.x + rig.cheekRight.x) / 2;
  const cheeksCy = (rig.cheekLeft.y + rig.cheekRight.y) / 2;
  const cheeksHalfW = Math.abs(rig.cheekRight.x - rig.cheekLeft.x) / 2 + rig.cheekR + 6;

  const accCy =
    recipe.accessory === 'cape'
      ? rig.neckY + 18
      : recipe.accessory === 'pocket_patch' || recipe.accessory === 'satchel' || recipe.accessory === 'guitar'
      ? rig.torsoY + 14
      : rig.neckY + 4;

  const list: PartHitRegion[] = [
    {
      slot: 'headgear',
      label: 'Hat / Crown',
      cx: rig.headgear.x + off('headgear').dx,
      cy: rig.headgear.y - 22 * rig.headgear.scale + off('headgear').dy,
      rx: Math.max(26, 36 * rig.headgear.scale),
      ry: Math.max(22, 28 * rig.headgear.scale),
      attached: recipe.headgear !== 'none' && !hidden.has('headgear'),
    },
    {
      slot: 'eyes',
      label: 'Eyes',
      cx: eyesCx + off('eyes').dx,
      cy: eyesCy + off('eyes').dy,
      rx: eyesHalfW,
      ry: Math.max(18, 22 * rig.eyeScale),
      attached: !hidden.has('eyes'),
    },
    {
      slot: 'mouth',
      label: 'Mouth',
      cx: rig.mouth.x + off('mouth').dx,
      cy: rig.mouth.y + off('mouth').dy,
      rx: 28 * rig.mouth.scale,
      ry: 16 * rig.mouth.scale,
      attached: !hidden.has('mouth'),
    },
    {
      slot: 'cheeks',
      label: 'Rosy Cheeks',
      cx: cheeksCx + off('cheeks').dx,
      cy: cheeksCy + off('cheeks').dy,
      rx: cheeksHalfW,
      ry: rig.cheekR + 8,
      attached: !hidden.has('cheeks'),
    },
    {
      slot: 'accessory',
      label: 'Cape / Accessory',
      cx: rig.faceCenterX + off('accessory').dx,
      cy: accCy + off('accessory').dy,
      rx: recipe.accessory === 'cape' ? rig.shoulderHalfW * 0.9 : 46,
      ry: recipe.accessory === 'cape' ? 28 : 26,
      attached: recipe.accessory !== 'none' && !hidden.has('accessory'),
    },
    {
      slot: 'leftArm',
      label: 'Left Arm',
      cx: rig.armLeft.x + off('leftArm').dx,
      cy: rig.armLeft.y + off('leftArm').dy,
      rx: 26,
      ry: 24,
      attached: !hidden.has('leftArm'),
    },
    {
      slot: 'rightArm',
      label: 'Right Arm',
      cx: rig.armRight.x + off('rightArm').dx,
      cy: rig.armRight.y + off('rightArm').dy,
      rx: 26,
      ry: 24,
      attached: !hidden.has('rightArm'),
    },
    {
      slot: 'leftFoot',
      label: 'Left Foot',
      cx: rig.footLeft.x + off('leftFoot').dx,
      cy: rig.footLeft.y + off('leftFoot').dy,
      rx: 26,
      ry: 18,
      attached: !hidden.has('leftFoot'),
    },
    {
      slot: 'rightFoot',
      label: 'Right Foot',
      cx: rig.footRight.x + off('rightFoot').dx,
      cy: rig.footRight.y + off('rightFoot').dy,
      rx: 26,
      ry: 18,
      attached: !hidden.has('rightFoot'),
    },
  ];
  return list;
}

export function sanitizeHexColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed) || /^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

export function sanitizeOverlayDataUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (
    /^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml)(;charset=[^;,]+)?(;base64)?,[A-Za-z0-9+/=%._~-]+$/i.test(
      trimmed
    ) &&
    !/["'<>]/.test(trimmed)
  ) {
    return trimmed;
  }
  return undefined;
}

export function sanitizeCraftRecipe(input: unknown): CraftRecipe {
  const base = recipeFromSeed(42);
  if (!input || typeof input !== 'object') return base;
  const r = input as Partial<CraftRecipe>;

  const validBodies = new Set(CRAFT_BODIES.map(b => b.id));
  const validMaterials = new Set(CRAFT_MATERIALS.map(m => m.id));
  const validEyes = new Set(CRAFT_EYES.map(e => e.id));
  const validMouths = new Set(CRAFT_MOUTHS.map(m => m.id));
  const validHeadgear = new Set(CRAFT_HEADGEAR.map(h => h.id));
  const validAccessories = new Set(CRAFT_ACCESSORIES.map(a => a.id));

  const body = typeof r.body === 'string' && validBodies.has(r.body as CraftBodyId)
    ? (r.body as CraftBodyId)
    : base.body;

  return {
    ...base,
    seed: typeof r.seed === 'number' && Number.isFinite(r.seed) ? Math.abs(Math.floor(r.seed)) : base.seed,
    name: typeof r.name === 'string' && r.name.trim() ? r.name.trim().slice(0, 40) : base.name,
    body,
    material:
      typeof r.material === 'string' && validMaterials.has(r.material as CraftMaterialId)
        ? (r.material as CraftMaterialId)
        : base.material,
    primaryColor: sanitizeHexColor(r.primaryColor, base.primaryColor),
    accentColor: sanitizeHexColor(r.accentColor, base.accentColor),
    eyes:
      typeof r.eyes === 'string' && validEyes.has(r.eyes as CraftEyeId)
        ? (r.eyes as CraftEyeId)
        : base.eyes,
    mouth:
      typeof r.mouth === 'string' && validMouths.has(r.mouth as CraftMouthId)
        ? (r.mouth as CraftMouthId)
        : base.mouth,
    headgear:
      typeof r.headgear === 'string' && validHeadgear.has(r.headgear as CraftHeadgearId)
        ? (r.headgear as CraftHeadgearId)
        : base.headgear,
    accessory:
      typeof r.accessory === 'string' && validAccessories.has(r.accessory as CraftAccessoryId)
        ? (r.accessory as CraftAccessoryId)
        : base.accessory,
    stitched: typeof r.stitched === 'boolean' ? r.stitched : base.stitched,
    brassBrads: typeof r.brassBrads === 'boolean' ? r.brassBrads : base.brassBrads,
    customOverlayUrl: sanitizeOverlayDataUrl(r.customOverlayUrl),
    hiddenParts: Array.isArray(r.hiddenParts) ? r.hiddenParts : undefined,
    partOffsets: r.partOffsets && typeof r.partOffsets === 'object' ? r.partOffsets : undefined,
    headgearColor: r.headgearColor ? sanitizeHexColor(r.headgearColor, base.primaryColor) : undefined,
    accessoryColor: r.accessoryColor ? sanitizeHexColor(r.accessoryColor, base.accentColor) : undefined,
    cheekColor: r.cheekColor ? sanitizeHexColor(r.cheekColor, '#f4aba0') : undefined,
    customMoves:
      Array.isArray(r.customMoves) && r.customMoves.length > 0
        ? r.customMoves
        : getDefaultMovesForBody(body),
  };
}

/**
 * Renders any CraftRecipe + optional live MaterialPhysicsState into a rich, textured cut-paper SVG string.
 * Supports per-body anatomical rigs, color-harmonized crowns & capes, plucked/hidden parts, and custom part offsets.
 */
export function renderCraftSvg(
  rawRecipe: CraftRecipe,
  physics?: MaterialPhysicsState
): string {
  const recipe = sanitizeCraftRecipe(rawRecipe);
  const uid = `cr${recipe.seed}`;
  const fill = getMaterialFill(uid, recipe.material);
  const state = physics ?? createEmptyPhysicsState();
  const rig = getBodyRig(recipe.body);
  const hidden = new Set(recipe.hiddenParts ?? []);

  const leftArmPhysicsTx = state.detachedLimbs.left
    ? `translate(-22, 68) rotate(-34 ${rig.armLeft.x} ${rig.armLeft.y})`
    : '';
  const rightArmPhysicsTx = state.detachedLimbs.right
    ? `translate(22, 68) rotate(34 ${rig.armRight.x} ${rig.armRight.y})`
    : '';

  const brad = (cx: number, cy: number) =>
    recipe.brassBrads
      ? `<circle cx="${cx}" cy="${cy}" r="5.5" fill="url(#${uid}-brad-grad)" stroke="#593b0a" stroke-width="1.5"/>`
      : '';

  const cheekFill =
    recipe.cheekColor ?? harmonizePartColor(recipe.primaryColor, recipe.accentColor, 'cheek');

  const cheeksSvg = !hidden.has('cheeks')
    ? wrapPartTransform(
        `<g>
          <circle cx="${rig.cheekLeft.x}" cy="${rig.cheekLeft.y}" r="${rig.cheekR}" fill="${cheekFill}" opacity="0.78"/>
          <circle cx="${rig.cheekRight.x}" cy="${rig.cheekRight.y}" r="${rig.cheekR}" fill="${cheekFill}" opacity="0.78"/>
        </g>`,
        (rig.cheekLeft.x + rig.cheekRight.x) / 2,
        (rig.cheekLeft.y + rig.cheekRight.y) / 2,
        recipe.partOffsets?.cheeks
      )
    : '';

  const eyesSvg = !hidden.has('eyes')
    ? wrapPartTransform(
        renderEyesSvg(recipe.eyes, uid, state.poppedEyes, rig),
        (rig.eyeLeft.x + rig.eyeRight.x) / 2,
        (rig.eyeLeft.y + rig.eyeRight.y) / 2,
        recipe.partOffsets?.eyes
      )
    : '';

  const mouthSvg = !hidden.has('mouth')
    ? wrapPartTransform(
        renderMouthSvg(recipe.mouth, rig),
        rig.mouth.x,
        rig.mouth.y,
        recipe.partOffsets?.mouth
      )
    : '';

  const headgearSvg =
    !hidden.has('headgear') && recipe.headgear !== 'none'
      ? wrapPartTransform(
          renderHeadgearSvg(recipe, uid, rig, state.detachedHeadgear),
          rig.headgear.x,
          rig.headgear.y - 16 * rig.headgear.scale,
          recipe.partOffsets?.headgear
        )
      : '';

  const accessoryBackSvg =
    !hidden.has('accessory') && recipe.accessory !== 'none'
      ? wrapPartTransform(
          renderAccessoryBackSvg(recipe, rig),
          rig.faceCenterX,
          rig.neckY + 18,
          recipe.partOffsets?.accessory
        )
      : '';

  const accessoryFrontSvg =
    !hidden.has('accessory') && recipe.accessory !== 'none'
      ? wrapPartTransform(
          renderAccessoryFrontSvg(recipe, rig, uid),
          rig.faceCenterX,
          rig.neckY + 12,
          recipe.partOffsets?.accessory
        )
      : '';

  const leftArmSvg = !hidden.has('leftArm')
    ? wrapPartTransform(
        `<g transform="${leftArmPhysicsTx}" filter="url(#${uid}-deckle)">${renderArmSvg(
          'left',
          rig,
          fill,
          recipe.accentColor
        )}</g>`,
        rig.armLeft.x,
        rig.armLeft.y,
        recipe.partOffsets?.leftArm
      )
    : '';

  const rightArmSvg = !hidden.has('rightArm')
    ? wrapPartTransform(
        `<g transform="${rightArmPhysicsTx}" filter="url(#${uid}-deckle)">${renderArmSvg(
          'right',
          rig,
          fill,
          recipe.accentColor
        )}</g>`,
        rig.armRight.x,
        rig.armRight.y,
        recipe.partOffsets?.rightArm
      )
    : '';

  const leftFootSvg = !hidden.has('leftFoot')
    ? wrapPartTransform(
        `<g filter="url(#${uid}-deckle)">${renderFootSvg(
          'left',
          rig,
          recipe.accentColor,
          recipe.primaryColor
        )}</g>`,
        rig.footLeft.x,
        rig.footLeft.y,
        recipe.partOffsets?.leftFoot
      )
    : '';

  const rightFootSvg = !hidden.has('rightFoot')
    ? wrapPartTransform(
        `<g filter="url(#${uid}-deckle)">${renderFootSvg(
          'right',
          rig,
          recipe.accentColor,
          recipe.primaryColor
        )}</g>`,
        rig.footRight.x,
        rig.footRight.y,
        recipe.partOffsets?.rightFoot
      )
    : '';

  const cutsSvg = state.cuts
    .map(c => {
      if (c.material === 'corrugated') {
        return `<g>
          <line x1="${c.x1}" y1="${c.y1}" x2="${c.x2}" y2="${c.y2}" stroke="#754922" stroke-width="7" stroke-linecap="round"/>
          <line x1="${c.x1}" y1="${c.y1}" x2="${c.x2}" y2="${c.y2}" stroke="#e8c391" stroke-width="3.2" stroke-dasharray="4 4" stroke-linecap="round"/>
        </g>`;
      }
      if (c.material === 'felt' || c.material === 'linen') {
        return `<line x1="${c.x1}" y1="${c.y1}" x2="${c.x2}" y2="${c.y2}" stroke="#fffaf0" stroke-width="4.2" stroke-dasharray="3 4" stroke-linecap="round" opacity="0.88"/>`;
      }
      return `<line x1="${c.x1}" y1="${c.y1}" x2="${c.x2}" y2="${c.y2}" stroke="#fffaf0" stroke-width="3.6" stroke-dasharray="6 4" stroke-linecap="round" opacity="0.9"/>`;
    })
    .join('');

  const looseBeadsSvg = state.looseBeads
    .map(
      b => `<g>
        <ellipse cx="${b.x}" cy="${b.y + b.r * 0.8}" rx="${b.r}" ry="${b.r * 0.35}" fill="#3a240e" opacity="0.24"/>
        <circle cx="${b.x}" cy="${b.y}" r="${b.r}" fill="#1d1c24" stroke="#000" stroke-width="1.2"/>
        <circle cx="${b.x + 2}" cy="${b.y - 2}" r="${Math.max(1.5, b.r * 0.28)}" fill="#ffffff"/>
      </g>`
    )
    .join('');

  const debrisSvg = state.debris
    .map(d => {
      if (d.kind === 'button') {
        return `<g transform="translate(${d.x} ${d.y}) rotate(${d.rotation})">
          <circle r="10" fill="${d.color}" stroke="#18171c" stroke-width="2"/>
          <circle cx="-3" cy="-2" r="1.6" fill="#fffaf0"/>
          <circle cx="3" cy="-2" r="1.6" fill="#fffaf0"/>
          <circle cx="-3" cy="2" r="1.6" fill="#fffaf0"/>
          <circle cx="3" cy="2" r="1.6" fill="#fffaf0"/>
        </g>`;
      }
      if (d.kind === 'glitter') {
        return `<polygon transform="translate(${d.x} ${d.y}) rotate(${d.rotation})" points="0,-5 1.8,-1.5 5,0 1.8,1.5 0,5 -1.8,1.5 -5,0 -1.8,-1.5" fill="${d.color}" stroke="#8c681c" stroke-width="0.6"/>`;
      }
      if (d.kind === 'yarn_scrap') {
        return `<path transform="translate(${d.x} ${d.y}) rotate(${d.rotation})" d="M-9 0 Q0 -5 9 2" stroke="${d.color}" stroke-width="4" stroke-linecap="round" fill="none"/>`;
      }
      if (d.kind === 'wire_nub') {
        return `<line transform="translate(${d.x} ${d.y}) rotate(${d.rotation})" x1="-8" y1="0" x2="8" y2="0" stroke="#9ea6b8" stroke-width="3" stroke-linecap="round"/>`;
      }
      return `<rect transform="translate(${d.x} ${d.y}) rotate(${d.rotation})" x="${-d.size / 2}" y="${-d.size / 2}" width="${d.size}" height="${d.size * 0.7}" rx="1.5" fill="${d.color}" opacity="0.88"/>`;
    })
    .join('');

  const overlaySvg = recipe.customOverlayUrl
    ? `<image href="${recipe.customOverlayUrl}" x="76" y="84" width="148" height="148" preserveAspectRatio="xMidYMid meet" opacity="0.94"/>`
    : '';

  const leftBradPos = {
    x: rig.bradLeft.x + (recipe.partOffsets?.leftArm?.dx ?? 0),
    y: rig.bradLeft.y + (recipe.partOffsets?.leftArm?.dy ?? 0),
  };
  const rightBradPos = {
    x: rig.bradRight.x + (recipe.partOffsets?.rightArm?.dx ?? 0),
    y: rig.bradRight.y + (recipe.partOffsets?.rightArm?.dy ?? 0),
  };

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 320">
    ${buildCraftSvgDefs(uid, recipe.primaryColor, recipe.accentColor)}
    <g filter="url(#${uid}-paper-lift)">
      <ellipse cx="${rig.faceCenterX}" cy="276" rx="88" ry="15" fill="#3a240e" opacity="0.16"/>
      ${accessoryBackSvg}
      <!-- Cut-paper articulated limbs -->
      ${leftArmSvg}
      ${rightArmSvg}
      <!-- Cut-paper feet -->
      ${leftFootSvg}
      ${rightFootSvg}
      <!-- Main textured paper silhouette -->
      <g filter="url(#${uid}-deckle)">
        ${renderBodySilhouette(recipe.body, fill, recipe.accentColor, recipe.stitched)}
      </g>
      <!-- Rosy felt cheeks -->
      ${cheeksSvg}
      ${eyesSvg}
      ${mouthSvg}
      ${headgearSvg}
      ${accessoryFrontSvg}
      ${!hidden.has('leftArm') && !state.detachedLimbs.left ? brad(leftBradPos.x, leftBradPos.y) : ''}
      ${!hidden.has('rightArm') && !state.detachedLimbs.right ? brad(rightBradPos.x, rightBradPos.y) : ''}
      ${overlaySvg}
      ${cutsSvg}
    </g>
    ${debrisSvg}
    ${looseBeadsSvg}
  </svg>`;
}

/**
 * Renders an isolated cut-paper thumbnail SVG data URI for a single plucked part chip in the Parts Tray.
 */
export function renderPartThumbnailUri(recipe: CraftRecipe, slot: CraftPartSlot): string {
  const uid = `pt${recipe.seed}${slot}`;
  const fill = getMaterialFill(uid, recipe.material);
  const rig = getBodyRig(recipe.body);
  const cheekFill =
    recipe.cheekColor ?? harmonizePartColor(recipe.primaryColor, recipe.accentColor, 'cheek');

  let content = '';
  let viewBox = '0 0 96 96';

  if (slot === 'headgear') {
    const hg = recipe.headgear === 'none' ? 'crown' : recipe.headgear;
    content = `<g transform="translate(48 76) scale(1.05)">${renderHeadgearLocalSvg(
      hg,
      recipe,
      uid
    )}</g>`;
  } else if (slot === 'eyes') {
    const miniRig: BodyAnatomyRig = {
      ...rig,
      eyeLeft: { x: 28, y: 48 },
      eyeRight: { x: 68, y: 48 },
      eyeScale: 0.85,
    };
    content = renderEyesSvg(recipe.eyes, uid, { left: false, right: false }, miniRig);
  } else if (slot === 'mouth') {
    const miniRig: BodyAnatomyRig = { ...rig, mouth: { x: 48, y: 48, scale: 1.2 } };
    content = renderMouthSvg(recipe.mouth, miniRig);
  } else if (slot === 'cheeks') {
    content = `<circle cx="30" cy="48" r="14" fill="${cheekFill}" stroke="#b86b61" stroke-width="2" opacity="0.9"/>
               <circle cx="66" cy="48" r="14" fill="${cheekFill}" stroke="#b86b61" stroke-width="2" opacity="0.9"/>`;
  } else if (slot === 'accessory') {
    const previewRecipe: CraftRecipe = {
      ...recipe,
      accessory: recipe.accessory === 'none' ? 'cape' : recipe.accessory,
    };
    const miniRig: BodyAnatomyRig = {
      ...rig,
      faceCenterX: 150,
      neckY: 184,
      shoulderHalfW: 68,
      torsoY: 204,
    };
    viewBox = '60 154 180 124';
    content = `${renderAccessoryBackSvg(previewRecipe, miniRig)}${renderAccessoryFrontSvg(
      previewRecipe,
      miniRig,
      uid
    )}`;
  } else if (slot === 'leftArm' || slot === 'rightArm') {
    const side = slot === 'leftArm' ? 'left' : 'right';
    const miniRig: BodyAnatomyRig = {
      ...rig,
      armLeft: { x: 48, y: 48 },
      armRight: { x: 48, y: 48 },
    };
    content = `<g transform="scale(1.15) translate(-6 -6)">${renderArmSvg(
      side,
      miniRig,
      fill,
      recipe.accentColor
    )}</g>`;
  } else {
    const side = slot === 'leftFoot' ? 'left' : 'right';
    const miniRig: BodyAnatomyRig = {
      ...rig,
      footLeft: { x: 48, y: 48 },
      footRight: { x: 48, y: 48 },
    };
    content = `<g transform="scale(1.15) translate(-6 -6)">${renderFootSvg(
      side,
      miniRig,
      recipe.accentColor,
      recipe.primaryColor
    )}</g>`;
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">
    ${buildCraftSvgDefs(uid, recipe.primaryColor, recipe.accentColor)}
    <g filter="url(#${uid}-paper-lift)">${content}</g>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export function craftRecipeToDataUri(
  recipe: CraftRecipe,
  physics?: MaterialPhysicsState
): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderCraftSvg(recipe, physics).trim())}`;
}

export const GITHUB_CRAFT_RESOURCES = [
  {
    name: 'Open Peeps (CC0 Public Domain)',
    license: 'CC0 1.0',
    format: 'Modular SVG character parts',
    useCase: 'Import heads, poses, and accessories as cut-paper layers inside Doodlewood.',
  },
  {
    name: 'DiceBear Core & Styles (MIT / CC0)',
    license: 'MIT',
    format: 'Deterministic seeded SVG traits',
    useCase: 'Reference architecture for deterministic seed-to-part visual catalogs.',
  },
  {
    name: 'Kenney.nl 2D Vector & Craft Packs (CC0)',
    license: 'CC0 1.0',
    format: 'Transparent PNG & SVG sprites',
    useCase: 'Drop-in props, critters, stickers, and world tiles with zero attribution barriers.',
  },
  {
    name: 'Poly Haven & AmbientCG Textures (CC0)',
    license: 'CC0 1.0',
    format: 'Seamless scanned PNG/JPG textures',
    useCase: 'Upload kraft paper, corrugated cardboard, felt, cork, and birch wood desk backdrops.',
  },
];

export const ASSET_PACK_STANDARD = [
  'File types: Transparent SVG (.svg) or Transparent PNG (.png), up to 4 MB per part.',
  'Canvas size: Square 512 x 512 px recommended, centered with a 10% scissor bleed margin.',
  'Background: Strictly transparent alpha channel so Doodlewood can add paper-lift cast shadows automatically.',
  'Optional Pack Manifest (pack.json): Include name, category (character | prop | backdrop | texture), and material (mulberry | corrugated | felt | glitter | tissue | gold_foil) to activate matching scissor physics.',
];
