import type {
  CraftRecipe,
  MusicLesson,
  MusicLessonNote,
  PrintPaperSize,
  PrintStudioConfig,
  Score,
  StationeryBookData,
} from '../types';
import { renderCraftSvg, sanitizeHexColor } from './craftEngine';
import {
  getMusicLessonById,
  pitchToNoteMeta,
  renderSheetMusicSvg,
  scoreToLessonNotes,
} from './musicLessonsEngine';

export interface PaperSpec {
  id: PrintPaperSize;
  label: string;
  dimensionsLabel: string;
  cssPageSize: string;
  aspectPortrait: number; // width / height
}

export const PAPER_SPECS: Record<PrintPaperSize, PaperSpec> = {
  letter: {
    id: 'letter',
    label: 'US Letter',
    dimensionsLabel: '8.5 × 11 in',
    cssPageSize: 'letter',
    aspectPortrait: 8.5 / 11,
  },
  a4: {
    id: 'a4',
    label: 'A4',
    dimensionsLabel: '210 × 297 mm',
    cssPageSize: 'A4',
    aspectPortrait: 210 / 297,
  },
  card_5x7: {
    id: 'card_5x7',
    label: '5×7 Card',
    dimensionsLabel: '5 × 7 in',
    cssPageSize: '5in 7in',
    aspectPortrait: 5 / 7,
  },
};

export const DEFAULT_PRINT_STUDIO_CONFIG: PrintStudioConfig = {
  mode: 'sheet_music',
  paperSize: 'letter',
  orientation: 'portrait',
  inkMode: 'full_color',
  showNoteLetters: true,
  showSolfege: true,
  showRhythmSyllables: true,
  showFingerNumbers: true,
  showPianoGuide: true,
  showCutLines: true,
  showBradDots: true,
  includeWardrobeSet: true,
  copiesPerPage: 1,
  customHeaderTitle: '',
  studentName: '',
};

export interface PrintStudioPayload {
  lesson?: MusicLesson | null;
  customScore?: { title: string; score: Score } | null;
  recipe?: CraftRecipe | null;
  book?: { title: string; data: StationeryBookData } | null;
}

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildPianoKeyReferenceSvg(inkSaver: boolean): string {
  const whiteKeys = [
    { label: 'C', solfege: 'Do', semitone: 0 },
    { label: 'D', solfege: 'Re', semitone: 2 },
    { label: 'E', solfege: 'Mi', semitone: 4 },
    { label: 'F', solfege: 'Fa', semitone: 5 },
    { label: 'G', solfege: 'So', semitone: 7 },
    { label: 'A', solfege: 'La', semitone: 9 },
    { label: 'B', solfege: 'Ti', semitone: 11 },
    { label: 'C5', solfege: 'Do', semitone: 12 },
  ];
  const kw = 64;
  const totalW = whiteKeys.length * kw;
  const kh = 98;
  const blackAfter = [0, 1, 3, 4, 5];

  const whites = whiteKeys
    .map((k, idx) => {
      const meta = pitchToNoteMeta(k.semitone);
      const x = idx * kw;
      const dotFill = inkSaver ? '#ffffff' : meta.color;
      const dotText = inkSaver ? '#1e1d24' : '#ffffff';
      return `
        <g>
          <rect x="${x}" y="0" width="${kw}" height="${kh}" rx="4" fill="#ffffff" stroke="#1e1d24" stroke-width="1.8"/>
          <circle cx="${x + kw / 2}" cy="${kh - 30}" r="13" fill="${dotFill}" stroke="#1e1d24" stroke-width="1.4"/>
          <text x="${x + kw / 2}" y="${kh - 26}" text-anchor="middle" font-size="11" font-weight="800" font-family="system-ui, sans-serif" fill="${dotText}">${k.label}</text>
          <text x="${x + kw / 2}" y="${kh - 7}" text-anchor="middle" font-size="10" font-weight="700" font-family="system-ui, sans-serif" fill="#5d5560">${k.solfege}</text>
        </g>
      `;
    })
    .join('');

  const blacks = blackAfter
    .map(
      idx =>
        `<rect x="${(idx + 1) * kw - 15}" y="0" width="30" height="54" rx="4" fill="#2b2a33"/>`
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${totalW} ${kh}" width="${totalW}" height="${kh}" style="max-width:100%;height:auto;">${whites}${blacks}</svg>`;
}

function buildWardrobeCutoutsHtml(recipe: CraftRecipe, showCutLines: boolean, inkSaver: boolean): string {
  const border = showCutLines ? '2px dashed #2b2a33' : '1px solid #d5ccb8';
  const accent = inkSaver ? '#ffffff' : sanitizeHexColor(recipe.accentColor, '#d6f0c2');
  const primary = inkSaver ? '#ffffff' : sanitizeHexColor(recipe.primaryColor, '#469e62');
  const gold = inkSaver ? '#ffffff' : '#f4b63f';
  const berry = inkSaver ? '#ffffff' : '#e2574c';
  const sky = inkSaver ? '#ffffff' : '#3d8fd6';

  const items = [
    {
      label: 'Paper Crown',
      svg: `<svg viewBox="0 0 120 84" width="110" height="76">
        <rect x="44" y="64" width="32" height="14" rx="3" fill="#fffaf0" stroke="#2b2a33" stroke-dasharray="4 3" stroke-width="1.6"/>
        <path d="M 22 62 L 16 24 L 42 40 L 60 14 L 78 40 L 104 24 L 98 62 Z" fill="${gold}" stroke="#2b2a33" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="60" cy="46" r="5" fill="${berry}" stroke="#2b2a33" stroke-width="1.6"/>
      </svg>`,
    },
    {
      label: 'Fold-Tab Cape',
      svg: `<svg viewBox="0 0 120 84" width="110" height="76">
        <rect x="18" y="16" width="18" height="10" rx="2" fill="#fffaf0" stroke="#2b2a33" stroke-dasharray="4 3" stroke-width="1.5"/>
        <rect x="84" y="16" width="18" height="10" rx="2" fill="#fffaf0" stroke="#2b2a33" stroke-dasharray="4 3" stroke-width="1.5"/>
        <path d="M 36 18 L 84 18 L 100 76 Q 60 66 20 76 Z" fill="${berry}" stroke="#2b2a33" stroke-width="2.5" stroke-linejoin="round"/>
        <circle cx="60" cy="22" r="5" fill="${gold}" stroke="#2b2a33" stroke-width="1.6"/>
      </svg>`,
    },
    {
      label: 'Cozy Scarf',
      svg: `<svg viewBox="0 0 120 84" width="110" height="76">
        <rect x="20" y="20" width="80" height="22" rx="10" fill="${sky}" stroke="#2b2a33" stroke-width="2.5"/>
        <rect x="68" y="34" width="22" height="38" rx="6" fill="${sky}" stroke="#2b2a33" stroke-width="2.5"/>
        <line x1="36" y1="22" x2="36" y2="40" stroke="#2b2a33" stroke-width="2"/>
        <line x1="54" y1="22" x2="54" y2="40" stroke="#2b2a33" stroke-width="2"/>
      </svg>`,
    },
    {
      label: 'Story Satchel',
      svg: `<svg viewBox="0 0 120 84" width="110" height="76">
        <path d="M 36 30 Q 60 6 84 30" fill="none" stroke="#2b2a33" stroke-width="3"/>
        <rect x="28" y="30" width="64" height="44" rx="10" fill="${primary}" stroke="#2b2a33" stroke-width="2.5"/>
        <path d="M 28 42 Q 60 56 92 42" fill="${accent}" stroke="#2b2a33" stroke-width="2"/>
        <circle cx="60" cy="52" r="4" fill="${gold}" stroke="#2b2a33" stroke-width="1.6"/>
      </svg>`,
    },
  ];

  return `
    <div style="margin-top:16px;">
      <div style="font-size:12px;font-weight:700;margin-bottom:8px;color:#2b2a33;">Swappable Paper Wardrobe Cutouts (Fold dashed tabs over shoulders &amp; head)</div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
        ${items
          .map(
            item => `
          <div style="border:${border};border-radius:10px;padding:8px;text-align:center;background:#ffffff;">
            ${item.svg}
            <div style="font-size:10.5px;font-weight:700;color:#2b2a33;margin-top:4px;">${esc(item.label)}</div>
          </div>`
          )
          .join('')}
      </div>
    </div>
  `;
}

export function buildPrintStudioBodyHtml(
  config: PrintStudioConfig,
  payload: PrintStudioPayload
): { title: string; bodyHtml: string } {
  const inkSaver = config.inkMode === 'ink_saver_outline' || config.mode === 'coloring_page';
  const paper = PAPER_SPECS[config.paperSize];
  const studentLine = config.studentName.trim()
    ? `<span>Maker / Musician: <strong>${esc(config.studentName.trim())}</strong></span>`
    : '<span>Name: _______________________</span>';

  if (config.mode === 'sheet_music' || config.mode === 'music_worksheet') {
    const lesson = payload.lesson ?? getMusicLessonById();
    const useCustomScore = Boolean(payload.customScore && !payload.lesson);
    const notes: MusicLessonNote[] = useCustomScore
      ? scoreToLessonNotes(payload.customScore!.score)
      : lesson.notes;
    const baseTitle =
      config.customHeaderTitle.trim() ||
      (useCustomScore ? payload.customScore!.title : `${lesson.songTitle} — Lesson ${lesson.lessonNumber}`);
    const subtitle = useCustomScore
      ? 'Composed in Doodlewood Song Book'
      : `${lesson.stage} · ${lesson.keyLabel} · ${lesson.origin}`;
    const timeSig = useCustomScore ? '4/4' : lesson.timeSignature;
    const tempo = useCustomScore ? payload.customScore!.score.tempo : lesson.tempo;

    const svg = renderSheetMusicSvg(notes, {
      title: baseTitle,
      subtitle,
      timeSignature: timeSig,
      tempo,
      showNoteLetters: config.showNoteLetters,
      showSolfege: config.showSolfege,
      showRhythmSyllables: config.showRhythmSyllables,
      showFingerNumbers: config.showFingerNumbers,
      colorCodedNotes: !inkSaver,
      inkSaver,
      notesPerSystem: config.orientation === 'landscape' ? 10 : 8,
      includeBlankPracticeStaves: config.mode === 'music_worksheet' ? 2 : 0,
    });

    const pianoStrip = config.showPianoGuide
      ? `<div style="margin-top:14px;padding:10px 12px;border:1.5px solid #2b2a33;border-radius:10px;background:#ffffff;">
          <div style="font-size:11px;font-weight:700;margin-bottom:6px;color:#2b2a33;">Piano &amp; Xylophone Key Guide (Middle C to High C)</div>
          <div style="text-align:center;">${buildPianoKeyReferenceSvg(inkSaver)}</div>
        </div>`
      : '';

    const legend =
      config.mode === 'music_worksheet'
        ? `<div style="margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:10px;font-size:11px;color:#2b2a33;">
            <div style="border:1.5px solid #2b2a33;border-radius:10px;padding:10px;">
              <strong>Treble Staff Memory Trick</strong><br/>
              Lines (bottom to top): <strong>E · G · B · D · F</strong> (Every Good Boy Does Fine)<br/>
              Spaces (bottom to top): <strong>F · A · C · E</strong> (spells FACE)
            </div>
            <div style="border:1.5px solid #2b2a33;border-radius:10px;padding:10px;">
              <strong>Kodály Rhythm Guide</strong><br/>
              Quarter Note = <strong>Ta</strong> (1 beat) · Half Note = <strong>Ta-a</strong> (2 beats)<br/>
              Eighth Pair = <strong>Ti-ti</strong> · Quarter Rest = <strong>Sh</strong> (1 silent beat)
            </div>
          </div>`
        : !useCustomScore
        ? `<div style="margin-top:12px;border:1.5px solid #2b2a33;border-radius:10px;padding:10px 12px;font-size:11.5px;color:#2b2a33;background:${
            inkSaver ? '#ffffff' : '#fffaf0'
          };">
            <strong>Lesson Goal:</strong> ${esc(lesson.conceptSummary)}<br/>
            <span style="color:#5d5560;"><strong>Practice Tip:</strong> ${esc(lesson.practiceTip)}</span>
          </div>`
        : '';

    return {
      title: baseTitle,
      bodyHtml: `
        <div class="dw-print-meta">
          ${studentLine}
          <span>${esc(paper.label)} · ${esc(paper.dimensionsLabel)} · ${config.orientation}</span>
        </div>
        <div style="margin-top:10px;border:1.5px solid #2b2a33;border-radius:12px;overflow:hidden;background:#ffffff;">
          ${svg}
        </div>
        ${pianoStrip}
        ${legend}
      `,
    };
  }

  if (config.mode === 'storybook_sheet' && payload.book) {
    const title = config.customHeaderTitle.trim() || payload.book.title;
    const pages = payload.book.data.pages;
    return {
      title,
      bodyHtml: `
        <div class="dw-print-meta">
          ${studentLine}
          <span>Doodlewood Storybook Sheet · ${pages.length} pages · ${esc(paper.label)}</span>
        </div>
        <h1 style="margin:12px 0 4px;font-size:24px;font-family:Georgia,serif;">${esc(title)}</h1>
        <p style="margin:0 0 14px;font-size:12px;color:#5d5560;">${esc(payload.book.data.subtitle || 'Fold along dashed center lines to bind your pocket storybook.')}</p>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;">
          ${pages
            .map(
              (pg, idx) => `
            <article style="border:${config.showCutLines ? '2px dashed #2b2a33' : '1.5px solid #2b2a33'};border-radius:12px;padding:14px;background:#ffffff;min-height:170px;">
              <div style="font-size:10.5px;font-weight:700;color:#5d5560;">Page ${idx + 1}</div>
              <h2 style="margin:4px 0 8px;font-size:16px;font-family:Georgia,serif;">${esc(pg.heading)}</h2>
              <p style="margin:0;font-size:12.5px;line-height:1.55;">${esc(pg.caption)}</p>
              <div style="margin-top:16px;border-bottom:1px solid #d0c8b8;height:18px;"></div>
              <div style="border-bottom:1px solid #d0c8b8;height:20px;"></div>
            </article>`
            )
            .join('')}
        </div>
      `,
    };
  }

  // Paper Doll & Wardrobe OR Coloring-Book Ink-Saver Mode
  const recipe = payload.recipe!;
  const title = config.customHeaderTitle.trim() || recipe.name;
  const characterSvg = renderCraftSvg({
    ...recipe,
    brassBrads: config.showBradDots ? recipe.brassBrads : false,
  });
  const outlineFilterStyle = inkSaver
    ? 'filter: grayscale(100%) contrast(210%) brightness(128%);'
    : '';
  const borderStyle = config.showCutLines ? '2px dashed #2b2a33' : '1.5px solid #2b2a33';

  const charCard = `
    <div style="border:${borderStyle};border-radius:14px;padding:14px;text-align:center;background:#ffffff;">
      <div style="font-size:12px;font-weight:700;color:#2b2a33;margin-bottom:6px;">${
        config.mode === 'coloring_page' ? 'Color-Your-Own Character Sheet' : 'Main Paper Doll Cutout'
      }</div>
      <div style="display:flex;justify-content:center;${outlineFilterStyle}">
        ${characterSvg}
      </div>
      <div style="font-size:11px;color:#5d5560;margin-top:4px;">
        ${
          config.mode === 'coloring_page'
            ? 'Ink-Saver Outline Mode — Color with crayons, markers, or watercolor pencils.'
            : `Cut along dashed border · Paper stock: ${esc(recipe.material.replace('_', ' '))}`
        }
      </div>
    </div>
  `;

  const secondCol =
    config.copiesPerPage === 2
      ? charCard
      : `<div style="border:${borderStyle};border-radius:14px;padding:14px;background:#ffffff;display:flex;flex-direction:column;justify-content:space-between;">
          <div>
            <div style="font-size:12px;font-weight:700;color:#2b2a33;margin-bottom:6px;">Stand-Up Easel Base &amp; Maker Card</div>
            <p style="margin:0;font-size:11.5px;color:#5d5560;line-height:1.5;">
              Fold this sturdy cardboard triangle along the center line and glue it behind your character so they stand upright on your desk or diorama stage.
            </p>
            <div style="margin:18px auto;width:180px;height:96px;border:2px dashed #2b2a33;border-radius:8px;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#2b2a33;">
              Fold &amp; Glue Stand Tab
            </div>
          </div>
          <div style="border-top:1px dashed #2b2a33;padding-top:10px;font-size:11.5px;color:#2b2a33;">
            <div><strong>Character:</strong> ${esc(recipe.name)}</div>
            <div style="margin-top:6px;">Story Notes: ______________________________</div>
            <div style="margin-top:10px;">__________________________________________</div>
          </div>
        </div>`;

  const wardrobe =
    config.includeWardrobeSet && config.mode === 'paper_doll'
      ? buildWardrobeCutoutsHtml(recipe, config.showCutLines, inkSaver)
      : '';

  return {
    title,
    bodyHtml: `
      <div class="dw-print-meta">
        ${studentLine}
        <span>${esc(paper.label)} · ${esc(paper.dimensionsLabel)} · ${inkSaver ? 'Ink-Saver' : 'Full Color'}</span>
      </div>
      <h1 style="margin:10px 0 4px;font-size:22px;font-family:Georgia,serif;">${esc(title)}</h1>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:10px;">
        ${charCard}
        ${secondCol}
      </div>
      ${wardrobe}
    `,
  };
}

/**
 * Generates a complete standalone Print & Save-as-PDF HTML document with exact @page size rules.
 */
export function buildPrintStudioDocumentHtml(
  config: PrintStudioConfig,
  payload: PrintStudioPayload
): string {
  const paper = PAPER_SPECS[config.paperSize];
  const { title, bodyHtml } = buildPrintStudioBodyHtml(config, payload);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>${esc(title)} | Doodlewood Print Studio</title>
  <style>
    @page {
      size: ${paper.cssPageSize} ${config.orientation};
      margin: 0.45in;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 20px;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      color: #1e1d24;
      background: #ffffff;
    }
    .dw-print-sheet {
      max-width: ${config.orientation === 'landscape' ? '1040px' : '820px'};
      margin: 0 auto;
    }
    .dw-print-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 11.5px;
      color: #5d5560;
      border-bottom: 1.5px solid #2b2a33;
      padding-bottom: 6px;
    }
    svg { max-width: 100%; height: auto; }
    .no-print-bar {
      display: flex;
      justify-content: flex-end;
      gap: 8px;
      margin-bottom: 14px;
    }
    .no-print-bar button {
      padding: 8px 16px;
      border-radius: 10px;
      border: 2px solid #2b2a33;
      background: #3f9b5f;
      color: #ffffff;
      font-weight: 700;
      cursor: pointer;
    }
    @media print {
      body { padding: 0; }
      .no-print-bar { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="dw-print-sheet">
    <div class="no-print-bar">
      <button onclick="window.print()">Print / Save as PDF</button>
    </div>
    ${bodyHtml}
  </div>
</body>
</html>`;
}

/**
 * Triggers clean native browser printing (or Save as PDF on Mac/iOS/iPadOS) via an isolated hidden iframe
 * so popup blockers and iFrame previews never fail.
 */
export function printHtmlViaHiddenFrame(html: string): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      iframe.remove();
      return false;
    }
    doc.open();
    doc.write(html);
    doc.close();

    window.setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        // Fallback silently
      }
      window.setTimeout(() => iframe.remove(), 2500);
    }, 240);
    return true;
  } catch {
    return false;
  }
}

/**
 * Client-side High-Res PNG rasterizer (1x = 512px, 2x = 1024px, 4x = 2048px) with optional transparent
 * or warm craft paper backdrop. Runs 100% offline in the browser.
 */
export async function renderSvgToHighResPngBlob(
  svgMarkup: string,
  sizePx: 512 | 1024 | 2048,
  backgroundHex: string | null
): Promise<Blob> {
  const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(svgBlob);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not rasterize SVG to PNG.'));
      el.src = url;
    });

    const ratio = img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1;
    const width = ratio >= 1 ? sizePx : Math.round(sizePx * ratio);
    const height = ratio >= 1 ? Math.round(sizePx / ratio) : sizePx;

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context unavailable.');

    if (backgroundHex) {
      ctx.fillStyle = backgroundHex;
      ctx.fillRect(0, 0, width, height);
    }
    const pad = backgroundHex ? Math.round(Math.min(width, height) * 0.04) : 0;
    ctx.drawImage(img, pad, pad, width - pad * 2, height - pad * 2);

    const pngBlob = await new Promise<Blob | null>(resolve =>
      canvas.toBlob(b => resolve(b), 'image/png')
    );
    if (!pngBlob) throw new Error('PNG encoding failed.');
    return pngBlob;
  } finally {
    URL.revokeObjectURL(url);
  }
}
