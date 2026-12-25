import type { CraftMaterialId } from '../types';

export type CutoutShapeMode =
  | 'soft_peel'
  | 'scissor_circle'
  | 'scissor_arch'
  | 'scissor_star'
  | 'torn_card';

export interface PhotoCutoutOptions {
  shapeMode: CutoutShapeMode;
  peelThreshold: number; // 15..95
  borderWidth: number; // 0..18
  tornEdge: boolean;
  paperGrain: CraftMaterialId;
}

export const DEFAULT_CUTOUT_OPTIONS: PhotoCutoutOptions = {
  shapeMode: 'scissor_circle',
  peelThreshold: 44,
  borderWidth: 10,
  tornEdge: true,
  paperGrain: 'mulberry',
};

function drawShapePath(
  ctx: CanvasRenderingContext2D,
  mode: CutoutShapeMode,
  size: number,
  pad: number,
  tornEdge: boolean
): void {
  const cx = size / 2;
  const cy = size / 2;
  const r = size / 2 - pad;

  ctx.beginPath();

  if (mode === 'scissor_circle') {
    const steps = tornEdge ? 44 : 64;
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const jitter = tornEdge ? ((Math.sin(i * 17.3) + Math.cos(i * 9.7)) * 2.2) : 0;
      const x = cx + Math.cos(a) * (r + jitter);
      const y = cy + Math.sin(a) * (r + jitter);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    return;
  }

  if (mode === 'scissor_arch') {
    const left = pad;
    const right = size - pad;
    const bottom = size - pad;
    const archCenterY = size * 0.44;
    const archR = (right - left) / 2;
    ctx.moveTo(left, bottom);
    ctx.lineTo(left, archCenterY);
    ctx.arc(cx, archCenterY, archR, Math.PI, 0, false);
    ctx.lineTo(right, bottom);
    if (tornEdge) {
      const teeth = 16;
      for (let i = teeth; i >= 0; i--) {
        const x = left + ((right - left) * i) / teeth;
        const y = bottom - (i % 2 === 0 ? 0 : 5);
        ctx.lineTo(x, y);
      }
    } else {
      ctx.lineTo(left, bottom);
    }
    ctx.closePath();
    return;
  }

  if (mode === 'scissor_star') {
    const spikes = 10;
    const outer = r;
    const inner = r * 0.72;
    for (let i = 0; i <= spikes * 2; i++) {
      const a = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
      const rad = i % 2 === 0 ? outer : inner;
      const x = cx + Math.cos(a) * rad;
      const y = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    return;
  }

  // torn_card or soft_peel fallback rounded frame
  const left = pad;
  const top = pad;
  const w = size - pad * 2;
  const h = size - pad * 2;
  if (tornEdge) {
    const segs = 18;
    ctx.moveTo(left, top);
    for (let i = 1; i <= segs; i++) {
      ctx.lineTo(left + (w * i) / segs, top + (i % 2 === 0 ? 0 : 3.2));
    }
    for (let i = 1; i <= segs; i++) {
      ctx.lineTo(left + w - (i % 2 === 0 ? 0 : 3.2), top + (h * i) / segs);
    }
    for (let i = 1; i <= segs; i++) {
      ctx.lineTo(left + w - (w * i) / segs, top + h - (i % 2 === 0 ? 0 : 3.2));
    }
    for (let i = 1; i <= segs; i++) {
      ctx.lineTo(left + (i % 2 === 0 ? 0 : 3.2), top + h - (h * i) / segs);
    }
    ctx.closePath();
  } else {
    ctx.roundRect(left, top, w, h, 22);
  }
}

function overlayPaperFiber(
  ctx: CanvasRenderingContext2D,
  size: number,
  grain: CraftMaterialId
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'source-atop';
  if (grain === 'kraft' || grain === 'corrugated') {
    ctx.fillStyle = 'rgba(176, 134, 86, 0.14)';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(104, 72, 38, 0.12)';
    ctx.lineWidth = 2;
    for (let x = 0; x < size; x += 12) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
  } else if (grain === 'felt') {
    ctx.fillStyle = 'rgba(255, 248, 232, 0.1)';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(43, 42, 51, 0.08)';
    for (let i = 0; i < 160; i++) {
      const x = (i * 47) % size;
      const y = (i * 83) % size;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + ((i % 5) - 2) * 3, y + 4);
      ctx.stroke();
    }
  } else {
    // Mulberry / linen / tissue subtle flecks
    ctx.fillStyle = 'rgba(255, 250, 240, 0.09)';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = 'rgba(110, 82, 52, 0.09)';
    for (let i = 0; i < 220; i++) {
      const x = (i * 59) % size;
      const y = (i * 97) % size;
      ctx.fillRect(x, y, 2, 1.5);
    }
  }
  ctx.restore();
}

/**
 * Generates a cheerful built-in paper craft studio photo so users can test Photo-to-Cutout immediately.
 */
export function createDemoStudioPhotoDataUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" width="360" height="360">
    <rect width="360" height="360" fill="#f7f1e1"/>
    <circle cx="180" cy="190" r="108" fill="#f07c38" stroke="#2b2a33" stroke-width="6"/>
    <polygon points="102,126 124,62 168,112" fill="#f07c38" stroke="#2b2a33" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="258,126 236,62 192,112" fill="#f07c38" stroke="#2b2a33" stroke-width="6" stroke-linejoin="round"/>
    <polygon points="116,118 128,82 154,110" fill="#ffe9c4"/>
    <polygon points="244,118 232,82 206,110" fill="#ffe9c4"/>
    <ellipse cx="180" cy="232" rx="70" ry="50" fill="#fffaf0"/>
    <circle cx="142" cy="176" r="16" fill="#fffaf0" stroke="#2b2a33" stroke-width="4"/>
    <circle cx="218" cy="176" r="16" fill="#fffaf0" stroke="#2b2a33" stroke-width="4"/>
    <circle cx="145" cy="176" r="7" fill="#2b2a33"/>
    <circle cx="221" cy="176" r="7" fill="#2b2a33"/>
    <polygon points="168,204 192,204 180,219" fill="#2b2a33"/>
    <path d="M162 228 Q180 244 198 228" fill="none" stroke="#2b2a33" stroke-width="5" stroke-linecap="round"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode photo for cutout.'));
    img.src = src;
  });
}

export async function processPhotoToCutout(
  imageDataUrl: string,
  options: PhotoCutoutOptions
): Promise<string> {
  const size = 340;
  const img = await loadImage(imageDataUrl);

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  const border = Math.max(0, Math.min(18, options.borderWidth));
  const outerPad = 14;
  const innerPad = outerPad + border;

  // Draw center-cropped photo onto temp canvas
  const temp = document.createElement('canvas');
  temp.width = size;
  temp.height = size;
  const tctx = temp.getContext('2d');
  if (!tctx) throw new Error('Temp canvas unavailable.');

  const minDim = Math.min(img.naturalWidth || size, img.naturalHeight || size);
  const sx = ((img.naturalWidth || size) - minDim) / 2;
  const sy = ((img.naturalHeight || size) - minDim) / 2;
  tctx.drawImage(img, sx, sy, minDim, minDim, innerPad, innerPad, size - innerPad * 2, size - innerPad * 2);

  if (options.shapeMode === 'soft_peel') {
    // Peel background pixels close to the 4 corner colors
    const imgData = tctx.getImageData(0, 0, size, size);
    const d = imgData.data;
    const sampleIdx = (x: number, y: number) => (y * size + x) * 4;
    const c1 = sampleIdx(innerPad + 2, innerPad + 2);
    const refR = d[c1];
    const refG = d[c1 + 1];
    const refB = d[c1 + 2];
    const thresh = options.peelThreshold * 2.4;

    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] === 0) continue;
      const dist = Math.hypot(d[i] - refR, d[i + 1] - refG, d[i + 2] - refB);
      if (dist < thresh) {
        d[i + 3] = 0;
      }
    }
    tctx.putImageData(imgData, 0, 0);

    // Draw crisp dilated white paper sticker border behind silhouette
    if (border > 0) {
      const silhouette = document.createElement('canvas');
      silhouette.width = size;
      silhouette.height = size;
      const sctx = silhouette.getContext('2d')!;
      sctx.drawImage(temp, 0, 0);
      sctx.globalCompositeOperation = 'source-in';
      sctx.fillStyle = '#fffaf0';
      sctx.fillRect(0, 0, size, size);

      ctx.save();
      ctx.shadowColor = 'rgba(43, 42, 51, 0.25)';
      ctx.shadowBlur = 6;
      ctx.shadowOffsetX = 3;
      ctx.shadowOffsetY = 5;
      const steps = 16;
      for (let i = 0; i < steps; i++) {
        const angle = (i / steps) * Math.PI * 2;
        ctx.drawImage(silhouette, Math.cos(angle) * border, Math.sin(angle) * border);
      }
      ctx.restore();
    }
    ctx.drawImage(temp, 0, 0);
    overlayPaperFiber(ctx, size, options.paperGrain);
    return canvas.toDataURL('image/png');
  }

  // Geometric / Torn Scissor Sticker Cutout
  if (border > 0) {
    ctx.save();
    ctx.shadowColor = 'rgba(43, 42, 51, 0.28)';
    ctx.shadowBlur = 5;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 5;
    drawShapePath(ctx, options.shapeMode, size, outerPad, options.tornEdge);
    ctx.fillStyle = '#fffaf0';
    ctx.fill();
    ctx.strokeStyle = 'rgba(43, 42, 51, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  drawShapePath(ctx, options.shapeMode, size, innerPad, options.tornEdge);
  ctx.clip();
  ctx.drawImage(temp, 0, 0);
  overlayPaperFiber(ctx, size, options.paperGrain);
  ctx.restore();

  return canvas.toDataURL('image/png');
}
