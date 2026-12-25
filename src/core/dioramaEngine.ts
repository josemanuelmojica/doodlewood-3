import { assetUrl } from './assetUrl';
import type {
  CraftMaterialId,
  DioramaDebris,
  DioramaGlueId,
  DioramaLightingId,
  DioramaPinhole,
  DioramaProp,
  DioramaPropKind,
  DioramaSceneData,
  DioramaSkyId,
  DioramaTerrainKind,
  DioramaTerrainLayer,
  DioramaToolId,
  DioramaWeatherId,
} from '../types';

export interface DioramaSkySpec {
  id: DioramaSkyId;
  label: string;
  kind: 'photo' | 'paper';
  imageUrl?: string;
  gradient?: string;
  accent: string;
  note: string;
}

export const DIORAMA_SKIES: DioramaSkySpec[] = [
  {
    id: 'photo_alpine',
    label: 'Alpine Paper River',
    kind: 'photo',
    imageUrl: assetUrl('src/assets/images/diorama_alpine_river_1796264671059.jpg'),
    accent: '#cfe3f8',
    note: 'Corrugated snow peaks, felt pines, and torn tissue river.',
  },
  {
    id: 'photo_lantern',
    label: 'Lantern Felt Village',
    kind: 'photo',
    imageUrl: assetUrl('src/assets/images/diorama_lantern_village_1796264673045.jpg'),
    accent: '#ffe9c4',
    note: 'Backlit cardboard cottages on origami hills under pinhole stars.',
  },
  {
    id: 'photo_sunset',
    label: 'Tissue Sunset Cove',
    kind: 'photo',
    imageUrl: assetUrl('src/assets/images/diorama_sunset_cove_1796264673471.jpg'),
    accent: '#ffd9c2',
    note: 'Painted torn tissue sunset over crepe-paper ocean waves.',
  },
  {
    id: 'photo_meadow',
    label: 'Sunny Meadow Box',
    kind: 'photo',
    imageUrl: assetUrl('src/assets/images/backdrop_meadow_1796190379529.jpg'),
    accent: '#d6f0c2',
    note: 'Layered paper wildflower hills and bright morning sky.',
  },
  {
    id: 'photo_night',
    label: 'Starry Hills Box',
    kind: 'photo',
    imageUrl: assetUrl('src/assets/images/backdrop_night_sky_1796190380757.jpg'),
    accent: '#cfe3f8',
    note: 'Deep cut-paper night ridges ready for glowing lanterns.',
  },
  {
    id: 'photo_ocean',
    label: 'Lighthouse Cove Box',
    kind: 'photo',
    imageUrl: assetUrl('src/assets/images/backdrop_ocean_cove_1796190380289.jpg'),
    accent: '#cfe3f8',
    note: 'Paper lighthouse cliffs and layered blue harbour waves.',
  },
  {
    id: 'photo_treehouse',
    label: 'Lantern Treehouse',
    kind: 'photo',
    imageUrl: assetUrl('src/assets/images/backdrop_treehouse_1796190382554.jpg'),
    accent: '#ffe9c4',
    note: 'Warm oak shadowbox canopy with bunting and rope ladders.',
  },
  {
    id: 'paper_morning',
    label: 'Blank Morning Sky',
    kind: 'paper',
    gradient: 'linear-gradient(180deg, #8ec5ea 0%, #cce8f8 52%, #fff3d6 100%)',
    accent: '#cfe3f8',
    note: 'Build from scratch on hand-sponged morning tissue paper.',
  },
  {
    id: 'paper_sunset',
    label: 'Blank Tissue Sunset',
    kind: 'paper',
    gradient: 'linear-gradient(180deg, #d86443 0%, #f29f58 46%, #fde19a 100%)',
    accent: '#ffd9c2',
    note: 'Warm Eric Carle painted coral and amber tissue collage sky.',
  },
  {
    id: 'paper_twilight',
    label: 'Blank Indigo Night',
    kind: 'paper',
    gradient: 'linear-gradient(180deg, #1b2847 0%, #2f4570 55%, #4c5d87 100%)',
    accent: '#c5d3f2',
    note: 'Velvety night paper built for Pin Punch backlit starlight.',
  },
  {
    id: 'paper_mint',
    label: 'Blank Mist Valley',
    kind: 'paper',
    gradient: 'linear-gradient(180deg, #9cc7b4 0%, #d4eadc 58%, #f7f1e1 100%)',
    accent: '#d6f0c2',
    note: 'Soft sage watercolor sheet for dreamy felt landscapes.',
  },
];

export const DIORAMA_LIGHTING: {
  id: DioramaLightingId;
  label: string;
  tint: string;
  glowColor: string;
}[] = [
  { id: 'morning', label: 'Morning Sun', tint: 'rgba(255, 250, 232, 0.08)', glowColor: '#fff4c4' },
  { id: 'golden', label: 'Golden Hour', tint: 'rgba(244, 166, 63, 0.16)', glowColor: '#ffd27a' },
  { id: 'twilight', label: 'Indigo Dusk', tint: 'rgba(28, 42, 78, 0.28)', glowColor: '#ffe099' },
  { id: 'lantern', label: 'Lantern Glow', tint: 'rgba(42, 26, 16, 0.24)', glowColor: '#ffbf5e' },
];

export const DIORAMA_WEATHER_MODES: {
  id: DioramaWeatherId;
  label: string;
  hint: string;
  swatch: string;
}[] = [
  { id: 'clear', label: 'Clear Sky', hint: 'Calm open shadowbox air with no falling paper.', swatch: '#cfe3f8' },
  { id: 'snowflakes', label: 'Paper Snow', hint: 'Snipped six-point origami snowflakes drifting gently.', swatch: '#f4f9fd' },
  { id: 'raindrops', label: 'Tissue Rain', hint: 'Blue translucent tissue teardrops slanting in the breeze.', swatch: '#5faae0' },
  { id: 'autumn_leaves', label: 'Autumn Leaves', hint: 'Torn amber and berry mulberry leaves fluttering down.', swatch: '#e26a3c' },
  { id: 'fireflies', label: 'Lantern Fireflies', hint: 'Warm backlit gold-foil glow specks bobbing at dusk.', swatch: '#ffd86b' },
];

export const DIORAMA_TOOLS: {
  id: DioramaToolId;
  label: string;
  short: string;
  hint: string;
}[] = [
  {
    id: 'move',
    label: 'Move & Arrange',
    short: 'Move',
    hint: 'Drag props around the stage or tap to resize, flip, and change depth plane.',
  },
  {
    id: 'scissors',
    label: 'Safety Scissors',
    short: 'Scissors',
    hint: 'Tap or snip a prop to trim it and scatter felt fuzz, paper snips, or cardboard flutes.',
  },
  {
    id: 'tear',
    label: 'Hand Tearer',
    short: 'Tear Edge',
    hint: 'Rip clean edges into hand-torn Eric Carle tissue and mulberry deckle borders.',
  },
  {
    id: 'crease',
    label: 'Bone Creaser',
    short: 'Fold Crease',
    hint: 'Press crisp Tearaway origami valley/mountain folds for 3D stand-up depth.',
  },
  {
    id: 'pin_punch',
    label: 'Pin Punch',
    short: 'Pin Stars',
    hint: 'Tap anywhere in the sky to poke glowing backlit Lumino City starlight pinholes.',
  },
  {
    id: 'fuzz_brush',
    label: 'Fuzz Brush',
    short: 'Fluff Fuzz',
    hint: 'Brush props to fluff up thick wool-felt fiber edges and scatter soft fuzz tufts.',
  },
];

export const DIORAMA_GLUES: {
  id: DioramaGlueId;
  label: string;
  short: string;
  hint: string;
  swatch: string;
}[] = [
  {
    id: 'glue_stick',
    label: 'Glue Stick',
    short: 'Glue Stick',
    hint: 'Flat permanent hold that locks any prop cleanly in place against gravity.',
    swatch: '#e8e0cf',
  },
  {
    id: 'wet_glue',
    label: 'Wet Craft Glue',
    short: 'Wet Glue',
    hint: 'Glossy wet glue spot that holds heavy props and traps falling glitter and fuzz crumbs.',
    swatch: '#d9ecff',
  },
  {
    id: 'washi_tape',
    label: 'Washi Tape',
    short: 'Washi Tape',
    hint: 'Pins corners with angled translucent masking tape strips that hold softly.',
    swatch: '#ffe89e',
  },
  {
    id: 'foam_spacer',
    label: 'Foam Spacer',
    short: 'Foam Lift',
    hint: 'Pops the prop forward off the backdrop to cast a deep Lumino City shadowbox shadow.',
    swatch: '#fffaf0',
  },
  {
    id: 'brass_brad',
    label: 'Brass Brad Pin',
    short: 'Brass Brad',
    hint: 'Hinges the prop on a shiny golden rivet so it rocks and sways freely in the breeze.',
    swatch: '#f4b63f',
  },
  {
    id: 'yarn_hanger',
    label: 'Yarn Hanger',
    short: 'Hang Yarn',
    hint: 'Suspends clouds, moons, or lanterns from the top theatre bar on a swinging yarn string.',
    swatch: '#e2574c',
  },
  {
    id: 'none',
    label: 'Unfasten (Drop)',
    short: 'Unstick',
    hint: 'Peels off glue or tape so gravity drops the prop onto the stage floor or water.',
    swatch: '#c8c0b4',
  },
];

export interface TerrainTemplateSpec {
  kind: DioramaTerrainKind;
  label: string;
  defaultMaterial: CraftMaterialId;
  defaultColor: string;
  defaultAccent: string;
  defaultPlane: 'far' | 'mid' | 'front';
  defaultYOffset: number;
  defaultHeightPct: number;
  isWater?: boolean;
}

export const DIORAMA_TERRAIN_CATALOG: TerrainTemplateSpec[] = [
  {
    kind: 'mountains',
    label: 'Cardboard Mountains',
    defaultMaterial: 'corrugated',
    defaultColor: '#9b7451',
    defaultAccent: '#d6bc99',
    defaultPlane: 'far',
    defaultYOffset: 30,
    defaultHeightPct: 48,
  },
  {
    kind: 'snow_peaks',
    label: 'Origami Snow Peaks',
    defaultMaterial: 'kraft',
    defaultColor: '#7f8da3',
    defaultAccent: '#fffaf0',
    defaultPlane: 'far',
    defaultYOffset: 26,
    defaultHeightPct: 50,
  },
  {
    kind: 'rolling_hills',
    label: 'Fuzzy Felt Hills',
    defaultMaterial: 'felt',
    defaultColor: '#568d5c',
    defaultAccent: '#86b879',
    defaultPlane: 'mid',
    defaultYOffset: 54,
    defaultHeightPct: 40,
  },
  {
    kind: 'forest_ridge',
    label: 'Cut-Paper Pine Ridge',
    defaultMaterial: 'felt',
    defaultColor: '#366847',
    defaultAccent: '#5d9664',
    defaultPlane: 'mid',
    defaultYOffset: 48,
    defaultHeightPct: 42,
  },
  {
    kind: 'water_river',
    label: 'Torn Tissue River',
    defaultMaterial: 'tissue',
    defaultColor: '#4e9bd1',
    defaultAccent: '#d8f1ff',
    defaultPlane: 'mid',
    defaultYOffset: 68,
    defaultHeightPct: 30,
    isWater: true,
  },
  {
    kind: 'ocean_waves',
    label: 'Crepe Ocean Waves',
    defaultMaterial: 'tissue',
    defaultColor: '#2d74b3',
    defaultAccent: '#eef8ff',
    defaultPlane: 'front',
    defaultYOffset: 72,
    defaultHeightPct: 28,
    isWater: true,
  },
  {
    kind: 'cloud_bank',
    label: 'Backlit Paper Clouds',
    defaultMaterial: 'mulberry',
    defaultColor: '#fff5df',
    defaultAccent: '#f5d9a8',
    defaultPlane: 'far',
    defaultYOffset: 10,
    defaultHeightPct: 26,
  },
  {
    kind: 'foreground_foliage',
    label: 'Proscenium Felt Leaves',
    defaultMaterial: 'felt',
    defaultColor: '#2b593c',
    defaultAccent: '#4b8658',
    defaultPlane: 'front',
    defaultYOffset: 76,
    defaultHeightPct: 26,
  },
];

export interface PropTemplateSpec {
  kind: DioramaPropKind;
  label: string;
  category: 'woodland' | 'water' | 'village' | 'sky';
  material: CraftMaterialId;
  color: string;
  accentColor: string;
  defaultGlue: DioramaGlueId;
  buoyant: 'float' | 'sink' | 'drift';
  glowing?: boolean;
  fuzzLevel: number;
}

export const DIORAMA_PROP_CATALOG: PropTemplateSpec[] = [
  {
    kind: 'felt_pine',
    label: 'Fuzzy Felt Pine',
    category: 'woodland',
    material: 'felt',
    color: '#3c7a52',
    accentColor: '#7a5233',
    defaultGlue: 'foam_spacer',
    buoyant: 'sink',
    fuzzLevel: 2,
  },
  {
    kind: 'oak_tree',
    label: 'Stitched Oak Tree',
    category: 'woodland',
    material: 'felt',
    color: '#5c9455',
    accentColor: '#8d5d38',
    defaultGlue: 'glue_stick',
    buoyant: 'sink',
    fuzzLevel: 2,
  },
  {
    kind: 'felt_toadstool',
    label: 'Felt Toadstool',
    category: 'woodland',
    material: 'felt',
    color: '#d94e43',
    accentColor: '#fff4df',
    defaultGlue: 'none',
    buoyant: 'float',
    fuzzLevel: 2,
  },
  {
    kind: 'meadow_bush',
    label: 'Fluffy Berry Bush',
    category: 'woodland',
    material: 'felt',
    color: '#4e8a57',
    accentColor: '#e2574c',
    defaultGlue: 'glue_stick',
    buoyant: 'float',
    fuzzLevel: 2,
  },
  {
    kind: 'stone_boulder',
    label: 'Origami Boulder',
    category: 'woodland',
    material: 'kraft',
    color: '#8f8984',
    accentColor: '#b7b0a8',
    defaultGlue: 'none',
    buoyant: 'sink',
    fuzzLevel: 0,
  },
  {
    kind: 'origami_boat',
    label: 'Origami Paper Boat',
    category: 'water',
    material: 'mulberry',
    color: '#fff6e4',
    accentColor: '#e2574c',
    defaultGlue: 'none',
    buoyant: 'float',
    fuzzLevel: 0,
  },
  {
    kind: 'lily_pad',
    label: 'Felt Lily Pad',
    category: 'water',
    material: 'felt',
    color: '#4f9e64',
    accentColor: '#f7a6b9',
    defaultGlue: 'none',
    buoyant: 'float',
    fuzzLevel: 1,
  },
  {
    kind: 'waterfall',
    label: 'Tissue Waterfall',
    category: 'water',
    material: 'tissue',
    color: '#5faae0',
    accentColor: '#eef8ff',
    defaultGlue: 'washi_tape',
    buoyant: 'drift',
    fuzzLevel: 0,
  },
  {
    kind: 'wooden_bridge',
    label: 'Cardboard Bridge',
    category: 'water',
    material: 'corrugated',
    color: '#b58454',
    accentColor: '#7a5230',
    defaultGlue: 'glue_stick',
    buoyant: 'float',
    fuzzLevel: 0,
  },
  {
    kind: 'paper_mountain',
    label: 'Folded Mini Peak',
    category: 'water',
    material: 'corrugated',
    color: '#8e6d50',
    accentColor: '#fffaf0',
    defaultGlue: 'foam_spacer',
    buoyant: 'sink',
    fuzzLevel: 0,
  },
  {
    kind: 'cardboard_cottage',
    label: 'Glowing Cottage',
    category: 'village',
    material: 'corrugated',
    color: '#c29263',
    accentColor: '#b83c38',
    defaultGlue: 'foam_spacer',
    buoyant: 'sink',
    glowing: true,
    fuzzLevel: 1,
  },
  {
    kind: 'glowing_lantern',
    label: 'Paper Lantern',
    category: 'village',
    material: 'tissue',
    color: '#ffcf66',
    accentColor: '#d96b38',
    defaultGlue: 'yarn_hanger',
    buoyant: 'drift',
    glowing: true,
    fuzzLevel: 0,
  },
  {
    kind: 'campfire',
    label: 'Tissue Campfire',
    category: 'village',
    material: 'tissue',
    color: '#f27835',
    accentColor: '#ffe078',
    defaultGlue: 'glue_stick',
    buoyant: 'sink',
    glowing: true,
    fuzzLevel: 1,
  },
  {
    kind: 'windmill',
    label: 'Brad Windmill',
    category: 'village',
    material: 'kraft',
    color: '#c9a071',
    accentColor: '#e2574c',
    defaultGlue: 'brass_brad',
    buoyant: 'sink',
    fuzzLevel: 0,
  },
  {
    kind: 'picket_fence',
    label: 'Craft-Stick Fence',
    category: 'village',
    material: 'kraft',
    color: '#e6cfa9',
    accentColor: '#b48a5b',
    defaultGlue: 'glue_stick',
    buoyant: 'float',
    fuzzLevel: 0,
  },
  {
    kind: 'yarn_cloud',
    label: 'Fuzzy Yarn Cloud',
    category: 'sky',
    material: 'felt',
    color: '#fff8ec',
    accentColor: '#d6e3f0',
    defaultGlue: 'yarn_hanger',
    buoyant: 'drift',
    fuzzLevel: 2,
  },
  {
    kind: 'paper_sun',
    label: 'Backlit Vellum Sun',
    category: 'sky',
    material: 'gold_foil',
    color: '#f6c34d',
    accentColor: '#fff2b2',
    defaultGlue: 'yarn_hanger',
    buoyant: 'drift',
    glowing: true,
    fuzzLevel: 0,
  },
  {
    kind: 'crescent_moon',
    label: 'Gold-Foil Moon',
    category: 'sky',
    material: 'gold_foil',
    color: '#f4cf6a',
    accentColor: '#fff7d4',
    defaultGlue: 'yarn_hanger',
    buoyant: 'drift',
    glowing: true,
    fuzzLevel: 0,
  },
  {
    kind: 'paper_bird',
    label: 'Origami Swallow',
    category: 'sky',
    material: 'mulberry',
    color: '#4e8ec9',
    accentColor: '#fffaf0',
    defaultGlue: 'yarn_hanger',
    buoyant: 'drift',
    fuzzLevel: 0,
  },
  {
    kind: 'star_bunting',
    label: 'Twine Star Bunting',
    category: 'sky',
    material: 'gold_foil',
    color: '#f4b63f',
    accentColor: '#e2574c',
    defaultGlue: 'washi_tape',
    buoyant: 'drift',
    glowing: true,
    fuzzLevel: 1,
  },
  {
    kind: 'paper_hot_air_balloon',
    label: 'Tissue Hot Air Balloon',
    category: 'sky',
    material: 'tissue',
    color: '#e2574c',
    accentColor: '#f4b63f',
    defaultGlue: 'yarn_hanger',
    buoyant: 'drift',
    glowing: true,
    fuzzLevel: 0,
  },
  {
    kind: 'felt_rainbow',
    label: 'Fuzzy Felt Rainbow',
    category: 'sky',
    material: 'felt',
    color: '#e2574c',
    accentColor: '#3d8fd6',
    defaultGlue: 'foam_spacer',
    buoyant: 'drift',
    fuzzLevel: 2,
  },
  {
    kind: 'origami_crane',
    label: 'Origami Paper Crane',
    category: 'sky',
    material: 'mulberry',
    color: '#fff6e4',
    accentColor: '#2f8d88',
    defaultGlue: 'yarn_hanger',
    buoyant: 'drift',
    fuzzLevel: 0,
  },
  {
    kind: 'cardboard_lighthouse',
    label: 'Cardboard Lighthouse',
    category: 'village',
    material: 'corrugated',
    color: '#fff5e6',
    accentColor: '#d9483b',
    defaultGlue: 'foam_spacer',
    buoyant: 'sink',
    glowing: true,
    fuzzLevel: 0,
  },
];

let uidCounter = 100;
function nextUid(prefix: string): string {
  uidCounter += 1;
  return `${prefix}-${uidCounter}`;
}

export function createTerrainLayer(
  kind: DioramaTerrainKind,
  overrides?: Partial<DioramaTerrainLayer>
): DioramaTerrainLayer {
  const spec = DIORAMA_TERRAIN_CATALOG.find(t => t.kind === kind) ?? DIORAMA_TERRAIN_CATALOG[0];
  return {
    id: nextUid('layer'),
    kind: spec.kind,
    label: spec.label,
    material: spec.defaultMaterial,
    color: spec.defaultColor,
    accentColor: spec.defaultAccent,
    plane: spec.defaultPlane,
    yOffset: spec.defaultYOffset,
    heightPct: spec.defaultHeightPct,
    tornEdge: spec.kind === 'water_river' || spec.kind === 'ocean_waves' || spec.kind === 'cloud_bank',
    creased: spec.kind === 'snow_peaks' || spec.kind === 'mountains',
    fuzzLevel: spec.defaultMaterial === 'felt' ? 2 : 0,
    foamElevated: spec.defaultPlane !== 'far',
    cuts: [],
    ...overrides,
  };
}

export function createDioramaProp(
  kind: DioramaPropKind,
  x = 380,
  y = 220,
  overrides?: Partial<DioramaProp>
): DioramaProp {
  const spec = DIORAMA_PROP_CATALOG.find(p => p.kind === kind) ?? DIORAMA_PROP_CATALOG[0];
  const glue = overrides?.glue ?? spec.defaultGlue;
  return {
    id: nextUid('prop'),
    kind: spec.kind,
    label: spec.label,
    material: spec.material,
    color: spec.color,
    accentColor: spec.accentColor,
    x,
    y,
    scale: 1,
    rotation: 0,
    flip: false,
    plane: spec.category === 'sky' ? 'far' : spec.category === 'water' ? 'front' : 'mid',
    glue,
    tornEdge: spec.material === 'tissue',
    creased:
      spec.kind === 'origami_boat' ||
      spec.kind === 'paper_mountain' ||
      spec.kind === 'paper_bird' ||
      spec.kind === 'origami_crane',
    snipped: false,
    fuzzLevel: spec.fuzzLevel,
    glowing: Boolean(spec.glowing),
    buoyant: spec.buoyant,
    anchorX: glue === 'yarn_hanger' ? x : undefined,
    anchorY: glue === 'yarn_hanger' ? 14 : undefined,
    vx: 0,
    vy: 0,
    angleVel: 0,
    resting: glue !== 'none',
    inWater: false,
    stuckCrumbs: 0,
    ...overrides,
  };
}

export function createStarterDiorama(
  preset: 'alpine_river' | 'lantern_village' | 'tissue_cove' | 'blank_paper' = 'alpine_river'
): DioramaSceneData {
  if (preset === 'lantern_village') {
    return {
      type: 'diorama',
      skyId: 'photo_lantern',
      lighting: 'lantern',
      backlightGlow: 82,
      breeze: 28,
      gravityEnabled: true,
      layers: [
        createTerrainLayer('rolling_hills', {
          color: '#3d694b',
          yOffset: 62,
          heightPct: 36,
          fuzzLevel: 2,
        }),
      ],
      props: [
        createDioramaProp('crescent_moon', 155, 92, { glue: 'yarn_hanger', anchorX: 155, anchorY: 14 }),
        createDioramaProp('glowing_lantern', 595, 118, { glue: 'yarn_hanger', anchorX: 595, anchorY: 14 }),
        createDioramaProp('felt_pine', 110, 312, { glue: 'foam_spacer', scale: 1.05 }),
        createDioramaProp('felt_toadstool', 625, 345, { glue: 'wet_glue', scale: 0.85 }),
      ],
      pinholes: [
        { id: 'ph-1', x: 240, y: 68, r: 3.5, warm: true },
        { id: 'ph-2', x: 350, y: 52, r: 4.2, warm: true },
        { id: 'ph-3', x: 468, y: 74, r: 3.2, warm: true },
        { id: 'ph-4', x: 528, y: 48, r: 3.8, warm: true },
      ],
    };
  }

  if (preset === 'tissue_cove') {
    return {
      type: 'diorama',
      skyId: 'paper_sunset',
      lighting: 'golden',
      backlightGlow: 75,
      breeze: 42,
      gravityEnabled: true,
      layers: [
        createTerrainLayer('mountains', { color: '#9c6e54', yOffset: 30, heightPct: 44, creased: true }),
        createTerrainLayer('ocean_waves', { color: '#2e7cb8', yOffset: 68, heightPct: 32, tornEdge: true }),
      ],
      props: [
        createDioramaProp('paper_sun', 385, 128, { glue: 'foam_spacer', scale: 1.15 }),
        createDioramaProp('yarn_cloud', 180, 88, { glue: 'yarn_hanger', anchorX: 180, anchorY: 14 }),
        createDioramaProp('origami_boat', 320, 318, { glue: 'none', scale: 1.05 }),
        createDioramaProp('felt_pine', 640, 276, { glue: 'washi_tape', scale: 0.95 }),
      ],
      pinholes: [],
    };
  }

  if (preset === 'blank_paper') {
    return {
      type: 'diorama',
      skyId: 'paper_morning',
      lighting: 'morning',
      backlightGlow: 60,
      breeze: 32,
      gravityEnabled: true,
      layers: [
        createTerrainLayer('snow_peaks', { yOffset: 28, heightPct: 46 }),
        createTerrainLayer('rolling_hills', { yOffset: 54, heightPct: 38 }),
        createTerrainLayer('water_river', { yOffset: 70, heightPct: 30 }),
      ],
      props: [
        createDioramaProp('yarn_cloud', 170, 85, { glue: 'yarn_hanger', anchorX: 170, anchorY: 14 }),
        createDioramaProp('cardboard_cottage', 575, 255, { glue: 'foam_spacer' }),
        createDioramaProp('felt_pine', 120, 275, { glue: 'glue_stick' }),
        createDioramaProp('origami_boat', 370, 326, { glue: 'none' }),
      ],
      pinholes: [],
    };
  }

  // Default: Alpine Paper River shadowbox with editable water & felt props
  return {
    type: 'diorama',
    skyId: 'photo_alpine',
    lighting: 'morning',
    backlightGlow: 68,
    breeze: 35,
    gravityEnabled: true,
    layers: [
      createTerrainLayer('water_river', {
        label: 'Rippling Tissue River',
        yOffset: 72,
        heightPct: 28,
        tornEdge: true,
        color: '#4c9dd3',
      }),
    ],
    props: [
      createDioramaProp('yarn_cloud', 185, 84, { glue: 'yarn_hanger', anchorX: 185, anchorY: 14 }),
      createDioramaProp('origami_boat', 392, 336, { glue: 'none', scale: 0.95 }),
      createDioramaProp('felt_pine', 112, 305, { glue: 'foam_spacer', scale: 1.05 }),
      createDioramaProp('felt_toadstool', 628, 344, { glue: 'wet_glue', scale: 0.85 }),
    ],
    pinholes: [],
  };
}

/**
 * Returns the top Y coordinate (in 0..430 stage space) of the highest water layer, or null if no water exists.
 */
export function getWaterSurfaceY(layers: DioramaTerrainLayer[]): number | null {
  let surface: number | null = null;
  for (const layer of layers) {
    if (layer.kind === 'water_river' || layer.kind === 'ocean_waves') {
      const yPx = (layer.yOffset / 100) * 430 + 18;
      if (surface === null || yPx < surface) {
        surface = yPx;
      }
    }
  }
  return surface;
}

/**
 * Applies one of the 6 glues/fasteners to a prop and returns updated prop + feedback message.
 */
export function applyGlueToProp(
  prop: DioramaProp,
  glue: DioramaGlueId
): { prop: DioramaProp; message: string } {
  const spec = DIORAMA_GLUES.find(g => g.id === glue);
  if (glue === 'none') {
    return {
      prop: {
        ...prop,
        glue: 'none',
        resting: false,
        vy: 0.6,
        anchorX: undefined,
        anchorY: undefined,
      },
      message: `Unfastened ${prop.label}. Gravity takes over so it drops onto the stage or water.`,
    };
  }
  if (glue === 'yarn_hanger') {
    return {
      prop: {
        ...prop,
        glue: 'yarn_hanger',
        anchorX: prop.x,
        anchorY: 14,
        vx: 0,
        vy: 0,
        angleVel: 1.8,
        resting: false,
      },
      message: `Hung ${prop.label} on twisted yarn from the top theatre bar. Turn up Breeze to see it swing.`,
    };
  }
  if (glue === 'brass_brad') {
    return {
      prop: {
        ...prop,
        glue: 'brass_brad',
        vx: 0,
        vy: 0,
        angleVel: 2.2,
        resting: false,
      },
      message: `Pinned ${prop.label} with a golden brass brad hinge so it rocks gently when nudged.`,
    };
  }
  if (glue === 'foam_spacer') {
    return {
      prop: {
        ...prop,
        glue: 'foam_spacer',
        plane: 'front',
        vx: 0,
        vy: 0,
        resting: true,
      },
      message: `Lifted ${prop.label} on a foam spacer dot for deep Lumino City shadowbox depth.`,
    };
  }
  if (glue === 'wet_glue') {
    return {
      prop: {
        ...prop,
        glue: 'wet_glue',
        vx: 0,
        vy: 0,
        resting: true,
      },
      message: `Dabbed glossy wet craft glue behind ${prop.label}. Falling felt fuzz and glitter will stick to it.`,
    };
  }
  return {
    prop: {
      ...prop,
      glue,
      vx: 0,
      vy: 0,
      resting: true,
    },
    message: `Attached ${prop.label} with ${spec?.label ?? glue}.`,
  };
}

/**
 * Applies a craft tool (scissors, tear, crease, fuzz_brush) to a prop and returns updated prop, debris, and message.
 */
export function applyToolToProp(
  prop: DioramaProp,
  tool: DioramaToolId,
  seed = 1
): { prop: DioramaProp; debris: DioramaDebris[]; message: string } {
  const debris: DioramaDebris[] = [];

  if (tool === 'scissors') {
    const kind: DioramaDebris['kind'] =
      prop.material === 'felt'
        ? 'felt_fuzz'
        : prop.material === 'corrugated'
          ? 'cardboard_flute'
          : prop.material === 'gold_foil' || prop.material === 'glitter'
            ? 'glitter'
            : 'paper_scrap';
    for (let i = 0; i < 6; i++) {
      debris.push({
        id: nextUid('deb'),
        kind,
        x: prop.x + (i - 2.5) * 8,
        y: prop.y + ((i % 2) * 8 - 4),
        vx: (i - 2.5) * 1.1 + ((seed % 3) - 1) * 0.4,
        vy: -2.4 - (i % 3) * 0.8,
        color: i % 2 === 0 ? prop.color : prop.accentColor,
        size: kind === 'felt_fuzz' ? 6 : 7,
        rotation: i * 32,
      });
    }
    const nextGlue = prop.glue === 'yarn_hanger' ? 'none' : prop.glue;
    return {
      prop: {
        ...prop,
        snipped: true,
        glue: nextGlue,
        resting: nextGlue !== 'none',
        vy: nextGlue === 'none' ? 1.2 : prop.vy,
      },
      debris,
      message:
        prop.glue === 'yarn_hanger'
          ? `Snip! You cut the yarn string holding ${prop.label}, so it dropped down onto the stage.`
          : `Snip! Trimmed ${prop.label} and scattered ${kind.replace('_', ' ')} across the craft floor.`,
    };
  }

  if (tool === 'tear') {
    for (let i = 0; i < 5; i++) {
      debris.push({
        id: nextUid('deb'),
        kind: 'paper_scrap',
        x: prop.x + (i - 2) * 10,
        y: prop.y + 4,
        vx: (i - 2) * 0.9,
        vy: -1.8 - (i % 2),
        color: prop.color,
        size: 8,
        rotation: i * 41,
      });
    }
    return {
      prop: { ...prop, tornEdge: true },
      debris,
      message: `Ripped a hand-torn Eric Carle paper edge around ${prop.label}.`,
    };
  }

  if (tool === 'crease') {
    return {
      prop: { ...prop, creased: !prop.creased, rotation: prop.creased ? 0 : -4 },
      debris: [],
      message: prop.creased
        ? `Smoothed the origami fold on ${prop.label}.`
        : `Pressed a crisp Tearaway origami fold crease down ${prop.label} so it pops off the stage.`,
    };
  }

  if (tool === 'fuzz_brush') {
    const nextFuzz = Math.min(2, prop.fuzzLevel + 1);
    for (let i = 0; i < 7; i++) {
      debris.push({
        id: nextUid('deb'),
        kind: 'felt_fuzz',
        x: prop.x + (i - 3) * 9,
        y: prop.y - 4 + (i % 3) * 5,
        vx: (i - 3) * 0.65,
        vy: -1.3 - (i % 2) * 0.6,
        color: prop.color,
        size: 5,
        rotation: i * 25,
      });
    }
    return {
      prop: { ...prop, material: 'felt', fuzzLevel: nextFuzz },
      debris,
      message: `Fluffed ${prop.label} into soft fuzzy wool felt and brushed loose fibers into the air.`,
    };
  }

  return { prop, debris: [], message: '' };
}

export function pokeSkyPinhole(x: number, y: number): DioramaPinhole {
  return {
    id: nextUid('pin'),
    x: Math.max(24, Math.min(736, x)),
    y: Math.max(22, Math.min(390, y)),
    r: 3 + ((uidCounter % 3) * 0.8),
    warm: uidCounter % 4 !== 0,
  };
}

/**
 * Pure physics simulation step for all props (gravity, buoyancy on paper water, breeze sway,
 * brass-brad rocking, yarn-hanger pendulum) and debris (with wet-glue crumb sticking!).
 */
export function stepDioramaPhysics(
  scene: DioramaSceneData,
  debris: DioramaDebris[],
  timeSec: number,
  floorY = 372
): { props: DioramaProp[]; debris: DioramaDebris[] } {
  const waterY = getWaterSurfaceY(scene.layers);
  const breezeForce = (scene.breeze / 100) * 1.4;
  const wetProps = scene.props.filter(p => p.glue === 'wet_glue');
  const crumbGains = new Map<string, number>();

  const nextProps = scene.props.map((p, idx) => {
    let { x, y, vx, vy, rotation, angleVel, resting, inWater } = p;
    const phase = timeSec * 2.2 + idx * 1.3;

    if (p.glue === 'yarn_hanger') {
      // Pendulum motion driven by breeze from top theatre bar
      const targetAngle = Math.sin(phase * 0.9) * (4 + breezeForce * 10);
      angleVel = angleVel * 0.92 + (targetAngle - rotation) * 0.08;
      rotation = Math.max(-24, Math.min(24, rotation + angleVel));
      const anchorX = p.anchorX ?? x;
      const anchorY = p.anchorY ?? 14;
      const ropeLen = Math.max(40, y - anchorY);
      x = Math.max(36, Math.min(724, anchorX + Math.sin((rotation * Math.PI) / 180) * ropeLen * 0.25));
      return { ...p, x, rotation, angleVel, resting: false, inWater: false };
    }

    if (p.glue === 'brass_brad') {
      // Pivoting brad rocks gently with breeze or decays after nudge
      const windTorque = Math.sin(phase) * (breezeForce * 6);
      angleVel = angleVel * 0.9 + (windTorque - rotation) * 0.07;
      rotation = Math.max(-28, Math.min(28, rotation + angleVel));
      return { ...p, rotation, angleVel, resting: false };
    }

    if (p.glue !== 'none') {
      // Glued, taped, or foam-spaced props stay anchored; felt trees gently sway in breeze
      const isSwayable = p.kind === 'felt_pine' || p.kind === 'oak_tree' || p.kind === 'meadow_bush';
      if (isSwayable && breezeForce > 0.08) {
        rotation = Math.sin(phase) * breezeForce * 3.2;
      }
      return { ...p, rotation, vx: 0, vy: 0, resting: true, inWater: false };
    }

    // Unfastened prop: obey gravity + water buoyancy!
    if (!scene.gravityEnabled) {
      return p;
    }

    if (waterY !== null && y >= waterY - 8) {
      inWater = true;
      if (p.buoyant === 'float' || p.buoyant === 'drift') {
        const waveTarget = waterY + 14 + Math.sin(phase * 1.3 + x * 0.02) * (4 + breezeForce * 3);
        vy = vy * 0.78 + (waveTarget - y) * 0.16;
        vx = vx * 0.92 + breezeForce * 0.08;
        y += vy;
        x += vx;
        if (x > 715) x = 45;
        if (x < 45) x = 715;
        rotation = Math.sin(phase * 1.3) * (4 + breezeForce * 4);
        return { ...p, x, y, vx, vy, rotation, resting: false, inWater: true };
      } else {
        // Sinks slowly through water with gentle drag
        vy = Math.min(2.2, vy + 0.18);
        vx *= 0.88;
        y += vy;
        x += vx;
        if (y >= floorY) {
          y = floorY;
          vy = 0;
          vx *= 0.8;
          resting = Math.abs(vx) < 0.08;
        }
        return { ...p, x: Math.max(36, Math.min(724, x)), y, vx, vy, rotation, resting, inWater: true };
      }
    }

    inWater = false;
    if (resting && y >= floorY - 1) {
      return p;
    }

    vy += 0.55;
    vx = vx * 0.97 + (p.buoyant === 'drift' ? breezeForce * 0.04 : 0);
    x += vx;
    y += vy;
    if (y >= floorY) {
      y = floorY;
      vy = Math.abs(vy) > 2.2 ? -vy * 0.36 : 0;
      vx *= 0.85;
    }
    x = Math.max(36, Math.min(724, x));
    resting = y >= floorY - 0.5 && Math.abs(vy) < 0.25 && Math.abs(vx) < 0.1;
    return { ...p, x, y, vx, vy, rotation, resting, inWater };
  });

  // Debris physics: falls under gravity, drifts with breeze, and STICKS to wet_glue props!
  const nextDebris = debris.slice(-48).map(d => {
    if (d.stuckToPropId) return d;

    // Check if near any wet-glue prop
    for (const wp of wetProps) {
      const dist = Math.hypot(d.x - wp.x, d.y - wp.y);
      if (dist < 42) {
        crumbGains.set(wp.id, (crumbGains.get(wp.id) ?? 0) + 1);
        return { ...d, vx: 0, vy: 0, stuckToPropId: wp.id };
      }
    }

    if (d.y >= floorY + 12 && Math.abs(d.vy) < 0.2 && Math.abs(d.vx) < 0.1) {
      return d;
    }

    const drag = d.kind === 'felt_fuzz' ? 0.92 : 0.96;
    const grav = d.kind === 'felt_fuzz' ? 0.14 : 0.34;
    let vx = d.vx * drag + breezeForce * (d.kind === 'felt_fuzz' ? 0.08 : 0.03);
    let vy = d.vy + grav;
    let x = d.x + vx;
    let y = d.y + vy;
    if (y >= floorY + 14) {
      y = floorY + 14;
      vy = 0;
      vx *= 0.7;
    }
    x = Math.max(18, Math.min(742, x));
    return { ...d, x, y, vx, vy, rotation: d.rotation + vx * 3 };
  });

  const finalProps = crumbGains.size
    ? nextProps.map(p =>
        crumbGains.has(p.id) ? { ...p, stuckCrumbs: p.stuckCrumbs + (crumbGains.get(p.id) ?? 0) } : p
      )
    : nextProps;

  return { props: finalProps, debris: nextDebris };
}

/**
 * Generates dimensional SVG markup for a single Terrain Layer (mountains, felt hills, tissue water, etc.).
 */
export function renderTerrainLayerSvg(
  layer: DioramaTerrainLayer,
  waveShift = 0
): string {
  const uid = layer.id.replace(/[^a-z0-9]/gi, '');
  const fuzzScale = layer.fuzzLevel >= 2 ? 3.8 : layer.fuzzLevel === 1 ? 2.2 : layer.tornEdge ? 3.4 : 1.2;
  const freq = layer.material === 'felt' ? 0.24 : layer.tornEdge ? 0.09 : 0.04;
  const shadowDrop = layer.foamElevated ? 'drop-shadow(0px -4px 8px rgba(32,18,8,0.42))' : 'drop-shadow(0px -2px 3px rgba(32,18,8,0.28))';

  let shape = '';
  if (layer.kind === 'mountains' || layer.kind === 'snow_peaks') {
    shape = `
      <path d="M-20 220 L95 48 L195 135 L330 22 L465 132 L605 38 L780 185 L780 240 L-20 240 Z"
        fill="${layer.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#tf-${uid})" />
      ${
        layer.material === 'corrugated'
          ? `<path d="M-20 220 L95 48 L195 135 L330 22 L465 132 L605 38 L780 185 L780 240 L-20 240 Z" fill="url(#corr-${uid})" opacity="0.42" />`
          : ''
      }
      ${
        layer.creased
          ? `<path d="M95 48 L95 220 M330 22 L330 220 M605 38 L605 220" stroke="#2b2a33" stroke-opacity="0.28" stroke-width="2" />
             <path d="M95 48 L195 135 L195 220 L95 220 Z M330 22 L465 132 L465 220 L330 220 Z M605 38 L780 185 L780 220 L605 220 Z" fill="#1e1712" opacity="0.16" />`
          : ''
      }
      ${
        layer.kind === 'snow_peaks'
          ? `<path d="M62 96 L95 48 L130 92 L110 85 L95 102 L78 88 Z" fill="${layer.accentColor}" filter="url(#tf-${uid})" />
             <path d="M286 78 L330 22 L374 76 L352 68 L330 90 L306 72 Z" fill="${layer.accentColor}" filter="url(#tf-${uid})" />
             <path d="M565 86 L605 38 L648 84 L624 78 L605 94 L584 78 Z" fill="${layer.accentColor}" filter="url(#tf-${uid})" />`
          : ''
      }
    `;
  } else if (layer.kind === 'rolling_hills' || layer.kind === 'forest_ridge') {
    shape = `
      <path d="M-20 110 Q140 25 320 82 Q510 135 660 52 Q725 22 785 65 L785 240 L-20 240 Z"
        fill="${layer.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#tf-${uid})" />
      <path d="M-15 120 Q145 38 320 92 Q510 144 660 64 Q725 35 780 76"
        fill="none" stroke="${layer.accentColor}" stroke-width="3" stroke-dasharray="9 6" opacity="0.72" />
      ${
        layer.kind === 'forest_ridge'
          ? `<g fill="#21462e" opacity="0.7" filter="url(#tf-${uid})">
              <polygon points="80,82 96,30 112,82" />
              <polygon points="118,86 132,38 146,86" />
              <polygon points="560,72 578,18 596,72" />
              <polygon points="602,68 618,22 634,68" />
              <polygon points="645,62 664,12 682,62" />
            </g>`
          : ''
      }
    `;
  } else if (layer.kind === 'water_river' || layer.kind === 'ocean_waves') {
    const s1 = Math.sin(waveShift) * 8;
    const s2 = Math.cos(waveShift * 1.2) * 10;
    shape = `
      <path d="M-30 ${52 + s1 * 0.2} Q90 ${26 + s1 * 0.3} 210 48 T450 44 T690 50 L790 42 L790 240 L-30 240 Z"
        fill="${layer.color}" fill-opacity="0.88" stroke="${layer.accentColor}" stroke-width="3.5" filter="url(#tf-${uid})" />
      <path d="M-25 ${92 + s2 * 0.25} Q130 ${68 - s1 * 0.3} 290 94 T610 88 T790 96 L790 240 L-25 240 Z"
        fill="${layer.color}" stroke="${layer.accentColor}" stroke-width="4" filter="url(#tf-${uid})" />
      <path d="M40 ${72 + s1 * 0.2} Q120 62 200 72 M320 ${74 - s2 * 0.2} Q420 64 520 74 M570 ${116 + s1 * 0.2} Q655 106 725 116"
        fill="none" stroke="${layer.accentColor}" stroke-width="4.5" stroke-linecap="round" opacity="0.85" />
    `;
  } else if (layer.kind === 'cloud_bank') {
    shape = `
      <path d="M-10 75 Q65 18 145 48 Q220 12 315 44 Q415 16 510 52 Q615 14 770 62 L770 112 Q610 84 480 98 Q315 74 170 96 Q75 82 -10 102 Z"
        fill="${layer.color}" fill-opacity="0.92" stroke="${layer.accentColor}" stroke-width="2.5" filter="url(#tf-${uid})" />
    `;
  } else {
    // foreground_foliage proscenium frame
    shape = `
      <path d="M-15 160 Q45 70 125 98 Q170 120 205 165 L205 240 L-15 240 Z" fill="${layer.color}" filter="url(#tf-${uid})" />
      <path d="M555 165 Q610 92 685 88 Q740 84 780 155 L780 240 L555 240 Z" fill="${layer.color}" filter="url(#tf-${uid})" />
      <path d="M38 148 Q74 108 110 132 M645 135 Q685 102 725 130" stroke="${layer.accentColor}" stroke-width="3" stroke-dasharray="6 5" fill="none" />
    `;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 220" preserveAspectRatio="none" style="width:100%;height:100%;overflow:visible;filter:${shadowDrop};">
    <defs>
      <filter id="tf-${uid}" x="-5%" y="-10%" width="110%" height="125%">
        <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="1" seed="${uid.length * 7}" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="${fuzzScale}" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <pattern id="corr-${uid}" width="12" height="12" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="12" stroke="#5b3b1e" stroke-width="3.5" opacity="0.45" />
      </pattern>
    </defs>
    ${shape}
  </svg>`;
}

/**
 * Generates high-craft dimensional SVG markup for any of the 20 Diorama Props,
 * complete with felt fuzz fringes, stitching, corrugated ridges, origami creases,
 * glowing backlit windows/lanterns, and attached glue/tape/brad hardware.
 */
export function renderDioramaPropSvg(prop: DioramaProp): string {
  const uid = prop.id.replace(/[^a-z0-9]/gi, '');
  const isFelt = prop.material === 'felt' || prop.fuzzLevel > 0;
  const dispScale = prop.fuzzLevel >= 2 ? 3.8 : prop.tornEdge ? 3.5 : prop.fuzzLevel === 1 ? 2.2 : 1.1;
  const freq = isFelt ? 0.34 : prop.tornEdge ? 0.14 : 0.06;

  let body = '';
  switch (prop.kind) {
    case 'felt_pine':
      body = `
        <rect x="52" y="88" width="16" height="24" rx="4" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2.5" />
        <polygon points="60,12 22,58 98,58" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <polygon points="60,34 16,80 104,80" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <polygon points="60,54 12,96 108,96" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <path d="M60 22 L60 88" stroke="#fffaf0" stroke-width="2" stroke-dasharray="5 5" opacity="0.65" />
      `;
      break;
    case 'oak_tree':
      body = `
        <path d="M52 72 L48 112 L72 112 L68 72 Z" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2.5" />
        <circle cx="42" cy="52" r="26" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <circle cx="78" cy="52" r="24" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <circle cx="60" cy="34" r="27" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <circle cx="60" cy="44" r="20" fill="none" stroke="#fffaf0" stroke-width="2" stroke-dasharray="5 5" opacity="0.6" />
      `;
      break;
    case 'cardboard_cottage':
      body = `
        <rect x="24" y="54" width="72" height="56" rx="4" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <rect x="24" y="54" width="72" height="56" fill="url(#pcorr-${uid})" opacity="0.38" />
        <polygon points="14,58 60,16 106,58" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <rect x="76" y="22" width="12" height="22" fill="${prop.color}" stroke="#2b2a33" stroke-width="2" />
        <rect x="52" y="78" width="18" height="32" rx="8" fill="#6b4423" stroke="#2b2a33" stroke-width="2" />
        <rect x="32" y="64" width="14" height="16" rx="2" fill="#ffe17d" stroke="#2b2a33" stroke-width="2" filter="url(#pglow-${uid})" />
        <rect x="74" y="64" width="14" height="16" rx="2" fill="#ffe17d" stroke="#2b2a33" stroke-width="2" filter="url(#pglow-${uid})" />
        <path d="M39 64 L39 80 M32 72 L46 72 M81 64 L81 80 M74 72 L88 72" stroke="#6b4423" stroke-width="1.5" />
      `;
      break;
    case 'origami_boat':
      body = `
        <polygon points="16,74 104,74 88,98 32,98" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <polygon points="60,24 34,74 86,74" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <polygon points="60,24 60,74 86,74" fill="#d9ccb6" opacity="0.45" />
        <path d="M24 84 L96 84" stroke="${prop.accentColor}" stroke-width="4" />
      `;
      break;
    case 'glowing_lantern':
      body = `
        <circle cx="60" cy="64" r="38" fill="#ffcf66" opacity="0.32" filter="url(#pglow-${uid})" />
        <rect x="48" y="24" width="24" height="8" rx="3" fill="#4f3b2b" stroke="#2b2a33" stroke-width="2" />
        <rect x="38" y="32" width="44" height="58" rx="14" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <ellipse cx="60" cy="60" rx="14" ry="18" fill="#fff7cc" opacity="0.88" />
        <path d="M40 48 L80 48 M40 72 L80 72" stroke="${prop.accentColor}" stroke-width="2" opacity="0.7" />
        <rect x="48" y="90" width="24" height="8" rx="3" fill="#4f3b2b" stroke="#2b2a33" stroke-width="2" />
      `;
      break;
    case 'yarn_cloud':
      body = `
        <path d="M28 84 Q14 84 14 68 Q14 54 28 52 Q34 32 56 32 Q74 32 82 46 Q104 46 106 66 Q106 84 88 84 Z"
          fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <path d="M30 68 Q45 58 60 66 Q75 74 90 64" fill="none" stroke="${prop.accentColor}" stroke-width="3" stroke-dasharray="6 5" />
      `;
      break;
    case 'felt_toadstool':
      body = `
        <path d="M48 64 L44 106 Q60 112 76 106 L72 64 Z" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <path d="M16 68 Q16 24 60 24 Q104 24 104 68 Z" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <circle cx="42" cy="48" r="7" fill="${prop.accentColor}" />
        <circle cx="68" cy="38" r="6" fill="${prop.accentColor}" />
        <circle cx="82" cy="54" r="5" fill="${prop.accentColor}" />
      `;
      break;
    case 'wooden_bridge':
      body = `
        <path d="M10 88 Q60 38 110 88 L110 104 Q60 64 10 104 Z" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <path d="M14 74 Q60 26 106 74" fill="none" stroke="${prop.accentColor}" stroke-width="5" stroke-linecap="round" />
        <path d="M28 62 L28 82 M60 48 L60 70 M92 62 L92 82" stroke="${prop.accentColor}" stroke-width="4" />
      `;
      break;
    case 'campfire':
      body = `
        <circle cx="60" cy="64" r="36" fill="#ffbe55" opacity="0.28" filter="url(#pglow-${uid})" />
        <rect x="24" y="88" width="72" height="12" rx="5" transform="rotate(10 60 94)" fill="#7a4c2a" stroke="#2b2a33" stroke-width="2" />
        <rect x="24" y="88" width="72" height="12" rx="5" transform="rotate(-12 60 94)" fill="#966138" stroke="#2b2a33" stroke-width="2" />
        <path d="M60 24 Q86 52 78 86 L42 86 Q34 54 60 24 Z" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <path d="M60 44 Q74 64 68 84 L52 84 Q46 64 60 44 Z" fill="${prop.accentColor}" />
      `;
      break;
    case 'paper_sun':
      body = `
        <circle cx="60" cy="60" r="46" fill="#ffdc7a" opacity="0.34" filter="url(#pglow-${uid})" />
        <polygon points="60,8 68,26 88,16 84,36 106,36 92,52 110,64 90,72 98,92 78,88 76,108 60,96 44,108 42,88 22,92 30,72 10,64 28,52 14,36 36,36 32,16 52,26"
          fill="${prop.color}" stroke="#2b2a33" stroke-width="2" filter="url(#pf-${uid})" />
        <circle cx="60" cy="60" r="24" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2" />
      `;
      break;
    case 'crescent_moon':
      body = `
        <circle cx="60" cy="60" r="42" fill="#ffe58f" opacity="0.25" filter="url(#pglow-${uid})" />
        <path d="M74 18 A42 42 0 1 0 92 92 A32 32 0 1 1 74 18 Z"
          fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <circle cx="48" cy="46" r="3" fill="${prop.accentColor}" />
        <circle cx="42" cy="70" r="2.5" fill="${prop.accentColor}" />
      `;
      break;
    case 'waterfall':
      body = `
        <path d="M32 14 L88 14 L98 106 L22 106 Z" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <path d="M44 22 L40 98 M60 18 L60 100 M76 22 L80 98" stroke="${prop.accentColor}" stroke-width="4" stroke-dasharray="12 7" stroke-linecap="round" />
        <ellipse cx="60" cy="102" rx="44" ry="10" fill="${prop.accentColor}" opacity="0.9" />
      `;
      break;
    case 'meadow_bush':
      body = `
        <path d="M18 96 Q14 58 40 56 Q56 32 80 54 Q106 56 102 96 Z" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <circle cx="42" cy="72" r="5" fill="${prop.accentColor}" />
        <circle cx="64" cy="62" r="5" fill="${prop.accentColor}" />
        <circle cx="80" cy="78" r="5" fill="${prop.accentColor}" />
      `;
      break;
    case 'stone_boulder':
      body = `
        <polygon points="18,98 30,48 64,34 96,52 104,98" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <polygon points="30,48 64,34 62,98 18,98" fill="${prop.accentColor}" opacity="0.45" />
      `;
      break;
    case 'picket_fence':
      body = `
        <rect x="12" y="54" width="96" height="10" rx="3" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2" />
        <rect x="12" y="82" width="96" height="10" rx="3" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2" />
        <polygon points="22,104 22,42 30,30 38,42 38,104" fill="${prop.color}" stroke="#2b2a33" stroke-width="2" />
        <polygon points="52,104 52,42 60,30 68,42 68,104" fill="${prop.color}" stroke="#2b2a33" stroke-width="2" />
        <polygon points="82,104 82,42 90,30 98,42 98,104" fill="${prop.color}" stroke="#2b2a33" stroke-width="2" />
      `;
      break;
    case 'lily_pad':
      body = `
        <path d="M60 66 L104 52 A46 28 0 1 1 92 42 Z" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <circle cx="52" cy="56" r="10" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2" />
        <circle cx="52" cy="56" r="4" fill="#ffe078" />
      `;
      break;
    case 'windmill':
      body = `
        <polygon points="44,108 52,44 68,44 76,108" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <g stroke="#2b2a33" stroke-width="2">
          <rect x="56" y="10" width="8" height="36" rx="2" fill="${prop.accentColor}" />
          <rect x="56" y="50" width="8" height="36" rx="2" fill="${prop.accentColor}" />
          <rect x="22" y="44" width="36" height="8" rx="2" fill="${prop.accentColor}" />
          <rect x="62" y="44" width="36" height="8" rx="2" fill="${prop.accentColor}" />
        </g>
        <circle cx="60" cy="48" r="6" fill="#f4b63f" stroke="#2b2a33" stroke-width="2" />
      `;
      break;
    case 'paper_bird':
      body = `
        <polygon points="14,58 58,48 106,36 74,70 96,94 56,74 28,84" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <polygon points="58,48 106,36 74,70" fill="${prop.accentColor}" opacity="0.45" />
        <circle cx="34" cy="58" r="3" fill="#2b2a33" />
      `;
      break;
    case 'star_bunting':
      body = `
        <path d="M8 34 Q60 66 112 34" fill="none" stroke="#6b4423" stroke-width="3" />
        <polygon points="28,44 33,56 45,56 35,64 39,76 28,68 17,76 21,64 11,56 23,56" fill="${prop.color}" stroke="#2b2a33" stroke-width="2" />
        <polygon points="60,54 65,66 77,66 67,74 71,86 60,78 49,86 53,74 43,66 55,66" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2" />
        <polygon points="92,44 97,56 109,56 99,64 103,76 92,68 81,76 85,64 75,56 87,56" fill="${prop.color}" stroke="#2b2a33" stroke-width="2" />
      `;
      break;
    case 'paper_hot_air_balloon':
      body = `
        <circle cx="60" cy="48" r="38" fill="#ffe17d" opacity="0.22" filter="url(#pglow-${uid})" />
        <ellipse cx="60" cy="46" rx="32" ry="34" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <ellipse cx="60" cy="46" rx="18" ry="34" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2" />
        <ellipse cx="60" cy="46" rx="7" ry="34" fill="#fffaf0" opacity="0.88" stroke="#2b2a33" stroke-width="1.6" />
        <path d="M46 76 L50 92 M74 76 L70 92" stroke="#6b4423" stroke-width="2.2" />
        <rect x="47" y="92" width="26" height="16" rx="4" fill="#b58454" stroke="#2b2a33" stroke-width="2.2" />
        <path d="M47 100 H73" stroke="#6b4423" stroke-width="2" />
      `;
      break;
    case 'felt_rainbow':
      body = `
        <g filter="url(#pf-${uid})">
          <path d="M16 86 A44 44 0 0 1 104 86" fill="none" stroke="${prop.color}" stroke-width="10" stroke-linecap="round" />
          <path d="M26 86 A34 34 0 0 1 94 86" fill="none" stroke="#f4b63f" stroke-width="10" stroke-linecap="round" />
          <path d="M36 86 A24 24 0 0 1 84 86" fill="none" stroke="#3f9b5f" stroke-width="9" stroke-linecap="round" />
          <path d="M45 86 A15 15 0 0 1 75 86" fill="none" stroke="${prop.accentColor}" stroke-width="8" stroke-linecap="round" />
          <circle cx="20" cy="88" r="12" fill="#fffaf0" stroke="#2b2a33" stroke-width="2.2" />
          <circle cx="100" cy="88" r="12" fill="#fffaf0" stroke="#2b2a33" stroke-width="2.2" />
        </g>
      `;
      break;
    case 'origami_crane':
      body = `
        <polygon points="14,56 44,54 58,20 74,52 106,36 74,72 52,82 32,70" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.4" stroke-linejoin="round" filter="url(#pf-${uid})" />
        <polygon points="44,54 58,20 74,52 56,64" fill="${prop.accentColor}" opacity="0.52" stroke="#2b2a33" stroke-width="2" stroke-linejoin="round" />
        <polygon points="14,56 26,48 32,58" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="1.8" />
        <circle cx="29" cy="54" r="2.2" fill="#2b2a33" />
      `;
      break;
    case 'cardboard_lighthouse':
      body = `
        <polygon points="60,26 116,12 116,42" fill="#ffe17d" opacity="0.42" filter="url(#pglow-${uid})" />
        <polygon points="38,108 46,36 74,36 82,108" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <polygon points="43,60 77,60 79,76 41,76" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2" />
        <polygon points="45,38 75,38 76,48 44,48" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2" />
        <rect x="46" y="20" width="28" height="16" rx="3" fill="#ffe17d" stroke="#2b2a33" stroke-width="2.2" filter="url(#pglow-${uid})" />
        <polygon points="42,20 60,8 78,20" fill="${prop.accentColor}" stroke="#2b2a33" stroke-width="2.2" />
        <rect x="53" y="88" width="14" height="20" rx="5" fill="#6b4423" stroke="#2b2a33" stroke-width="2" />
      `;
      break;
    case 'paper_mountain':
    default:
      body = `
        <polygon points="10,104 60,18 110,104" fill="${prop.color}" stroke="#2b2a33" stroke-width="2.5" filter="url(#pf-${uid})" />
        <polygon points="60,18 110,104 60,104" fill="#1e1712" opacity="0.18" />
        <polygon points="44,46 60,18 76,46 66,42 60,52 52,42" fill="${prop.accentColor}" />
      `;
      break;
  }

  // Crease fold highlight
  const creaseOverlay = prop.creased
    ? `<line x1="60" y1="16" x2="60" y2="104" stroke="#fffaf0" stroke-width="2.5" stroke-dasharray="4 4" opacity="0.8" />`
    : '';

  // Snip notch indicator
  const snipOverlay = prop.snipped
    ? `<path d="M22 44 L44 58" stroke="#fffaf0" stroke-width="3" stroke-dasharray="5 3" stroke-linecap="round" />`
    : '';

  // Hardware visuals (Washi Tape, Wet Glue, Brass Brad)
  let hardware = '';
  if (prop.glue === 'washi_tape') {
    hardware = `<rect x="40" y="10" width="40" height="14" rx="2" transform="rotate(-11 60 17)" fill="rgba(255,232,148,0.86)" stroke="#c29e4c" stroke-width="1.5" />`;
  } else if (prop.glue === 'wet_glue') {
    hardware = `<circle cx="60" cy="86" r="10" fill="rgba(218,240,255,0.82)" stroke="#7cb6e6" stroke-width="1.5" />
      <circle cx="57" cy="83" r="3" fill="#ffffff" opacity="0.9" />`;
  } else if (prop.glue === 'brass_brad') {
    hardware = `<circle cx="60" cy="56" r="7" fill="url(#pbrad-${uid})" stroke="#6b4423" stroke-width="1.8" />
      <line x1="56" y1="56" x2="64" y2="56" stroke="#6b4423" stroke-width="1.5" />`;
  }

  // Crumbs stuck onto wet craft glue!
  const stuckDots =
    prop.stuckCrumbs > 0
      ? Array.from({ length: Math.min(8, prop.stuckCrumbs) }, (_, i) => {
          const angle = i * 1.1;
          const cx = 60 + Math.cos(angle) * (6 + (i % 3) * 5);
          const cy = 84 + Math.sin(angle) * (4 + (i % 2) * 4);
          return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="2.8" fill="${
            i % 2 === 0 ? '#f4b63f' : '#e2574c'
          }" />`;
        }).join('')
      : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
    <defs>
      <filter id="pf-${uid}" x="-12%" y="-12%" width="124%" height="124%">
        <feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="1" seed="${uid.length * 13}" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="${dispScale}" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <filter id="pglow-${uid}" x="-35%" y="-35%" width="170%" height="170%">
        <feGaussianBlur stdDeviation="4" result="blur" />
        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
      </filter>
      <pattern id="pcorr-${uid}" width="8" height="8" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="8" stroke="#6b4423" stroke-width="2.5" opacity="0.45" />
      </pattern>
      <radialGradient id="pbrad-${uid}" cx="35%" cy="35%">
        <stop offset="0%" stop-color="#fff4b8" />
        <stop offset="65%" stop-color="#e3a834" />
        <stop offset="100%" stop-color="#8f5d16" />
      </radialGradient>
    </defs>
    ${body}
    ${creaseOverlay}
    ${snipOverlay}
    ${hardware}
    ${stuckDots}
  </svg>`;
}

export function dioramaPropToDataUri(prop: DioramaProp): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(renderDioramaPropSvg(prop))}`;
}

export function propTemplatePreviewUri(kind: DioramaPropKind): string {
  const sample = createDioramaProp(kind, 60, 60, { id: `prev-${kind}`, glue: 'none' });
  return dioramaPropToDataUri(sample);
}
