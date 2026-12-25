/**
 * 100% Offline Pure-TypeScript QR Code Encoder (ISO/IEC 18004, Byte Mode, ECC Level L, Versions 1–6).
 * Generates genuine, camera-scannable SVG QR codes for Tailscale HTTPS and private cloud URLs
 * without sending private hostnames to any external web service.
 */

export interface QrMatrix {
  version: number;
  size: number;
  modules: boolean[][];
}

// Capacity & Reed-Solomon parameters for ECC Level L, Versions 1..6 (single block for v1..5, 2 blocks for v6)
interface QrVersionSpec {
  version: number;
  size: number;
  totalDataCodewords: number;
  ecCodewordsPerBlock: number;
  numBlocks: number;
  alignmentCenters: number[];
}

const VERSION_SPECS: QrVersionSpec[] = [
  { version: 1, size: 21, totalDataCodewords: 19, ecCodewordsPerBlock: 7, numBlocks: 1, alignmentCenters: [] },
  { version: 2, size: 25, totalDataCodewords: 34, ecCodewordsPerBlock: 10, numBlocks: 1, alignmentCenters: [6, 18] },
  { version: 3, size: 29, totalDataCodewords: 55, ecCodewordsPerBlock: 15, numBlocks: 1, alignmentCenters: [6, 22] },
  { version: 4, size: 33, totalDataCodewords: 80, ecCodewordsPerBlock: 20, numBlocks: 1, alignmentCenters: [6, 26] },
  { version: 5, size: 37, totalDataCodewords: 108, ecCodewordsPerBlock: 26, numBlocks: 1, alignmentCenters: [6, 30] },
  { version: 6, size: 41, totalDataCodewords: 136, ecCodewordsPerBlock: 18, numBlocks: 2, alignmentCenters: [6, 34] },
];

// GF(256) with primitive polynomial 0x11D (x^8 + x^4 + x^3 + x^2 + 1)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) {
    GF_EXP[i] = GF_EXP[i - 255];
  }
})();

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree: number): Uint8Array {
  let poly: Uint8Array = new Uint8Array([1]);
  for (let i = 0; i < degree; i += 1) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: Uint8Array, ecLen: number): Uint8Array {
  const gen = rsGeneratorPoly(ecLen);
  const res = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i += 1) {
    const factor = data[i] ^ res[0];
    res.copyWithin(0, 1);
    res[ecLen - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecLen; j += 1) {
        res[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return res;
}

// Precomputed 15-bit format strings for ECC Level L (bits 01) and masks 0..7 (already XORed with 0x5412)
const FORMAT_BITS_L = [
  0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976,
];

function selectVersion(byteLen: number): QrVersionSpec {
  // Byte mode overhead: 4-bit mode + 8-bit length + 4-bit terminator -> 2 bytes minimum overhead
  const needed = byteLen + 2;
  for (const spec of VERSION_SPECS) {
    if (needed <= spec.totalDataCodewords) return spec;
  }
  return VERSION_SPECS[VERSION_SPECS.length - 1];
}

function buildCodewords(bytes: Uint8Array, spec: QrVersionSpec): Uint8Array {
  const maxPayload = spec.totalDataCodewords - 2;
  const payload = bytes.length > maxPayload ? bytes.subarray(0, maxPayload) : bytes;

  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i -= 1) {
      bits.push((val >>> i) & 1);
    }
  };

  // Mode indicator 0100 (Byte mode) + 8-bit character count (valid for versions 1..9)
  pushBits(0b0100, 4);
  pushBits(payload.length, 8);
  for (let i = 0; i < payload.length; i += 1) {
    pushBits(payload[i], 8);
  }

  const maxBits = spec.totalDataCodewords * 8;
  const terminator = Math.min(4, maxBits - bits.length);
  pushBits(0, terminator);
  while (bits.length % 8 !== 0) bits.push(0);

  const data = new Uint8Array(spec.totalDataCodewords);
  for (let i = 0; i < bits.length / 8; i += 1) {
    let b = 0;
    for (let k = 0; k < 8; k += 1) {
      b = (b << 1) | bits[i * 8 + k];
    }
    data[i] = b;
  }

  let padToggle = 0;
  for (let i = bits.length / 8; i < spec.totalDataCodewords; i += 1) {
    data[i] = padToggle === 0 ? 0xec : 0x11;
    padToggle ^= 1;
  }

  // Split into RS blocks & interleave
  const blockDataLen = Math.floor(spec.totalDataCodewords / spec.numBlocks);
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  for (let b = 0; b < spec.numBlocks; b += 1) {
    const slice = data.subarray(b * blockDataLen, (b + 1) * blockDataLen);
    dataBlocks.push(slice);
    ecBlocks.push(rsRemainder(slice, spec.ecCodewordsPerBlock));
  }

  const out = new Uint8Array(spec.totalDataCodewords + spec.numBlocks * spec.ecCodewordsPerBlock);
  let pos = 0;
  for (let i = 0; i < blockDataLen; i += 1) {
    for (let b = 0; b < spec.numBlocks; b += 1) {
      out[pos++] = dataBlocks[b][i];
    }
  }
  for (let i = 0; i < spec.ecCodewordsPerBlock; i += 1) {
    for (let b = 0; b < spec.numBlocks; b += 1) {
      out[pos++] = ecBlocks[b][i];
    }
  }
  return out;
}

function drawFunctionPatterns(spec: QrVersionSpec): { modules: boolean[][]; isFunc: boolean[][] } {
  const n = spec.size;
  const modules: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  const isFunc: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));

  const setFunc = (r: number, c: number, dark: boolean) => {
    if (r < 0 || c < 0 || r >= n || c >= n) return;
    modules[r][c] = dark;
    isFunc[r][c] = true;
  };

  // Finder patterns + separators
  const drawFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr += 1) {
      for (let dc = -1; dc <= 7; dc += 1) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || c < 0 || r >= n || c >= n) continue;
        const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
        setFunc(r, c, dist !== 2 && dist !== 4);
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, n - 7);
  drawFinder(n - 7, 0);

  // Alignment patterns
  const centers = spec.alignmentCenters;
  for (let i = 0; i < centers.length; i += 1) {
    for (let j = 0; j < centers.length; j += 1) {
      const cr = centers[i];
      const cc = centers[j];
      const overlapsFinder =
        (i === 0 && j === 0) ||
        (i === 0 && j === centers.length - 1) ||
        (i === centers.length - 1 && j === 0);
      if (overlapsFinder) continue;
      for (let dr = -2; dr <= 2; dr += 1) {
        for (let dc = -2; dc <= 2; dc += 1) {
          setFunc(cr + dr, cc + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < n - 8; i += 1) {
    setFunc(6, i, i % 2 === 0);
    setFunc(i, 6, i % 2 === 0);
  }

  // Dark module & reserve format areas
  setFunc(n - 8, 8, true);
  for (let i = 0; i <= 8; i += 1) {
    if (!isFunc[8][i]) setFunc(8, i, false);
    if (!isFunc[i][8]) setFunc(i, 8, false);
  }
  for (let i = n - 8; i < n; i += 1) {
    if (!isFunc[8][i]) setFunc(8, i, false);
    if (!isFunc[i][8]) setFunc(i, 8, false);
  }

  return { modules, isFunc };
}

function drawFormatBits(modules: boolean[][], maskIdx: number): void {
  const n = modules.length;
  const bits = FORMAT_BITS_L[maskIdx];

  // Around top-left finder
  for (let i = 0; i <= 5; i += 1) modules[8][i] = ((bits >>> (14 - i)) & 1) === 1;
  modules[8][7] = ((bits >>> 8) & 1) === 1;
  modules[8][8] = ((bits >>> 7) & 1) === 1;
  modules[7][8] = ((bits >>> 6) & 1) === 1;
  for (let i = 9; i < 15; i += 1) modules[14 - i][8] = ((bits >>> (14 - i)) & 1) === 1;

  // Bottom-left and top-right split
  for (let i = 0; i < 8; i += 1) modules[8][n - 1 - i] = ((bits >>> i) & 1) === 1;
  for (let i = 8; i < 15; i += 1) modules[n - 15 + i][8] = ((bits >>> i) & 1) === 1;
  modules[n - 8][8] = true;
}

function placeDataBits(modules: boolean[][], isFunc: boolean[][], codewords: Uint8Array): void {
  const n = modules.length;
  let bitIdx = 0;
  const totalBits = codewords.length * 8;

  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    const upward = ((right + 1) & 2) === 0;
    for (let vert = 0; vert < n; vert += 1) {
      const r = upward ? n - 1 - vert : vert;
      for (let j = 0; j < 2; j += 1) {
        const c = right - j;
        if (isFunc[r][c]) continue;
        let dark = false;
        if (bitIdx < totalBits) {
          dark = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) === 1;
          bitIdx += 1;
        }
        modules[r][c] = dark;
      }
    }
  }
}

function applyMaskBit(mask: number, r: number, c: number): boolean {
  switch (mask) {
    case 0:
      return (r + c) % 2 === 0;
    case 1:
      return r % 2 === 0;
    case 2:
      return c % 3 === 0;
    case 3:
      return (r + c) % 3 === 0;
    case 4:
      return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5:
      return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6:
      return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default:
      return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function penaltyScore(modules: boolean[][]): number {
  const n = modules.length;
  let penalty = 0;

  // Adjacent same-color modules in rows & columns
  for (let r = 0; r < n; r += 1) {
    let runColor = modules[r][0];
    let runLen = 1;
    for (let c = 1; c < n; c += 1) {
      if (modules[r][c] === runColor) {
        runLen += 1;
        if (runLen === 5) penalty += 3;
        else if (runLen > 5) penalty += 1;
      } else {
        runColor = modules[r][c];
        runLen = 1;
      }
    }
  }
  for (let c = 0; c < n; c += 1) {
    let runColor = modules[0][c];
    let runLen = 1;
    for (let r = 1; r < n; r += 1) {
      if (modules[r][c] === runColor) {
        runLen += 1;
        if (runLen === 5) penalty += 3;
        else if (runLen > 5) penalty += 1;
      } else {
        runColor = modules[r][c];
        runLen = 1;
      }
    }
  }

  // 2x2 same-color blocks
  for (let r = 0; r < n - 1; r += 1) {
    for (let c = 0; c < n - 1; c += 1) {
      const col = modules[r][c];
      if (col === modules[r][c + 1] && col === modules[r + 1][c] && col === modules[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }

  // Dark ratio balance
  let darkCount = 0;
  for (let r = 0; r < n; r += 1) {
    for (let c = 0; c < n; c += 1) {
      if (modules[r][c]) darkCount += 1;
    }
  }
  const ratioDiff = Math.abs((darkCount * 100) / (n * n) - 50);
  penalty += Math.floor(ratioDiff / 5) * 10;

  return penalty;
}

export function generateQrMatrix(text: string): QrMatrix {
  const input = text.trim() || 'https://doodlewood.ts.net';
  const bytes = new TextEncoder().encode(input);
  const spec = selectVersion(bytes.length);
  const codewords = buildCodewords(bytes, spec);
  const { modules: base, isFunc } = drawFunctionPatterns(spec);
  placeDataBits(base, isFunc, codewords);

  let bestMask = 0;
  let bestPenalty = Infinity;
  let bestModules = base;

  for (let mask = 0; mask < 8; mask += 1) {
    const candidate = base.map((row, r) =>
      row.map((val, c) => (isFunc[r][c] ? val : applyMaskBit(mask, r, c) ? !val : val))
    );
    drawFormatBits(candidate, mask);
    const score = penaltyScore(candidate);
    if (score < bestPenalty) {
      bestPenalty = score;
      bestMask = mask;
      bestModules = candidate;
    }
  }

  void bestMask;
  return {
    version: spec.version,
    size: spec.size,
    modules: bestModules,
  };
}

export function renderQrSvg(
  text: string,
  options?: { fg?: string; bg?: string; quietZone?: number }
): string {
  const fg = options?.fg ?? '#2b2a33';
  const bg = options?.bg ?? '#fffaf0';
  const quiet = options?.quietZone ?? 4;
  const { size, modules } = generateQrMatrix(text);
  const full = size + quiet * 2;

  const rects: string[] = [];
  for (let r = 0; r < size; r += 1) {
    let runStart = -1;
    for (let c = 0; c <= size; c += 1) {
      const dark = c < size ? modules[r][c] : false;
      if (dark && runStart === -1) {
        runStart = c;
      } else if (!dark && runStart !== -1) {
        rects.push(`M${runStart + quiet},${r + quiet}h${c - runStart}v1h-${c - runStart}z`);
        runStart = -1;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full}" shape-rendering="crispEdges" role="img" aria-label="QR code for ${text.replace(/"/g, '&quot;')}"><rect width="${full}" height="${full}" fill="${bg}"/><path d="${rects.join('')}" fill="${fg}"/></svg>`;
}

export function qrCodeDataUri(
  text: string,
  options?: { fg?: string; bg?: string; quietZone?: number }
): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderQrSvg(text, options))}`;
}
