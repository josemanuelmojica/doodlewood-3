import type { Creation, DioramaProp, DioramaSceneData, StageActor } from '../types';
import {
  DIORAMA_SKIES,
  dioramaPropToDataUri,
  renderTerrainLayerSvg,
} from './dioramaEngine';

export interface SupportedVideoFormat {
  mimeType: string;
  extension: 'mp4' | 'webm';
  label: string;
}

export function pickSupportedVideoMime(): SupportedVideoFormat | null {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') {
    return null;
  }
  const candidates: SupportedVideoFormat[] = [
    { mimeType: 'video/mp4;codecs=h264,aac', extension: 'mp4', label: 'MP4 Video (.mp4)' },
    { mimeType: 'video/mp4', extension: 'mp4', label: 'MP4 Video (.mp4)' },
    { mimeType: 'video/webm;codecs=vp9,opus', extension: 'webm', label: 'WebM Movie (.webm)' },
    { mimeType: 'video/webm;codecs=vp8,opus', extension: 'webm', label: 'WebM Movie (.webm)' },
    { mimeType: 'video/webm', extension: 'webm', label: 'WebM Movie (.webm)' },
  ];

  for (const cand of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(cand.mimeType)) {
        return cand;
      }
    } catch {
      // ignore unsupported mime check
    }
  }
  return { mimeType: '', extension: 'webm', label: 'WebM Movie (.webm)' };
}

const imageCache = new Map<string, HTMLImageElement>();
const propUriCache = new Map<string, string>();

function getCachedImage(src: string): HTMLImageElement | null {
  if (!src) return null;
  const existing = imageCache.get(src);
  if (existing) {
    return existing.complete && existing.naturalWidth > 0 ? existing : null;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = src;
  imageCache.set(src, img);
  return null;
}

export function getPropVisualUri(prop: DioramaProp): string {
  if (prop.customImageUrl) return prop.customImageUrl;
  const key = [
    prop.kind,
    prop.color,
    prop.accentColor,
    prop.material,
    prop.fuzzLevel,
    prop.tornEdge ? 1 : 0,
    prop.creased ? 1 : 0,
    prop.snipped ? 1 : 0,
    prop.glue,
    prop.glowing ? 1 : 0,
    prop.stuckCrumbs,
  ].join('|');
  const cached = propUriCache.get(key);
  if (cached) return cached;
  const uri = dioramaPropToDataUri(prop);
  if (propUriCache.size > 120) propUriCache.clear();
  propUriCache.set(key, uri);
  return uri;
}

const SKY_FALLBACK_COLORS: Record<string, [string, string]> = {
  paper_morning: ['#b9ddf5', '#fef3d2'],
  paper_sunset: ['#f29963', '#ffe5a3'],
  paper_twilight: ['#2c274c', '#6e4e78'],
  paper_mint: ['#bce5d8', '#f5f2dc'],
  photo_night: ['#1f2544', '#404878'],
  photo_lantern: ['#3b2a47', '#b66b43'],
  photo_sunset: ['#e58254', '#f8d79b'],
  photo_ocean: ['#3b92ba', '#b7e6f5'],
  photo_meadow: ['#86c5e5', '#d9f0c7'],
  photo_treehouse: ['#8ec499', '#f2e0b6'],
  photo_alpine: ['#7cb2d9', '#f6e8cb'],
};

function drawCutPaperWeather(
  ctx: CanvasRenderingContext2D,
  diorama: DioramaSceneData,
  wavePhase: number,
  W: number,
  H: number
): void {
  const weather = diorama.weather;
  if (!weather || weather === 'clear') return;

  const t = wavePhase;
  const breezeDrift = (diorama.breeze / 100) * 90;

  ctx.save();
  for (let idx = 0; idx < 18; idx += 1) {
    const seedX = (idx * 109 + 31) % 740;
    const seedY = (idx * 67 + 19) % 410;
    const speed = 18 + (idx % 5) * 9;

    if (weather === 'snowflakes') {
      const y = (seedY + t * speed * 1.4) % H;
      const x = (seedX + Math.sin(t * 1.3 + idx) * 18 + t * breezeDrift * 0.45 + W) % W;
      const r = 4 + (idx % 3) * 1.6;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(((t * 24 + idx * 35) * Math.PI) / 180);
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.92)';
      ctx.lineWidth = 1.9;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(0, r);
      ctx.moveTo(-r, 0);
      ctx.lineTo(r, 0);
      ctx.moveTo(-r * 0.7, -r * 0.7);
      ctx.lineTo(r * 0.7, r * 0.7);
      ctx.moveTo(-r * 0.7, r * 0.7);
      ctx.lineTo(r * 0.7, -r * 0.7);
      ctx.stroke();
      ctx.restore();
    } else if (weather === 'raindrops') {
      const y = (seedY + t * speed * 4.2) % H;
      const slant = 6 + (diorama.breeze / 100) * 14;
      const x = (seedX + t * slant * 2.2) % W;
      ctx.strokeStyle = idx % 2 === 0 ? 'rgba(126, 196, 242, 0.85)' : 'rgba(216, 241, 255, 0.85)';
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + slant * 0.25, y + 7, x + slant * 0.5, y + 14);
      ctx.stroke();
    } else if (weather === 'autumn_leaves') {
      const y = (seedY + t * speed * 1.55) % H;
      const x = (seedX + Math.sin(t * 1.6 + idx * 0.9) * 26 + t * breezeDrift * 0.6 + W) % W;
      const rot = (Math.sin(t * 2 + idx) * 40 + idx * 28) * (Math.PI / 180);
      const leafColors = ['#e2574c', '#f07c38', '#f4b63f', '#b8422b'];
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = leafColors[idx % leafColors.length];
      ctx.strokeStyle = '#2b2a33';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-7, 0);
      ctx.quadraticCurveTo(0, -6, 8, 0);
      ctx.quadraticCurveTo(0, 6, -7, 0);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      // fireflies
      const x = (seedX + Math.sin(t * 0.9 + idx * 1.1) * 28 + W) % W;
      const y = (seedY + Math.cos(t * 1.1 + idx * 0.7) * 22 + H) % H;
      const pulse = 0.45 + 0.5 * Math.abs(Math.sin(t * 2.1 + idx));
      ctx.fillStyle = `rgba(255, 225, 125, ${(pulse * 0.34).toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, 8.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 247, 204, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawSpeechBubble(ctx: CanvasRenderingContext2D, x: number, y: number, text: string): void {
  const clean = text.trim().slice(0, 48);
  if (!clean) return;
  ctx.save();
  ctx.font = 'bold 13px sans-serif';
  const textW = ctx.measureText(clean).width;
  const padX = 12;
  const boxW = Math.min(220, Math.max(64, textW + padX * 2));
  const boxH = 30;
  const bx = Math.max(24, Math.min(736 - boxW, x - boxW / 2));
  const by = Math.max(18, y - 82);

  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#2b2a33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(bx, by, boxW, boxH, 10);
  ctx.fill();
  ctx.stroke();

  // Pointer tail
  ctx.beginPath();
  ctx.moveTo(x - 6, by + boxH - 1);
  ctx.lineTo(x, by + boxH + 8);
  ctx.lineTo(x + 6, by + boxH - 1);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#2b2a33';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(clean, bx + boxW / 2, by + boxH / 2 + 0.5, boxW - 14);
  ctx.restore();
}

/**
 * Composites a complete Story Stage frame (backlit shadowbox sky, terrain planes,
 * pinholes, twisted yarn hanger strings, customized felt/sticker props, cut-paper
 * puppet cast, speech bubbles, and live cut-paper weather) onto a 760x430 Canvas 2D surface.
 */
export function renderStoryStageFrameToCanvas(
  ctx: CanvasRenderingContext2D,
  diorama: DioramaSceneData,
  actors: StageActor[],
  creations: Creation[],
  wavePhase: number,
  showTitle: string
): void {
  const W = 760;
  const H = 430;
  ctx.clearRect(0, 0, W, H);

  // 1. Sky background
  const skySpec = DIORAMA_SKIES.find(s => s.id === diorama.skyId);
  const [topCol, botCol] = SKY_FALLBACK_COLORS[diorama.skyId] ?? ['#9ecae8', '#f9eed4'];
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, topCol);
  grad.addColorStop(1, botCol);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  if (skySpec?.kind === 'photo' && skySpec.imageUrl) {
    const bgImg = getCachedImage(skySpec.imageUrl);
    if (bgImg) {
      ctx.drawImage(bgImg, 0, 0, W, H);
    }
  }

  // 2. Warm shadowbox backlight glow
  if (diorama.backlightGlow > 0) {
    const glow = ctx.createRadialGradient(W * 0.5, H * 0.35, 20, W * 0.5, H * 0.4, W * 0.55);
    const alpha = Math.min(0.45, (diorama.backlightGlow / 100) * 0.38);
    glow.addColorStop(0, `rgba(255, 236, 178, ${alpha})`);
    glow.addColorStop(1, 'rgba(255, 236, 178, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);
  }

  // 3. Backlit pinholes
  for (const hole of diorama.pinholes) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(hole.x, hole.y, hole.r + 3, 0, Math.PI * 2);
    ctx.fillStyle = hole.warm ? 'rgba(255, 234, 150, 0.38)' : 'rgba(220, 240, 255, 0.38)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(hole.x, hole.y, hole.r, 0, Math.PI * 2);
    ctx.fillStyle = '#fffdf2';
    ctx.fill();
    ctx.restore();
  }

  // 3b. Twisted yarn hanger strings for hanging props
  ctx.save();
  for (const prop of diorama.props) {
    if (prop.glue !== 'yarn_hanger') continue;
    const ax = prop.anchorX ?? prop.x;
    ctx.strokeStyle = '#d95348';
    ctx.lineWidth = 2.6;
    ctx.setLineDash([6, 3]);
    ctx.beginPath();
    ctx.moveTo(ax, 0);
    ctx.lineTo(prop.x, prop.y - 24);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#f4b63f';
    ctx.strokeStyle = '#5b3b1e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(ax, 6, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // 4. Layered terrain planes (far -> mid -> front) with exact customized props
  const planes: Array<'far' | 'mid' | 'front'> = ['far', 'mid', 'front'];
  for (const plane of planes) {
    const layers = diorama.layers.filter(l => l.plane === plane);
    for (const layer of layers) {
      const svg = renderTerrainLayerSvg(layer, 0);
      const uri = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
      const layerImg = getCachedImage(uri);
      const yPx = (layer.yOffset / 100) * H;
      const hPx = (layer.heightPct / 100) * H;
      const isWater = layer.kind === 'water_river' || layer.kind === 'ocean_waves';
      const dx = isWater ? Math.sin(wavePhase * 1.4) * 7 : 0;
      if (layerImg) {
        ctx.drawImage(layerImg, dx - 10, yPx, W + 20, hPx);
      } else {
        ctx.fillStyle = layer.color;
        ctx.fillRect(0, yPx + 14, W, hPx);
      }
    }

    const props = diorama.props.filter(p => p.plane === plane);
    for (const prop of props) {
      const uri = getPropVisualUri(prop);
      const pImg = getCachedImage(uri);
      const sz = 82 * prop.scale;
      ctx.save();
      ctx.translate(prop.x, prop.y);
      ctx.rotate((prop.rotation * Math.PI) / 180);
      ctx.scale(prop.flip ? -1 : 1, 1);
      ctx.shadowColor = 'rgba(24, 14, 6, 0.4)';
      ctx.shadowOffsetX = prop.glue === 'foam_spacer' ? 6 : 2;
      ctx.shadowOffsetY = prop.glue === 'foam_spacer' ? 9 : 4;
      ctx.shadowBlur = prop.glue === 'foam_spacer' ? 5 : 2;
      if (pImg) {
        ctx.drawImage(pImg, -sz / 2, -sz / 2, sz, sz);
      } else {
        ctx.fillStyle = prop.color;
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 5. Cut-paper puppet cast & speech bubbles
  for (const actor of actors) {
    const cr = creations.find(c => c.id === actor.creationId);
    if (!cr) continue;
    const img = getCachedImage(cr.cutout_url);
    const sz = 116 * actor.scale;
    ctx.save();
    ctx.translate(actor.x, actor.y);
    ctx.scale(actor.flip ? -1 : 1, 1);
    ctx.shadowColor = 'rgba(43, 42, 51, 0.38)';
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 5;
    ctx.shadowBlur = 4;
    if (img) {
      ctx.drawImage(img, -sz / 2, -sz / 2, sz, sz);
    }
    ctx.restore();

    if (actor.speech) {
      drawSpeechBubble(ctx, actor.x, actor.y, actor.speech);
    }
  }

  // 5b. Live Cut-Paper Weather Overlay
  drawCutPaperWeather(ctx, diorama, wavePhase, W, H);

  // 6. Subtle cardboard theatre curtain frame & title tag
  ctx.fillStyle = '#c83f35';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(54, H * 0.46, 0, H);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(W, 0);
  ctx.quadraticCurveTo(W - 54, H * 0.46, W, H);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = 'rgba(43, 42, 51, 0.72)';
  ctx.fillRect(14, H - 30, Math.min(280, showTitle.length * 8.5 + 24), 22);
  ctx.fillStyle = '#fffaf0';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText(showTitle.slice(0, 32), 24, H - 15);
}
