import type { CraftMaterialId, DeskThemeId, FontScaleId, FontThemeId, StationeryTemplateId } from '../types';

export interface CraftMaterialSpec {
  id: CraftMaterialId;
  label: string;
  swatch: string;
  edgeStyle: 'deckle' | 'fluted' | 'fuzzy' | 'serrated' | 'crinkle' | 'sparkle' | 'clean';
  cutRule: string;
  soundKind: 'paper' | 'cardboard' | 'felt' | 'sparkle' | 'tape';
}

export const CRAFT_MATERIALS: CraftMaterialSpec[] = [
  {
    id: 'mulberry',
    label: 'Torn Mulberry Paper',
    swatch: '#f4e7cf',
    edgeStyle: 'deckle',
    cutRule: 'Leaves soft hand-torn deckle edges and tiny cream paper snips.',
    soundKind: 'paper',
  },
  {
    id: 'corrugated',
    label: 'Corrugated Cardboard',
    swatch: '#c49664',
    edgeStyle: 'fluted',
    cutRule: 'Cutting across exposes wavy brown inner flutes along the scissor seam.',
    soundKind: 'cardboard',
  },
  {
    id: 'felt',
    label: 'Stitched Wool Felt',
    swatch: '#5d9f70',
    edgeStyle: 'fuzzy',
    cutRule: 'Snipping releases tiny soft felt fuzz along a fuzzy fabric cut line.',
    soundKind: 'felt',
  },
  {
    id: 'kraft',
    label: 'Heavy Kraft Paper',
    swatch: '#cfa87a',
    edgeStyle: 'deckle',
    cutRule: 'Crisp brown craft cut with sturdy folded creases.',
    soundKind: 'paper',
  },
  {
    id: 'tissue',
    label: 'Crinkled Tissue Paper',
    swatch: '#ffd9d2',
    edgeStyle: 'crinkle',
    cutRule: 'Delicate crinkle tear that unfolds into symmetrical patterns when folded.',
    soundKind: 'paper',
  },
  {
    id: 'gold_foil',
    label: 'Brushed Gold Foil',
    swatch: '#e8b948',
    edgeStyle: 'clean',
    cutRule: 'Reflects warm metallic highlights and sheds curled foil trimmings.',
    soundKind: 'sparkle',
  },
  {
    id: 'glitter',
    label: 'Glitter Cardstock',
    swatch: '#8a5fbf',
    edgeStyle: 'sparkle',
    cutRule: 'Scatters sparkling metallic confetti crumbs across the craft mat.',
    soundKind: 'sparkle',
  },
  {
    id: 'linen',
    label: 'Woven Linen Cloth',
    swatch: '#e5d8c0',
    edgeStyle: 'fuzzy',
    cutRule: 'Unravels tiny woven crosshatch threads along the scissor edge.',
    soundKind: 'felt',
  },
  {
    id: 'washi_polka',
    label: 'Polka Washi Tape',
    swatch: '#f4b63f',
    edgeStyle: 'serrated',
    cutRule: 'Tears with a serrated zig-zag tape end ready to stick onto paper corners.',
    soundKind: 'tape',
  },
  {
    id: 'washi_stripe',
    label: 'Striped Washi Tape',
    swatch: '#3d8fd6',
    edgeStyle: 'serrated',
    cutRule: 'Peels with crisp diagonal stripes and translucent sticky edges.',
    soundKind: 'tape',
  },
  {
    id: 'cork',
    label: 'Craft Cork Sheet',
    swatch: '#b7895c',
    edgeStyle: 'deckle',
    cutRule: 'Crumbs lightly along the cut edge and holds brass brads firmly.',
    soundKind: 'cardboard',
  },
  {
    id: 'blueprint',
    label: 'Blueprint Craft Grid',
    swatch: '#3d79b4',
    edgeStyle: 'clean',
    cutRule: 'Cuts along measured grid squares for clean architectural folds.',
    soundKind: 'paper',
  },
];

export interface DeskThemeSpec {
  id: DeskThemeId;
  label: string;
  description: string;
  previewColor: string;
  accentColor: string;
}

export const DESK_THEMES: DeskThemeSpec[] = [
  {
    id: 'kraft',
    label: 'Warm Kraft Desk',
    description: 'Classic sunlit brown kraft table with soft paper grain.',
    previewColor: '#c69d6d',
    accentColor: '#a9835a',
  },
  {
    id: 'birch',
    label: 'Sunlit Birch Plywood',
    description: 'Pale honey wood table with gentle blond woodgrain.',
    previewColor: '#dfcaa8',
    accentColor: '#be9f74',
  },
  {
    id: 'sage',
    label: 'Sage Cutting Mat',
    description: 'Self-healing sage green craft mat with faint ruler grid.',
    previewColor: '#6f937a',
    accentColor: '#4c7058',
  },
  {
    id: 'linen',
    label: 'Woven Linen Table',
    description: 'Soft oatmeal cloth with crosshatch craft weave.',
    previewColor: '#d9d0be',
    accentColor: '#b4a792',
  },
  {
    id: 'cork',
    label: 'Studio Pinboard Cork',
    description: 'Warm speckled pinboard cork for pinning sketches and notes.',
    previewColor: '#ba8c5e',
    accentColor: '#8e6138',
  },
  {
    id: 'midnight',
    label: 'Midnight Felt Studio',
    description: 'Deep navy-slate craft felt that makes bright paper pop.',
    previewColor: '#37445c',
    accentColor: '#253044',
  },
];

export interface FontThemeSpec {
  id: FontThemeId;
  label: string;
  description: string;
  headStack: string;
  bodyStack: string;
  sampleLine: string;
}

export const FONT_THEMES: FontThemeSpec[] = [
  {
    id: 'storybook',
    label: 'Storybook Press',
    description: 'Warm, quirky soft-serif Fraunces display paired with cozy Nunito body.',
    headStack: '"Fraunces", Georgia, serif',
    bodyStack: '"Nunito", system-ui, sans-serif',
    sampleLine: 'Cut paper, fuzzy felt hills, and lantern tales',
  },
  {
    id: 'sketchbook',
    label: 'Hand-Lettered Sketchbook',
    description: 'Playful marker-pen Shantell Sans headings with Patrick Hand notebook script.',
    headStack: '"Shantell Sans", "Patrick Hand", cursive',
    bodyStack: '"Patrick Hand", "Nunito", cursive',
    sampleLine: 'Tear the tissue waves and tape a paper boat',
  },
  {
    id: 'printshop',
    label: 'Woodblock Printshop',
    description: 'Artisanal Bricolage Grotesque collage display paired with warm Lora book serif.',
    headStack: '"Bricolage Grotesque", system-ui, sans-serif',
    bodyStack: '"Lora", Georgia, serif',
    sampleLine: 'Edition No. 4: Shadowbox Mountains and Glow',
  },
  {
    id: 'clay',
    label: 'Clay Stamp & Zine',
    description: 'Chunky stamped-clay Fredoka lettering built for bold storybook titles.',
    headStack: '"Fredoka", "Nunito", sans-serif',
    bodyStack: '"Nunito", system-ui, sans-serif',
    sampleLine: 'Pin a brass brad so the paper windmill spins',
  },
  {
    id: 'letterpress',
    label: 'Botanical Letterpress',
    description: 'Classic illustrated-book Young Serif display with literary Lora prose.',
    headStack: '"Young Serif", Georgia, serif',
    bodyStack: '"Lora", Georgia, serif',
    sampleLine: 'Chapter One: The Lantern Village by the River',
  },
  {
    id: 'accessible',
    label: 'Open-Legibility Studio',
    description: 'Wide Lexend and Atkinson Hyperlegible Next letterforms with effortless clarity.',
    headStack: '"Lexend", system-ui, sans-serif',
    bodyStack: '"Atkinson Hyperlegible Next", "Lexend", sans-serif',
    sampleLine: 'Clear, calm letters with generous breathing room',
  },
];

export const FONT_SCALE_VALUES: Record<FontScaleId, string> = {
  normal: '17px',
  large: '19px',
  xl: '21px',
};

export interface StationeryTemplateSpec {
  id: StationeryTemplateId;
  title: string;
  tagline: string;
  paperBg: string;
  borderColor: string;
  accentColor: string;
  inkColor: string;
  softInkColor: string;
  binding: 'spiral' | 'stitched' | 'brass_brads' | 'tape_spine';
  motif: 'botanical' | 'ruled' | 'pressed_floral' | 'stars' | 'grid' | 'gingham' | 'deckle' | 'corrugated';
}

export const STATIONERY_TEMPLATES: StationeryTemplateSpec[] = [
  {
    id: 'field_journal',
    title: 'Field Journal Cream',
    tagline: 'Dotted cream naturalist stock with pressed leaf corners.',
    paperBg: '#f7f1e1',
    borderColor: '#9c7b53',
    accentColor: '#3f9b5f',
    inkColor: '#2b2a33',
    softInkColor: '#5d5560',
    binding: 'stitched',
    motif: 'botanical',
  },
  {
    id: 'schoolhouse_ruled',
    title: 'Schoolhouse Ruled Pad',
    tagline: 'Sky-blue writing rules, berry margin line, and wire spiral rings.',
    paperBg: '#fffdf5',
    borderColor: '#3d8fd6',
    accentColor: '#e2574c',
    inkColor: '#23283b',
    softInkColor: '#53607a',
    binding: 'spiral',
    motif: 'ruled',
  },
  {
    id: 'pressed_flower',
    title: 'Pressed-Flower Letterpress',
    tagline: 'Warm cotton paper framed with cut wildflowers and rose tape.',
    paperBg: '#fdf6ec',
    borderColor: '#d97a6c',
    accentColor: '#e2574c',
    inkColor: '#382528',
    softInkColor: '#6d5054',
    binding: 'stitched',
    motif: 'pressed_floral',
  },
  {
    id: 'starlight_scrapbook',
    title: 'Starlight Indigo Scrapbook',
    tagline: 'Deep midnight construction paper with gold-foil star corners.',
    paperBg: '#26314a',
    borderColor: '#e8b948',
    accentColor: '#f4b63f',
    inkColor: '#fffaf0',
    softInkColor: '#d3ddf0',
    binding: 'brass_brads',
    motif: 'stars',
  },
  {
    id: 'blueprint_grid',
    title: 'Blueprint Craft Grid',
    tagline: 'Crisp studio grid paper for paper-robot and treehouse plans.',
    paperBg: '#eef6fa',
    borderColor: '#2f72a8',
    accentColor: '#2e9f99',
    inkColor: '#1f3247',
    softInkColor: '#486685',
    binding: 'spiral',
    motif: 'grid',
  },
  {
    id: 'gingham_zine',
    title: 'Gingham Picnic Zine',
    tagline: 'Checked storybook border, masking tape tabs, and stitched fold.',
    paperBg: '#fffaf0',
    borderColor: '#d96941',
    accentColor: '#f07c38',
    inkColor: '#2b2a33',
    softInkColor: '#64544b',
    binding: 'tape_spine',
    motif: 'gingham',
  },
  {
    id: 'watercolour_deckle',
    title: 'Watercolour Deckle Folio',
    tagline: 'Heavy textured cold-press stock with soft torn outer frame.',
    paperBg: '#f9f5eb',
    borderColor: '#8a5fbf',
    accentColor: '#8a5fbf',
    inkColor: '#2b2638',
    softInkColor: '#5f5573',
    binding: 'stitched',
    motif: 'deckle',
  },
  {
    id: 'corrugated_popup',
    title: 'Corrugated Pop-Up Folio',
    tagline: 'Sturdy kraft cardboard spreads pinned with golden brass brads.',
    paperBg: '#e4cca8',
    borderColor: '#7a522a',
    accentColor: '#c83f35',
    inkColor: '#2e2014',
    softInkColor: '#5b432b',
    binding: 'brass_brads',
    motif: 'corrugated',
  },
];

/**
 * Shared SVG <defs> string delivering authentic cut-paper craft materiality
 * (fiber noise, deckle/torn edges, cast cardboard lift shadows, and 12 craft material fills).
 * Safe to embed in any standalone SVG, data URI, or backend export.
 */
export function buildCraftSvgDefs(uidPrefix: string, baseColor: string, accentColor: string): string {
  const p = uidPrefix;
  return `
    <defs>
      <filter id="${p}-paper-lift" x="-12%" y="-12%" width="128%" height="128%">
        <feDropShadow dx="2.5" dy="4" stdDeviation="2.2" flood-color="#3a240e" flood-opacity="0.34"/>
      </filter>
      <filter id="${p}-deckle" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="0.065" numOctaves="3" seed="11" result="noise"/>
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="${p}-fiber" x="0%" y="0%" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.78" numOctaves="2" seed="5" result="grain"/>
        <feColorMatrix in="grain" type="matrix" values="0 0 0 0 0.36  0 0 0 0 0.24  0 0 0 0 0.12  0 0 0 0.18 0" result="tinted"/>
        <feComposite in="tinted" in2="SourceGraphic" operator="atop" result="textured"/>
        <feBlend in="SourceGraphic" in2="textured" mode="multiply"/>
      </filter>
      <pattern id="${p}-mat-mulberry" width="28" height="28" patternUnits="userSpaceOnUse">
        <rect width="28" height="28" fill="${baseColor}"/>
        <path d="M3 7 Q9 5 14 9 M18 19 Q23 15 26 21 M6 22 Q11 25 15 20" stroke="#fffaf0" stroke-opacity="0.28" stroke-width="1.2" fill="none"/>
        <circle cx="9" cy="14" r="0.9" fill="#3a240e" fill-opacity="0.14"/>
        <circle cx="21" cy="7" r="1.1" fill="#3a240e" fill-opacity="0.12"/>
      </pattern>
      <pattern id="${p}-mat-corrugated" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="${baseColor}"/>
        <rect x="0" y="0" width="5" height="12" fill="#3a240e" fill-opacity="0.16"/>
        <rect x="5" y="0" width="2" height="12" fill="#fffaf0" fill-opacity="0.18"/>
      </pattern>
      <pattern id="${p}-mat-felt" width="18" height="18" patternUnits="userSpaceOnUse">
        <rect width="18" height="18" fill="${baseColor}"/>
        <path d="M2 4 L6 7 M11 3 L14 8 M4 14 L9 12 M13 15 L17 12" stroke="#fffaf0" stroke-opacity="0.24" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M7 2 L5 6 M15 9 L11 11 M2 11 L6 16" stroke="#2b2a33" stroke-opacity="0.16" stroke-width="1" stroke-linecap="round"/>
      </pattern>
      <pattern id="${p}-mat-kraft" width="22" height="22" patternUnits="userSpaceOnUse">
        <rect width="22" height="22" fill="${baseColor}"/>
        <circle cx="4" cy="6" r="1" fill="#4f3318" fill-opacity="0.22"/>
        <circle cx="16" cy="14" r="1.2" fill="#4f3318" fill-opacity="0.18"/>
        <circle cx="11" cy="19" r="0.8" fill="#fffaf0" fill-opacity="0.2"/>
        <line x1="0" y1="11" x2="22" y2="12" stroke="#4f3318" stroke-opacity="0.08" stroke-width="1"/>
      </pattern>
      <pattern id="${p}-mat-tissue" width="32" height="32" patternUnits="userSpaceOnUse">
        <rect width="32" height="32" fill="${baseColor}" fill-opacity="0.92"/>
        <path d="M0 10 L14 4 L32 14 M0 26 L18 18 L32 28 M14 4 L18 18" stroke="#fffaf0" stroke-opacity="0.32" stroke-width="1.4" fill="none"/>
        <path d="M0 11 L14 5 L32 15" stroke="#3a240e" stroke-opacity="0.09" stroke-width="1" fill="none"/>
      </pattern>
      <linearGradient id="${p}-mat-gold_foil" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fff0a8"/>
        <stop offset="35%" stop-color="${baseColor}"/>
        <stop offset="68%" stop-color="#c48a1c"/>
        <stop offset="100%" stop-color="#ffe794"/>
      </linearGradient>
      <pattern id="${p}-mat-glitter" width="20" height="20" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill="${baseColor}"/>
        <polygon points="4,2 5.5,5 8,5.5 5.5,7 4,10 2.5,7 0,5.5 2.5,5" fill="#fffaf0" fill-opacity="0.58"/>
        <circle cx="14" cy="6" r="1.8" fill="#ffe699" fill-opacity="0.68"/>
        <circle cx="16" cy="15" r="1.4" fill="#fffaf0" fill-opacity="0.52"/>
        <circle cx="7" cy="16" r="1.3" fill="${accentColor}" fill-opacity="0.55"/>
      </pattern>
      <pattern id="${p}-mat-linen" width="12" height="12" patternUnits="userSpaceOnUse">
        <rect width="12" height="12" fill="${baseColor}"/>
        <path d="M0 3 H12 M0 9 H12 M3 0 V12 M9 0 V12" stroke="#3a240e" stroke-opacity="0.12" stroke-width="1"/>
        <path d="M0 6 H12 M6 0 V12" stroke="#fffaf0" stroke-opacity="0.18" stroke-width="1"/>
      </pattern>
      <pattern id="${p}-mat-washi_polka" width="22" height="22" patternUnits="userSpaceOnUse">
        <rect width="22" height="22" fill="${baseColor}"/>
        <circle cx="6" cy="6" r="3.4" fill="${accentColor}" fill-opacity="0.65"/>
        <circle cx="17" cy="17" r="3.4" fill="#fffaf0" fill-opacity="0.68"/>
      </pattern>
      <pattern id="${p}-mat-washi_stripe" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
        <rect width="16" height="16" fill="${baseColor}"/>
        <rect x="0" y="0" width="6" height="16" fill="${accentColor}" fill-opacity="0.45"/>
        <rect x="9" y="0" width="2" height="16" fill="#fffaf0" fill-opacity="0.45"/>
      </pattern>
      <pattern id="${p}-mat-cork" width="20" height="20" patternUnits="userSpaceOnUse">
        <rect width="20" height="20" fill="${baseColor}"/>
        <rect x="2" y="3" width="4" height="2.5" rx="1" fill="#6b431e" fill-opacity="0.34"/>
        <rect x="11" y="8" width="5" height="2.5" rx="1" fill="#4f3012" fill-opacity="0.28"/>
        <rect x="5" y="14" width="4" height="2" rx="1" fill="#f7e6c4" fill-opacity="0.28"/>
        <circle cx="16" cy="16" r="1.4" fill="#6b431e" fill-opacity="0.3"/>
      </pattern>
      <pattern id="${p}-mat-blueprint" width="16" height="16" patternUnits="userSpaceOnUse">
        <rect width="16" height="16" fill="${baseColor}"/>
        <path d="M0 0 H16 M0 0 V16" stroke="#fffaf0" stroke-opacity="0.34" stroke-width="1"/>
      </pattern>
      <radialGradient id="${p}-brad-grad" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#fff0a8"/>
        <stop offset="55%" stop-color="#e0a73b"/>
        <stop offset="100%" stop-color="#9e6a14"/>
      </radialGradient>
      <radialGradient id="${p}-googly-dome" cx="32%" cy="28%" r="70%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="72%" stop-color="#f7f1e1"/>
        <stop offset="100%" stop-color="#d8cfb8"/>
      </radialGradient>
    </defs>
  `;
}

export function getMaterialFill(uidPrefix: string, material: CraftMaterialId): string {
  return `url(#${uidPrefix}-mat-${material})`;
}
