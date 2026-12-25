/**
 * Pure TypeScript zero-dependency ZIP archive writer (STORE method with IEEE CRC-32).
 * Runs identically in browser clients and Node.js server endpoints.
 */

export interface ZipEntryInput {
  path: string;
  content: string | Uint8Array;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

export function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function encodeUtf8(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

function writeUint16LE(view: DataView, offset: number, val: number): void {
  view.setUint16(offset, val & 0xffff, true);
}

function writeUint32LE(view: DataView, offset: number, val: number): void {
  view.setUint32(offset, val >>> 0, true);
}

function sanitizeZipPath(rawPath: string): string {
  return rawPath
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/\.\.\//g, '')
    .trim();
}

export function createZipArchive(entries: ZipEntryInput[]): Uint8Array {
  const prepared = entries
    .map(entry => {
      const cleanPath = sanitizeZipPath(entry.path);
      const nameBytes = encodeUtf8(cleanPath);
      const dataBytes =
        typeof entry.content === 'string' ? encodeUtf8(entry.content) : entry.content;
      const checksum = crc32(dataBytes);
      return { cleanPath, nameBytes, dataBytes, checksum };
    })
    .filter(e => e.cleanPath.length > 0);

  let localSize = 0;
  let centralSize = 0;
  for (const item of prepared) {
    localSize += 30 + item.nameBytes.length + item.dataBytes.length;
    centralSize += 46 + item.nameBytes.length;
  }
  const endSize = 22;
  const totalSize = localSize + centralSize + endSize;

  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer);

  const offsets: number[] = [];
  let cursor = 0;

  // Fixed DOS timestamp (2026-01-01 12:00:00) for deterministic archives
  const dosTime = (12 << 11) | (0 << 5) | 0;
  const dosDate = ((2026 - 1980) << 9) | (1 << 5) | 1;

  // 1. Local file headers + file data
  for (const item of prepared) {
    offsets.push(cursor);
    writeUint32LE(view, cursor, 0x04034b50); // Local file header signature
    writeUint16LE(view, cursor + 4, 20); // Version needed to extract (2.0)
    writeUint16LE(view, cursor + 6, 0x0800); // General purpose flag: UTF-8 filenames
    writeUint16LE(view, cursor + 8, 0); // Compression method: 0 (STORE)
    writeUint16LE(view, cursor + 10, dosTime);
    writeUint16LE(view, cursor + 12, dosDate);
    writeUint32LE(view, cursor + 14, item.checksum);
    writeUint32LE(view, cursor + 18, item.dataBytes.length);
    writeUint32LE(view, cursor + 22, item.dataBytes.length);
    writeUint16LE(view, cursor + 26, item.nameBytes.length);
    writeUint16LE(view, cursor + 28, 0); // Extra field length
    cursor += 30;

    out.set(item.nameBytes, cursor);
    cursor += item.nameBytes.length;

    out.set(item.dataBytes, cursor);
    cursor += item.dataBytes.length;
  }

  const centralStart = cursor;

  // 2. Central directory file headers
  for (let i = 0; i < prepared.length; i++) {
    const item = prepared[i];
    writeUint32LE(view, cursor, 0x02014b50); // Central directory signature
    writeUint16LE(view, cursor + 4, 20); // Version made by
    writeUint16LE(view, cursor + 6, 20); // Version needed
    writeUint16LE(view, cursor + 8, 0x0800); // UTF-8
    writeUint16LE(view, cursor + 10, 0); // STORE
    writeUint16LE(view, cursor + 12, dosTime);
    writeUint16LE(view, cursor + 14, dosDate);
    writeUint32LE(view, cursor + 16, item.checksum);
    writeUint32LE(view, cursor + 20, item.dataBytes.length);
    writeUint32LE(view, cursor + 24, item.dataBytes.length);
    writeUint16LE(view, cursor + 28, item.nameBytes.length);
    writeUint16LE(view, cursor + 30, 0); // Extra len
    writeUint16LE(view, cursor + 32, 0); // Comment len
    writeUint16LE(view, cursor + 34, 0); // Disk number
    writeUint16LE(view, cursor + 36, 0); // Internal attrs
    writeUint32LE(view, cursor + 38, 0); // External attrs
    writeUint32LE(view, cursor + 42, offsets[i]);
    cursor += 46;

    out.set(item.nameBytes, cursor);
    cursor += item.nameBytes.length;
  }

  // 3. End of central directory record
  writeUint32LE(view, cursor, 0x06054b50);
  writeUint16LE(view, cursor + 4, 0);
  writeUint16LE(view, cursor + 6, 0);
  writeUint16LE(view, cursor + 8, prepared.length);
  writeUint16LE(view, cursor + 10, prepared.length);
  writeUint32LE(view, cursor + 12, centralSize);
  writeUint32LE(view, cursor + 16, centralStart);
  writeUint16LE(view, cursor + 20, 0);

  return out;
}
