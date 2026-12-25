import type { CraftMaterialId, StickerEmblemId, StickerShapeId } from '../types';

export interface StickerShapeSpec {
  id: StickerShapeId;
  label: string;
  hint: string;
}

export interface StickerEmblemSpec {
  id: StickerEmblemId;
  label: string;
}

export interface StickerPaletteSpec {
  id: string;
  label: string;
  paperHex: string;
  inkHex: string;
  accentHex: string;
  material: CraftMaterialId;
}

export interface StickerSpec {
  shape: StickerShapeId;
  emblem: StickerEmblemId;
  label: string;
  paperHex: string;
  inkHex: string;
  accentHex: string;
  material: CraftMaterialId;
  stitched: boolean;
  foilSheen: boolean;
  deckleEdge: boolean;
}

export const STICKER_SHAPES: StickerShapeSpec[] = [
  { id: 'scallop', label: 'Scallop Seal', hint: 'Fluted cookie-edge paper sticker' },
  { id: 'postage', label: 'Postage Stamp', hint: 'Perforated letterpress mail stamp' },
  { id: 'wax_seal', label: 'Wax Medallion', hint: 'Pressed warm storybook seal' },
  { id: 'starburst', label: 'Foil Starburst', hint: 'Crisp gold-award sticker star' },
  { id: 'ticket', label: 'Theatre Ticket', hint: 'Notched paper puppet-show stub' },
  { id: 'felt_heart', label: 'Felt Heart Patch', hint: 'Soft stitched wool craft patch' },
];

export const STICKER_EMBLEMS: StickerEmblemSpec[] = [
  { id: 'star', label: 'Paper Star' },
  { id: 'leaf', label: 'Woodland Leaf' },
  { id: 'frog', label: 'Pond Frog' },
  { id: 'crown', label: 'Story Crown' },
  { id: 'moon', label: 'Crescent Moon' },
  { id: 'rainbow', label: 'Felt Rainbow' },
  { id: 'acorn', label: 'Oak Acorn' },
  { id: 'paper_plane', label: 'Paper Plane' },
  { id: 'heart', label: 'Craft Heart' },
  { id: 'butterfly', label: 'Tissue Butterfly' },
];

export const STICKER_PALETTES: StickerPaletteSpec[] = [
  {
    id: 'honey_cream',
    label: 'Honey Cream',
    paperHex: '#fff4d6',
    inkHex: '#3f9b5f',
    accentHex: '#f4b63f',
    material: 'mulberry',
  },
  {
    id: 'terracotta_kraft',
    label: 'Kraft Terracotta',
    paperHex: '#e6c9a2',
    inkHex: '#c94c3d',
    accentHex: '#5a3a22',
    material: 'kraft',
  },
  {
    id: 'teal_washi',
    label: 'Teal Washi',
    paperHex: '#d7f0ec',
    inkHex: '#1f6f6b',
    accentHex: '#e87a42',
    material: 'washi_polka',
  },
  {
    id: 'berry_felt',
    label: 'Berry Wool Felt',
    paperHex: '#f7d5dd',
    inkHex: '#b83c5c',
    accentHex: '#f4b63f',
    material: 'felt',
  },
  {
    id: 'indigo_foil',
    label: 'Midnight Gold',
    paperHex: '#253559',
    inkHex: '#f5c754',
    accentHex: '#fff3c4',
    material: 'gold_foil',
  },
  {
    id: 'sage_linen',
    label: 'Meadow Linen',
    paperHex: '#dfeed9',
    inkHex: '#2f6d45',
    accentHex: '#d96b38',
    material: 'linen',
  },
  {
    id: 'buttercup_sun',
    label: 'Buttercup Tissue',
    paperHex: '#ffe89e',
    inkHex: '#8a4c1e',
    accentHex: '#e2574c',
    material: 'tissue',
  },
  {
    id: 'sky_postage',
    label: 'Harbour Sky',
    paperHex: '#d7eafb',
    inkHex: '#2b5e99',
    accentHex: '#e2574c',
    material: 'blueprint',
  },
];

export const DEFAULT_STICKER_SPEC: StickerSpec = {
  shape: 'scallop',
  emblem: 'frog',
  label: 'WOODLAND CLUB',
  paperHex: '#fff4d6',
  inkHex: '#3f9b5f',
  accentHex: '#f4b63f',
  material: 'mulberry',
  stitched: true,
  foilSheen: false,
  deckleEdge: false,
};

function escapeXml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function buildScallopPath(cx: number, cy: number, rOuter: number, rInner: number, lobes = 16): string {
  const pts: string[] = [];
  for (let i = 0; i < lobes; i += 1) {
    const a0 = (i / lobes) * Math.PI * 2;
    const aMid = ((i + 0.5) / lobes) * Math.PI * 2;
    const a1 = ((i + 1) / lobes) * Math.PI * 2;
    const x0 = cx + Math.cos(a0) * rInner;
    const y0 = cy + Math.sin(a0) * rInner;
    const xm = cx + Math.cos(aMid) * rOuter;
    const ym = cy + Math.sin(aMid) * rOuter;
    const x1 = cx + Math.cos(a1) * rInner;
    const y1 = cy + Math.sin(a1) * rInner;
    if (i === 0) {
      pts.push(`M ${x0.toFixed(1)} ${y0.toFixed(1)}`);
    }
    pts.push(`Q ${xm.toFixed(1)} ${ym.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`);
  }
  pts.push('Z');
  return pts.join(' ');
}

function buildStarburstPath(cx: number, cy: number, rOuter: number, rInner: number, points = 12): string {
  const pts: string[] = [];
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
  }
  return `M ${pts[0]} L ${pts.slice(1).join(' L ')} Z`;
}

function renderShapeLayers(spec: StickerSpec, uid: string): { base: string; stitch: string } {
  const fill = spec.paperHex;
  const filterAttr = spec.deckleEdge || spec.material === 'felt' ? `filter="url(#st-edge-${uid})"` : '';

  switch (spec.shape) {
    case 'postage': {
      const perfDots: string[] = [];
      for (let x = 28; x <= 192; x += 14) {
        perfDots.push(`<circle cx="${x}" cy="24" r="4" fill="#fffaf0" />`);
        perfDots.push(`<circle cx="${x}" cy="196" r="4" fill="#fffaf0" />`);
      }
      for (let y = 38; y <= 182; y += 14) {
        perfDots.push(`<circle cx="24" cy="${y}" r="4" fill="#fffaf0" />`);
        perfDots.push(`<circle cx="196" cy="${y}" r="4" fill="#fffaf0" />`);
      }
      return {
        base: `
          <rect x="20" y="20" width="180" height="180" rx="8" fill="#fffaf0" stroke="#2b2a33" stroke-width="2.6" />
          <rect x="26" y="26" width="168" height="168" rx="4" fill="${fill}" stroke="#2b2a33" stroke-width="2.2" ${filterAttr} />
          ${perfDots.join('')}
        `,
        stitch: `<rect x="37" y="37" width="146" height="146" rx="4" fill="none" stroke="${spec.inkHex}" stroke-width="2.2" stroke-dasharray="6 5" opacity="0.72" />`,
      };
    }
    case 'wax_seal':
      return {
        base: `
          <circle cx="110" cy="110" r="88" fill="#fffaf0" />
          <path d="${buildScallopPath(110, 110, 84, 77, 10)}" fill="${fill}" stroke="#2b2a33" stroke-width="2.8" ${filterAttr} />
          <circle cx="110" cy="110" r="64" fill="none" stroke="#2b2a33" stroke-opacity="0.28" stroke-width="4" />
        `,
        stitch: `<circle cx="110" cy="110" r="71" fill="none" stroke="${spec.inkHex}" stroke-width="2.2" stroke-dasharray="5 5" opacity="0.78" />`,
      };
    case 'starburst':
      return {
        base: `
          <path d="${buildStarburstPath(110, 110, 96, 75, 14)}" fill="#fffaf0" />
          <path d="${buildStarburstPath(110, 110, 88, 68, 14)}" fill="${fill}" stroke="#2b2a33" stroke-width="2.6" ${filterAttr} />
        `,
        stitch: `<circle cx="110" cy="110" r="61" fill="none" stroke="${spec.inkHex}" stroke-width="2.2" stroke-dasharray="6 5" opacity="0.75" />`,
      };
    case 'ticket':
      return {
        base: `
          <path d="M22 46 H198 V88 A16 16 0 0 0 198 132 V174 H22 V132 A16 16 0 0 0 22 88 Z" fill="#fffaf0" stroke="#2b2a33" stroke-width="6" stroke-linejoin="round" />
          <path d="M26 50 H194 V90 A14 14 0 0 0 194 130 V170 H26 V130 A14 14 0 0 0 26 90 Z" fill="${fill}" stroke="#2b2a33" stroke-width="2.6" stroke-linejoin="round" ${filterAttr} />
        `,
        stitch: `<rect x="40" y="60" width="140" height="100" rx="6" fill="none" stroke="${spec.inkHex}" stroke-width="2.2" stroke-dasharray="6 5" opacity="0.72" />`,
      };
    case 'felt_heart':
      return {
        base: `
          <path d="M110 192 C48 152, 18 116, 22 76 C26 42, 56 26, 82 36 C96 42, 105 52, 110 62 C115 52, 124 42, 138 36 C164 26, 194 42, 198 76 C202 116, 172 152, 110 192 Z"
            fill="#fffaf0" />
          <path d="M110 184 C54 148, 28 114, 31 78 C35 48, 60 35, 83 44 C96 49, 104 58, 110 68 C116 58, 124 49, 137 44 C160 35, 185 48, 189 78 C192 114, 166 148, 110 184 Z"
            fill="${fill}" stroke="#2b2a33" stroke-width="2.8" filter="url(#st-edge-${uid})" />
        `,
        stitch: `<path d="M110 172 C62 140, 40 110, 42 80 C45 58, 65 47, 84 54 C96 59, 104 68, 110 76 C116 68, 124 59, 136 54 C155 47, 175 58, 178 80 C180 110, 158 140, 110 172 Z" fill="none" stroke="${spec.inkHex}" stroke-width="2.4" stroke-dasharray="6 5" opacity="0.78" />`,
      };
    case 'scallop':
    default:
      return {
        base: `
          <path d="${buildScallopPath(110, 110, 95, 84, 16)}" fill="#fffaf0" />
          <path d="${buildScallopPath(110, 110, 88, 77, 16)}" fill="${fill}" stroke="#2b2a33" stroke-width="2.6" ${filterAttr} />
        `,
        stitch: `<circle cx="110" cy="110" r="69" fill="none" stroke="${spec.inkHex}" stroke-width="2.2" stroke-dasharray="6 5" opacity="0.74" />`,
      };
  }
}

function renderEmblemSvg(emblem: StickerEmblemId, ink: string, accent: string, yShift: number): string {
  const gOpen = `<g transform="translate(0 ${yShift})">`;
  const gClose = '</g>';
  switch (emblem) {
    case 'leaf':
      return `${gOpen}
        <path d="M76 134 C72 88, 102 58, 146 62 C146 106, 118 136, 76 134 Z" fill="${ink}" stroke="#2b2a33" stroke-width="2.6" stroke-linejoin="round" />
        <path d="M77 133 L132 76" stroke="${accent}" stroke-width="3.5" stroke-linecap="round" />
        <path d="M96 113 L95 92 M114 95 L131 96" stroke="${accent}" stroke-width="2.6" stroke-linecap="round" />
      ${gClose}`;
    case 'frog':
      return `${gOpen}
        <ellipse cx="110" cy="108" rx="36" ry="28" fill="${ink}" stroke="#2b2a33" stroke-width="2.6" />
        <circle cx="91" cy="80" r="12" fill="${ink}" stroke="#2b2a33" stroke-width="2.6" />
        <circle cx="129" cy="80" r="12" fill="${ink}" stroke="#2b2a33" stroke-width="2.6" />
        <circle cx="91" cy="80" r="5.5" fill="#fffaf0" />
        <circle cx="129" cy="80" r="5.5" fill="#fffaf0" />
        <circle cx="92.5" cy="80" r="2.8" fill="#2b2a33" />
        <circle cx="130.5" cy="80" r="2.8" fill="#2b2a33" />
        <circle cx="84" cy="108" r="5" fill="${accent}" opacity="0.75" />
        <circle cx="136" cy="108" r="5" fill="${accent}" opacity="0.75" />
        <path d="M96 112 Q110 124 124 112" fill="none" stroke="#2b2a33" stroke-width="3" stroke-linecap="round" />
      ${gClose}`;
    case 'crown':
      return `${gOpen}
        <polygon points="72,126 66,78 92,98 110,66 128,98 154,78 148,126" fill="${ink}" stroke="#2b2a33" stroke-width="2.6" stroke-linejoin="round" />
        <rect x="72" y="120" width="76" height="12" rx="4" fill="${accent}" stroke="#2b2a33" stroke-width="2.2" />
        <circle cx="110" cy="64" r="5" fill="${accent}" stroke="#2b2a33" stroke-width="2" />
        <circle cx="66" cy="76" r="4.5" fill="${accent}" stroke="#2b2a33" stroke-width="2" />
        <circle cx="154" cy="76" r="4.5" fill="${accent}" stroke="#2b2a33" stroke-width="2" />
      ${gClose}`;
    case 'moon':
      return `${gOpen}
        <path d="M124 62 A38 38 0 1 0 144 124 A29 29 0 1 1 124 62 Z" fill="${ink}" stroke="#2b2a33" stroke-width="2.6" stroke-linejoin="round" />
        <polygon points="134,74 137,81 144,82 139,87 140,94 134,91 128,94 129,87 124,82 131,81" fill="${accent}" stroke="#2b2a33" stroke-width="1.8" />
      ${gClose}`;
    case 'rainbow':
      return `${gOpen}
        <path d="M64 124 A46 46 0 0 1 156 124" fill="none" stroke="#e2574c" stroke-width="11" stroke-linecap="round" />
        <path d="M75 124 A35 35 0 0 1 145 124" fill="none" stroke="${accent}" stroke-width="11" stroke-linecap="round" />
        <path d="M86 124 A24 24 0 0 1 134 124" fill="none" stroke="${ink}" stroke-width="10" stroke-linecap="round" />
        <circle cx="66" cy="124" r="11" fill="#fffaf0" stroke="#2b2a33" stroke-width="2.2" />
        <circle cx="154" cy="124" r="11" fill="#fffaf0" stroke="#2b2a33" stroke-width="2.2" />
      ${gClose}`;
    case 'acorn':
      return `${gOpen}
        <path d="M82 96 C82 126, 98 138, 110 140 C122 138, 138 126, 138 96 Z" fill="${ink}" stroke="#2b2a33" stroke-width="2.6" />
        <path d="M74 98 C74 74, 92 68, 110 68 C128 68, 146 74, 146 98 Z" fill="${accent}" stroke="#2b2a33" stroke-width="2.6" />
        <path d="M110 68 C110 58, 116 54, 122 54" fill="none" stroke="#2b2a33" stroke-width="4" stroke-linecap="round" />
        <path d="M86 84 L134 84 M96 74 L106 96 M114 74 L124 96" stroke="#2b2a33" stroke-opacity="0.35" stroke-width="2" />
      ${gClose}`;
    case 'paper_plane':
      return `${gOpen}
        <polygon points="62,102 156,66 132,134 108,112" fill="${ink}" stroke="#2b2a33" stroke-width="2.6" stroke-linejoin="round" />
        <polygon points="156,66 108,112 104,132 120,121" fill="${accent}" stroke="#2b2a33" stroke-width="2.2" stroke-linejoin="round" />
      ${gClose}`;
    case 'heart':
      return `${gOpen}
        <path d="M110 138 C82 118, 70 100, 72 82 C74 66, 90 60, 102 68 C106 71, 109 75, 110 79 C111 75, 114 71, 118 68 C130 60, 146 66, 148 82 C150 100, 138 118, 110 138 Z" fill="${ink}" stroke="#2b2a33" stroke-width="2.6" />
        <path d="M110 128 C88 112, 80 98, 82 85" fill="none" stroke="${accent}" stroke-width="2.5" stroke-dasharray="5 4" stroke-linecap="round" />
      ${gClose}`;
    case 'butterfly':
      return `${gOpen}
        <path d="M110 98 C84 64, 62 72, 68 96 C72 110, 90 110, 106 104 Z" fill="${ink}" stroke="#2b2a33" stroke-width="2.5" />
        <path d="M110 98 C136 64, 158 72, 152 96 C148 110, 130 110, 114 104 Z" fill="${ink}" stroke="#2b2a33" stroke-width="2.5" />
        <path d="M108 104 C84 108, 76 128, 92 134 C102 138, 108 124, 108 108 Z" fill="${accent}" stroke="#2b2a33" stroke-width="2.5" />
        <path d="M112 104 C136 108, 144 128, 128 134 C118 138, 112 124, 112 108 Z" fill="${accent}" stroke="#2b2a33" stroke-width="2.5" />
        <rect x="106" y="80" width="8" height="44" rx="4" fill="#2b2a33" />
      ${gClose}`;
    case 'star':
    default:
      return `${gOpen}
        <polygon points="110,60 122,86 151,90 130,109 135,138 110,124 85,138 90,109 69,90 98,86" fill="${ink}" stroke="#2b2a33" stroke-width="2.6" stroke-linejoin="round" />
        <circle cx="110" cy="102" r="10" fill="${accent}" stroke="#2b2a33" stroke-width="2" />
      ${gClose}`;
  }
}

export function renderStickerSvg(spec: StickerSpec): string {
  const uid = `${spec.shape}${spec.emblem}${spec.paperHex.replace('#', '')}`.replace(/[^a-z0-9]/gi, '').slice(0, 18);
  const { base, stitch } = renderShapeLayers(spec, uid);
  const cleanLabel = spec.label.trim().slice(0, 18).toUpperCase();
  const yShift = cleanLabel ? -10 : 4;
  const emblemMarkup = renderEmblemSvg(spec.emblem, spec.inkHex, spec.accentHex, yShift);
  const edgeFreq = spec.material === 'felt' ? 0.28 : 0.09;
  const edgeScale = spec.material === 'felt' ? 3.2 : spec.deckleEdge ? 3.0 : 1.4;

  const captionMarkup = cleanLabel
    ? `
      <rect x="52" y="138" width="116" height="24" rx="6" fill="#fffaf0" fill-opacity="0.92" stroke="#2b2a33" stroke-width="2" />
      <text x="110" y="154" text-anchor="middle" font-family="'Fraunces', Georgia, serif" font-size="11.5" font-weight="800" letter-spacing="0.8" fill="#2b2a33">${escapeXml(cleanLabel)}</text>
    `
    : '';

  const foilMarkup = spec.foilSheen
    ? `<rect x="14" y="14" width="192" height="192" fill="url(#st-foil-${uid})" opacity="0.34" style="mix-blend-mode:screen;pointer-events:none;" />`
    : '';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" width="220" height="220">
    <defs>
      <filter id="st-edge-${uid}" x="-8%" y="-8%" width="116%" height="116%">
        <feTurbulence type="fractalNoise" baseFrequency="${edgeFreq}" numOctaves="3" seed="11" result="n" />
        <feDisplacementMap in="SourceGraphic" in2="n" scale="${edgeScale}" xChannelSelector="R" yChannelSelector="G" />
      </filter>
      <linearGradient id="st-foil-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
        <stop offset="42%" stop-color="#fff4b8" stop-opacity="0.95" />
        <stop offset="56%" stop-color="#ffffff" stop-opacity="0.9" />
        <stop offset="100%" stop-color="#f4b63f" stop-opacity="0" />
      </linearGradient>
    </defs>
    <g style="filter:drop-shadow(0px 4px 5px rgba(43,35,28,0.22));">
      ${base}
      ${spec.stitched ? stitch : ''}
      ${emblemMarkup}
      ${captionMarkup}
      ${foilMarkup}
    </g>
  </svg>`;
}

export function stickerToDataUri(spec: StickerSpec): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderStickerSvg(spec))}`;
}

export function buildPrintableStickerSheetHtml(specs: StickerSpec[], sheetTitle = 'Doodlewood Handmade Sticker Sheet'): string {
  const filledSpecs: StickerSpec[] = [];
  const source = specs.length > 0 ? specs : [DEFAULT_STICKER_SPEC];
  for (let i = 0; i < 12; i += 1) {
    filledSpecs.push(source[i % source.length]);
  }
  const cells = filledSpecs
    .map(
      (s, i) => `
      <div class="cell">
        <div class="svg-wrap">${renderStickerSvg(s)}</div>
        <div class="cell-label">${escapeXml(s.label || `Sticker ${i + 1}`)}</div>
      </div>`
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeXml(sheetTitle)}</title>
  <style>
    @page { margin: 14mm; }
    body {
      font-family: Georgia, serif;
      background: #fffaf0;
      color: #2b2a33;
      margin: 0;
      padding: 20px;
    }
    .sheet {
      max-width: 780px;
      margin: 0 auto;
      border: 2px solid #2b2a33;
      border-radius: 14px;
      padding: 20px;
      background: #ffffff;
    }
    header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 2px dashed #c8b89f;
      padding-bottom: 10px;
      margin-bottom: 18px;
    }
    h1 { margin: 0; font-size: 22px; }
    .hint { font-size: 13px; color: #5d5560; font-family: system-ui, sans-serif; }
    .grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
    }
    .cell {
      border: 1.5px dashed #b9aa94;
      border-radius: 12px;
      padding: 10px;
      text-align: center;
      background: #fffdf7;
    }
    .svg-wrap svg {
      width: 150px;
      height: 150px;
      display: block;
      margin: 0 auto;
    }
    .cell-label {
      margin-top: 6px;
      font-family: system-ui, sans-serif;
      font-size: 11px;
      font-weight: 700;
      color: #5d5560;
    }
  </style>
</head>
<body>
  <div class="sheet">
    <header>
      <h1>${escapeXml(sheetTitle)}</h1>
      <div class="hint">Print on sticker paper or cardstock, then cut along the dashed frames.</div>
    </header>
    <div class="grid">
      ${cells}
    </div>
  </div>
</body>
</html>`;
}
