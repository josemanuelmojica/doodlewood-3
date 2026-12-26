import type { AnimationPresetId, CraftRecipe, StationeryBookData } from '../types';
import { renderCraftSvg } from './craftEngine';
import { STATIONERY_TEMPLATES } from './textures';

export interface AnimationFrameTransform {
  tx: number;
  ty: number;
  rot: number;
  sx: number;
  sy: number;
}

export interface AnimationPresetSpec {
  id: AnimationPresetId;
  label: string;
  description: string;
  defaultFps: 3 | 8 | 12;
  frames: AnimationFrameTransform[];
}

export const ANIMATION_PRESETS: AnimationPresetSpec[] = [
  {
    id: 'hop',
    label: 'Woodland Hop',
    description: 'Bouncy stop-motion squash and stretch across the desk.',
    defaultFps: 8,
    frames: [
      { tx: 0, ty: 0, rot: 0, sx: 1, sy: 1 },
      { tx: 0, ty: 8, rot: -2, sx: 1.09, sy: 0.9 },
      { tx: 0, ty: -22, rot: -4, sx: 0.94, sy: 1.08 },
      { tx: 0, ty: -34, rot: 2, sx: 0.96, sy: 1.05 },
      { tx: 0, ty: -18, rot: 5, sx: 0.98, sy: 1.02 },
      { tx: 0, ty: 6, rot: 2, sx: 1.08, sy: 0.91 },
      { tx: 0, ty: 2, rot: 0, sx: 1.02, sy: 0.98 },
      { tx: 0, ty: 0, rot: 0, sx: 1, sy: 1 },
    ],
  },
  {
    id: 'boil',
    label: '3-fps Line Boil',
    description: 'Cozy hand-cut paper wiggle like classic stop-motion.',
    defaultFps: 3,
    frames: [
      { tx: 0, ty: 0, rot: -1.4, sx: 1, sy: 1 },
      { tx: 2, ty: -1.5, rot: 1.5, sx: 1.01, sy: 0.99 },
      { tx: -2, ty: 1.5, rot: -0.9, sx: 0.99, sy: 1.01 },
      { tx: 1, ty: -1, rot: 1.2, sx: 1.01, sy: 1 },
      { tx: -1.5, ty: 1, rot: -1.3, sx: 0.99, sy: 1.01 },
      { tx: 1.5, ty: -1.5, rot: 0.8, sx: 1, sy: 0.99 },
      { tx: -1, ty: 1.5, rot: -1.1, sx: 1.01, sy: 1 },
      { tx: 0, ty: 0, rot: 0.5, sx: 1, sy: 1 },
    ],
  },
  {
    id: 'flutter',
    label: 'Paper Flutter',
    description: 'Lightweight tissue-paper float swaying gently on a breeze.',
    defaultFps: 8,
    frames: [
      { tx: -10, ty: -6, rot: -6, sx: 1, sy: 1 },
      { tx: -4, ty: -14, rot: -3, sx: 1.02, sy: 0.98 },
      { tx: 4, ty: -18, rot: 3, sx: 1, sy: 1.02 },
      { tx: 12, ty: -10, rot: 7, sx: 0.98, sy: 1 },
      { tx: 8, ty: -2, rot: 4, sx: 1.02, sy: 0.98 },
      { tx: 0, ty: 4, rot: 0, sx: 1, sy: 1 },
      { tx: -8, ty: 0, rot: -4, sx: 0.99, sy: 1.01 },
      { tx: -10, ty: -4, rot: -6, sx: 1, sy: 1 },
    ],
  },
  {
    id: 'wave',
    label: 'Puppet Wave',
    description: 'Cheerful side-to-side paper puppet greeting.',
    defaultFps: 8,
    frames: [
      { tx: 0, ty: 0, rot: -9, sx: 1, sy: 1 },
      { tx: 2, ty: -4, rot: -4, sx: 1.02, sy: 1 },
      { tx: 4, ty: -6, rot: 5, sx: 1, sy: 1.02 },
      { tx: 6, ty: -3, rot: 10, sx: 1.02, sy: 0.99 },
      { tx: 4, ty: -5, rot: 5, sx: 1, sy: 1.01 },
      { tx: 0, ty: -2, rot: -3, sx: 1.01, sy: 1 },
      { tx: -4, ty: 0, rot: -10, sx: 1, sy: 1 },
      { tx: -2, ty: 0, rot: -6, sx: 1, sy: 1 },
    ],
  },
  {
    id: 'parade',
    label: 'Story Parade',
    description: 'Marching rock-and-bob steps across the craft table.',
    defaultFps: 8,
    frames: [
      { tx: -18, ty: 0, rot: -5, sx: 1, sy: 1 },
      { tx: -12, ty: -10, rot: 0, sx: 0.98, sy: 1.03 },
      { tx: -4, ty: 0, rot: 5, sx: 1.03, sy: 0.97 },
      { tx: 6, ty: -10, rot: 0, sx: 0.98, sy: 1.03 },
      { tx: 16, ty: 0, rot: -5, sx: 1.03, sy: 0.97 },
      { tx: 10, ty: -8, rot: 0, sx: 0.99, sy: 1.02 },
      { tx: 0, ty: 0, rot: 4, sx: 1.02, sy: 0.98 },
      { tx: -10, ty: -8, rot: -2, sx: 0.99, sy: 1.02 },
    ],
  },
  {
    id: 'popup',
    label: 'Pop-Up Fold',
    description: 'Cardboard pop-up book fold-out spring entrance.',
    defaultFps: 8,
    frames: [
      { tx: 0, ty: 44, rot: 0, sx: 0.96, sy: 0.28 },
      { tx: 0, ty: 24, rot: -2, sx: 0.98, sy: 0.62 },
      { tx: 0, ty: -6, rot: 2, sx: 1.06, sy: 1.1 },
      { tx: 0, ty: 2, rot: -1, sx: 1.02, sy: 0.96 },
      { tx: 0, ty: 0, rot: 0, sx: 1, sy: 1 },
      { tx: 0, ty: 0, rot: 1, sx: 1, sy: 1 },
      { tx: 0, ty: 0, rot: -1, sx: 1, sy: 1 },
      { tx: 0, ty: 18, rot: 0, sx: 0.98, sy: 0.72 },
    ],
  },
  {
    id: 'spin',
    label: 'Paper Twirl',
    description: 'Playful twirling cardstock spin on a brass brad pin.',
    defaultFps: 12,
    frames: [
      { tx: 0, ty: 0, rot: 0, sx: 1, sy: 1 },
      { tx: 0, ty: -6, rot: 45, sx: 0.96, sy: 1.04 },
      { tx: 0, ty: -10, rot: 90, sx: 0.95, sy: 1.04 },
      { tx: 0, ty: -12, rot: 135, sx: 0.96, sy: 1.04 },
      { tx: 0, ty: -10, rot: 180, sx: 1, sy: 1 },
      { tx: 0, ty: -8, rot: 225, sx: 0.96, sy: 1.04 },
      { tx: 0, ty: -4, rot: 270, sx: 0.96, sy: 1.04 },
      { tx: 0, ty: 0, rot: 315, sx: 1, sy: 1 },
    ],
  },
];

export function getPreset(id: AnimationPresetId): AnimationPresetSpec {
  return ANIMATION_PRESETS.find(p => p.id === id) ?? ANIMATION_PRESETS[0];
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * 1. Standalone Animated SVG export (CSS stop-motion keyframes embedded inside crisp textured SVG).
 */
export function buildAnimatedSvg(
  recipe: CraftRecipe,
  presetId: AnimationPresetId,
  fps: number
): string {
  const preset = getPreset(presetId);
  const innerSvg = renderCraftSvg(recipe)
    .replace(/^<svg[^>]*>/i, '')
    .replace(/<\/svg>$/i, '');
  const safeFps = Math.max(2, Math.min(24, fps || preset.defaultFps));
  const duration = Number((preset.frames.length / safeFps).toFixed(2));

  const keyframes = preset.frames
    .map((f, idx) => {
      const pct = Math.round((idx / preset.frames.length) * 100);
      return `${pct}% { transform: translate(${f.tx}px, ${f.ty}px) rotate(${f.rot}deg) scale(${f.sx}, ${f.sy}); }`;
    })
    .join('\n      ');

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" width="360" height="360">
  <title>${escapeXml(recipe.name)} - ${escapeXml(preset.label)}</title>
  <style>
    .dw-actor {
      transform-origin: 180px 240px;
      animation: dwStopMotion ${duration}s steps(1, end) infinite;
    }
    @keyframes dwStopMotion {
      ${keyframes}
      100% { transform: translate(${preset.frames[0].tx}px, ${preset.frames[0].ty}px) rotate(${preset.frames[0].rot}deg) scale(${preset.frames[0].sx}, ${preset.frames[0].sy}); }
    }
  </style>
  <rect width="360" height="360" rx="20" fill="#f7f1e1" stroke="#b9966b" stroke-width="6"/>
  <g class="dw-actor">
    <g transform="translate(30 22)">
      ${innerSvg}
    </g>
  </g>
</svg>`;
}

/**
 * 2. Standalone Playable Offline HTML Storybook / Puppet Show export.
 */
export function buildPlayableHtmlShow(
  title: string,
  recipe: CraftRecipe,
  presetId: AnimationPresetId,
  fps: number,
  book?: StationeryBookData | null
): string {
  const animatedSvg = buildAnimatedSvg(recipe, presetId, fps);
  const preset = getPreset(presetId);
  const tpl =
    STATIONERY_TEMPLATES.find(t => t.id === (book?.templateId ?? 'field_journal')) ??
    STATIONERY_TEMPLATES[0];

  const safeFps = Math.max(2, Math.min(24, Number(fps) || preset.defaultFps));

  const pagesHtml = book?.pages?.length
    ? book.pages
        .map(
          (pg, i) => `
      <article class="page">
        <div class="meta">Page ${i + 1} · ${escapeXml(tpl.title)}</div>
        <h2>${escapeXml(pg.heading)}</h2>
        <p>${escapeXml(pg.caption)}</p>
      </article>`
        )
        .join('')
    : `<article class="page">
        <div class="meta">${escapeXml(preset.label)} · ${safeFps} fps</div>
        <h2>${escapeXml(recipe.name)}</h2>
        <p>Hand-crafted in Doodlewood Craft Box Studio using ${escapeXml(recipe.material.replace('_', ' '))}.</p>
      </article>`;

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${escapeXml(title || recipe.name)} | Doodlewood Playable Show</title>
  <style>
    body { margin: 0; font-family: Georgia, serif; background: #c69d6d; color: #2b2a33; padding: 28px; }
    .card { max-width: 760px; margin: 0 auto; background: ${tpl.paperBg}; color: ${tpl.inkColor}; border: 4px solid ${tpl.borderColor}; border-radius: 18px; padding: 28px; box-shadow: 6px 10px 0 rgba(58,36,14,0.35); }
    .stage { display: flex; justify-content: center; margin: 18px 0; }
    .controls { display: flex; gap: 10px; justify-content: center; margin-bottom: 18px; }
    button { font-family: inherit; font-weight: bold; padding: 10px 18px; border-radius: 10px; border: 2px solid #2b2a33; background: #fffaf0; color: #2b2a33; cursor: pointer; }
    .paused svg .dw-actor { animation-play-state: paused !important; }
    .page { border-top: 2px dashed rgba(43,42,51,0.2); padding-top: 16px; margin-top: 16px; }
    .meta { font-size: 12px; opacity: 0.72; font-family: sans-serif; font-weight: bold; }
  </style>
</head>
<body>
  <main class="card" id="show">
    <h1 style="margin:0">${escapeXml(title || recipe.name)}</h1>
    <div class="stage">${animatedSvg}</div>
    <div class="controls">
      <button onclick="document.getElementById('show').classList.toggle('paused')">Play / Pause Animation</button>
      <button onclick="window.print()">Print Craft Keepsake</button>
    </div>
    ${pagesHtml}
  </main>
</body>
</html>`;
}

/**
 * 3. Printable Cut-Out Paper Doll & Folded Zine Sheet HTML export.
 */
export function buildPrintableCraftSheetHtml(
  title: string,
  recipe: CraftRecipe,
  book?: StationeryBookData | null
): string {
  const staticSvg = renderCraftSvg(recipe);
  const pagesList = book?.pages ?? [];
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Printable Craft Sheet - ${escapeXml(title || recipe.name)}</title>
  <style>
    body { font-family: Georgia, serif; margin: 24px; color: #2b2a33; background: #ffffff; }
    .sheet { max-width: 820px; margin: 0 auto; border: 2px dashed #5d5560; padding: 24px; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-top: 18px; }
    .cutbox { border: 2px dashed #2b2a33; border-radius: 14px; padding: 16px; text-align: center; }
    .cutbox svg { max-width: 240px; height: auto; }
    .note { font-family: sans-serif; font-size: 13px; color: #5d5560; }
    @media print { button { display: none; } }
  </style>
</head>
<body>
  <div class="sheet">
    <div style="display:flex;justify-content:space-between;align-items:center;">
      <div>
        <h1 style="margin:0">${escapeXml(title || recipe.name)}</h1>
        <p class="note" style="margin:4px 0 0">Cut along the dashed lines, poke brass brads at the golden dots, and fold tabs gently.</p>
      </div>
      <button onclick="window.print()" style="padding:10px 16px;font-weight:bold;">Print Sheet</button>
    </div>
    <div class="grid">
      <div class="cutbox">
        <div><strong>Main Paper Cutout</strong></div>
        ${staticSvg}
        <div class="note">Material guide: ${escapeXml(recipe.material.replace('_', ' '))}</div>
      </div>
      <div class="cutbox">
        <div><strong>Stand-Up Easel Tab &amp; Notes</strong></div>
        <div style="margin:28px auto;width:160px;height:90px;border:2px dashed #2b2a33;display:flex;align-items:center;justify-content:center;font-size:12px;">Fold &amp; Glue Tab</div>
        ${pagesList
          .map(
            (p, idx) =>
              `<p class="note" style="text-align:left"><strong>Page ${idx + 1}:</strong> ${escapeXml(p.heading)} - ${escapeXml(p.caption)}</p>`
          )
          .join('')}
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * 4. Horizontal Sprite Sheet SVG + JSON Keyframe Manifest for game engines & editors.
 */
export function buildSpriteSheetBundle(
  recipe: CraftRecipe,
  presetId: AnimationPresetId,
  fps: number
): { spriteSvg: string; manifest: Record<string, unknown> } {
  const preset = getPreset(presetId);
  const frameW = 300;
  const frameH = 320;
  const totalW = frameW * preset.frames.length;

  const framesMarkup = preset.frames
    .map((f, idx) => {
      const inner = renderCraftSvg({ ...recipe, seed: recipe.seed * 10 + idx })
        .replace(/^<svg[^>]*>/i, '')
        .replace(/<\/svg>$/i, '');
      const offsetX = idx * frameW;
      return `<g transform="translate(${offsetX} 0)">
        <g transform="translate(${150 + f.tx} ${220 + f.ty}) rotate(${f.rot}) scale(${f.sx} ${f.sy}) translate(-150 -220)">
          ${inner}
        </g>
      </g>`;
    })
    .join('\n');

  const spriteSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${frameH}" width="${totalW}" height="${frameH}">
  ${framesMarkup}
</svg>`;

  const manifest = {
    name: recipe.name,
    seed: recipe.seed,
    preset: preset.id,
    fps,
    frameWidth: frameW,
    frameHeight: frameH,
    frameCount: preset.frames.length,
    sheetWidth: totalW,
    sheetHeight: frameH,
    frames: preset.frames.map((f, idx) => ({
      index: idx,
      x: idx * frameW,
      y: 0,
      w: frameW,
      h: frameH,
      transform: f,
    })),
  };

  return { spriteSvg, manifest };
}

/**
 * 5. Pure-TypeScript Zero-Dependency Animated GIF89a Encoder!
 * Generates a real, playable looping binary .gif file on the server with zero ffmpeg or native binaries.
 */
function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map(c => c + c)
          .join('')
      : clean.padEnd(6, '0');
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function lzwEncode(indices: Uint8Array, minCodeSize: number): number[] {
  const clearCode = 1 << minCodeSize;
  const eoiCode = clearCode + 1;
  let codeSize = minCodeSize + 1;
  let nextCode = eoiCode + 1;
  const maxCode = 4096;

  let dict = new Map<string, number>();
  const resetDict = () => {
    dict = new Map<string, number>();
    for (let i = 0; i < clearCode; i++) {
      dict.set(String(i), i);
    }
    codeSize = minCodeSize + 1;
    nextCode = eoiCode + 1;
  };
  resetDict();

  const bytes: number[] = [];
  let bitBuffer = 0;
  let bitCount = 0;

  const emit = (code: number) => {
    bitBuffer |= code << bitCount;
    bitCount += codeSize;
    while (bitCount >= 8) {
      bytes.push(bitBuffer & 0xff);
      bitBuffer >>= 8;
      bitCount -= 8;
    }
  };

  emit(clearCode);
  let prefix = String(indices[0] ?? 0);
  for (let i = 1; i < indices.length; i++) {
    const k = String(indices[i]);
    const combined = `${prefix},${k}`;
    if (dict.has(combined)) {
      prefix = combined;
    } else {
      emit(dict.get(prefix) ?? 0);
      if (nextCode < maxCode) {
        dict.set(combined, nextCode++);
        if (nextCode > 1 << codeSize && codeSize < 12) {
          codeSize++;
        }
      } else {
        emit(clearCode);
        resetDict();
      }
      prefix = k;
    }
  }
  emit(dict.get(prefix) ?? 0);
  emit(eoiCode);
  if (bitCount > 0) {
    bytes.push(bitBuffer & 0xff);
  }
  return bytes;
}

export function encodeAnimatedGif(
  recipe: CraftRecipe,
  presetId: AnimationPresetId,
  fps: number
): Uint8Array {
  const width = 128;
  const height = 128;
  const preset = getPreset(presetId);
  const delayCs = Math.max(4, Math.round(100 / Math.max(2, Math.min(24, fps || preset.defaultFps))));

  // 8-color global palette (3-bit color table -> minCodeSize = 3)
  const paletteRgb: [number, number, number][] = [
    [247, 241, 225], // 0: warm cream paper
    [201, 162, 116], // 1: kraft frame / shadow
    hexToRgb(recipe.primaryColor), // 2: character primary paper
    hexToRgb(recipe.accentColor), // 3: character belly/accent
    [43, 42, 51], // 4: charcoal ink outline & pupils
    [255, 250, 240], // 5: googly eye white
    [244, 182, 63], // 6: gold crown / brass brad
    [226, 87, 76], // 7: berry cheeks / accent
  ];

  const out: number[] = [];
  const pushStr = (s: string) => {
    for (let i = 0; i < s.length; i++) out.push(s.charCodeAt(i));
  };
  const pushU16 = (v: number) => {
    out.push(v & 0xff, (v >> 8) & 0xff);
  };

  // Header + Logical Screen Descriptor
  pushStr('GIF89a');
  pushU16(width);
  pushU16(height);
  out.push(0x80 | 0x20 | 0x02); // Global color table flag, 3-bit color res, size=8 colors (2^(2+1))
  out.push(0); // bg color idx
  out.push(0); // pixel aspect

  // Global Color Table (8 x 3 bytes)
  for (const [r, g, b] of paletteRgb) {
    out.push(r, g, b);
  }

  // NETSCAPE2.0 Infinite Loop Application Extension
  out.push(0x21, 0xff, 0x0b);
  pushStr('NETSCAPE2.0');
  out.push(0x03, 0x01, 0x00, 0x00, 0x00);

  const drawEllipse = (
    buf: Uint8Array,
    cx: number,
    cy: number,
    rx: number,
    ry: number,
    colorIdx: number
  ) => {
    const minX = Math.max(0, Math.floor(cx - rx));
    const maxX = Math.min(width - 1, Math.ceil(cx + rx));
    const minY = Math.max(0, Math.floor(cy - ry));
    const maxY = Math.min(height - 1, Math.ceil(cy + ry));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = (x - cx) / rx;
        const dy = (y - cy) / ry;
        if (dx * dx + dy * dy <= 1) {
          buf[y * width + x] = colorIdx;
        }
      }
    }
  };

  for (const f of preset.frames) {
    const pixels = new Uint8Array(width * height);
    pixels.fill(0);

    // Paper border frame + subtle kraft grain dots
    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        if (x < 4 || x >= width - 4 || y < 4 || y >= height - 4) {
          pixels[y * width + x] = 1;
        } else if ((x * 7 + y * 13) % 41 === 0) {
          pixels[y * width + x] = 1;
        }
      }
    }

    const cx = 64 + f.tx * 0.42;
    const cy = 74 + f.ty * 0.42;
    const sx = f.sx;
    const sy = f.sy;

    // Ground cast shadow
    drawEllipse(pixels, cx, 108, 28 * sx, 6, 1);

    // Ears / silhouette variation
    if (recipe.body === 'bunny') {
      drawEllipse(pixels, cx - 12 * sx, cy - 34 * sy, 7 * sx, 16 * sy, 2);
      drawEllipse(pixels, cx + 12 * sx, cy - 34 * sy, 7 * sx, 16 * sy, 2);
    } else if (recipe.body === 'frog' || recipe.body === 'bear') {
      drawEllipse(pixels, cx - 18 * sx, cy - 22 * sy, 11 * sx, 11 * sy, 2);
      drawEllipse(pixels, cx + 18 * sx, cy - 22 * sy, 11 * sx, 11 * sy, 2);
    }

    // Cut-paper outline shadow + primary textured body + belly patch
    drawEllipse(pixels, cx + 2, cy + 3, 30 * sx, 28 * sy, 1);
    drawEllipse(pixels, cx, cy, 30 * sx, 28 * sy, 4);
    drawEllipse(pixels, cx, cy, 27 * sx, 25 * sy, 2);
    drawEllipse(pixels, cx, cy + 8 * sy, 17 * sx, 13 * sy, 3);

    // Googly eyes + cheeks + brass brads
    drawEllipse(pixels, cx - 11 * sx, cy - 10 * sy, 7, 7, 4);
    drawEllipse(pixels, cx - 11 * sx, cy - 10 * sy, 5.5, 5.5, 5);
    drawEllipse(pixels, cx - 10 * sx, cy - 9 * sy, 2.5, 2.5, 4);

    drawEllipse(pixels, cx + 11 * sx, cy - 10 * sy, 7, 7, 4);
    drawEllipse(pixels, cx + 11 * sx, cy - 10 * sy, 5.5, 5.5, 5);
    drawEllipse(pixels, cx + 12 * sx, cy - 9 * sy, 2.5, 2.5, 4);

    drawEllipse(pixels, cx - 18 * sx, cy - 1 * sy, 4, 3, 7);
    drawEllipse(pixels, cx + 18 * sx, cy - 1 * sy, 4, 3, 7);

    // Headgear crown/hat highlight
    if (recipe.headgear !== 'none') {
      drawEllipse(pixels, cx, cy - 28 * sy, 10 * sx, 6 * sy, 6);
    }
    if (recipe.brassBrads) {
      drawEllipse(pixels, cx - 22 * sx, cy + 4 * sy, 3, 3, 6);
      drawEllipse(pixels, cx + 22 * sx, cy + 4 * sy, 3, 3, 6);
    }

    // Graphic Control Extension
    out.push(0x21, 0xf9, 0x04, 0x04);
    pushU16(delayCs);
    out.push(0x00, 0x00);

    // Image Descriptor
    out.push(0x2c);
    pushU16(0);
    pushU16(0);
    pushU16(width);
    pushU16(height);
    out.push(0x00);

    // LZW Compressed Image Data
    const minCodeSize = 3;
    out.push(minCodeSize);
    const lzw = lzwEncode(pixels, minCodeSize);
    for (let offset = 0; offset < lzw.length; offset += 255) {
      const chunkLen = Math.min(255, lzw.length - offset);
      out.push(chunkLen);
      for (let j = 0; j < chunkLen; j++) {
        out.push(lzw[offset + j]);
      }
    }
    out.push(0x00); // block terminator
  }

  // GIF Trailer
  out.push(0x3b);
  return new Uint8Array(out);
}
