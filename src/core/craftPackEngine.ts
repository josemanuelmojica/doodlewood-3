import { sanitizeCraftRecipe } from './craftEngine';
import type {
  CraftPackArchive,
  Creation,
  CustomAsset,
  FullStudioBackup,
  Scene,
} from '../types';

/**
 * Deterministic 32-bit FNV-1a checksum formatted as an 8-char uppercase hex code.
 */
export function computePackChecksum(payload: {
  title: string;
  creations: Creation[];
  scenes: Scene[];
  customAssets: CustomAsset[];
}): string {
  const canonical = JSON.stringify({
    t: payload.title.trim(),
    c: payload.creations.map(c => ({ id: c.id, name: c.name, kind: c.kind })),
    s: payload.scenes.map(s => ({ id: s.id, name: s.name, type: s.type })),
    a: payload.customAssets.map(a => ({ id: a.id, name: a.name, category: a.category })),
  });
  let hash = 0x811c9dc5;
  for (let i = 0; i < canonical.length; i++) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash.toString(16).toUpperCase().padStart(8, '0');
}

export function createCraftPack(params: {
  title: string;
  authorName: string;
  description: string;
  creations: Creation[];
  scenes: Scene[];
  customAssets: CustomAsset[];
}): CraftPackArchive {
  const cleanTitle = params.title.trim() || 'My Doodlewood Craft Pack';
  const cleanAuthor = params.authorName.trim() || 'Studio Maker';
  const cleanDesc =
    params.description.trim() || 'A portable offline box of handmade paper characters, dioramas, and books.';
  const checksum = computePackChecksum({
    title: cleanTitle,
    creations: params.creations,
    scenes: params.scenes,
    customAssets: params.customAssets,
  });

  return {
    format: 'doodlewood-pack-v1',
    packId: `DW-PACK-${checksum}`,
    title: cleanTitle,
    authorName: cleanAuthor,
    description: cleanDesc,
    createdAt: new Date().toISOString(),
    checksum,
    creations: params.creations.map(c => ({ ...c, starter: false })),
    scenes: params.scenes.map(s => ({ ...s, starter: false })),
    customAssets: params.customAssets,
  };
}

export function validateAndParseCraftPack(
  rawJson: string
): { ok: true; pack: CraftPackArchive } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<CraftPackArchive>;
    if (!parsed || parsed.format !== 'doodlewood-pack-v1') {
      return { ok: false, error: 'This file is not a valid Doodlewood Craft Pack (.doodlepack.json).' };
    }
    if (typeof parsed.title !== 'string' || !parsed.title.trim()) {
      return { ok: false, error: 'Craft Pack is missing a valid title.' };
    }
    const creations = (Array.isArray(parsed.creations) ? parsed.creations : []).map(c =>
      c && typeof c === 'object' && c.craftRecipe
        ? { ...c, craftRecipe: sanitizeCraftRecipe(c.craftRecipe) }
        : c
    );
    const scenes = Array.isArray(parsed.scenes) ? parsed.scenes : [];
    const customAssets = (Array.isArray(parsed.customAssets) ? parsed.customAssets : []).filter(
      a =>
        a &&
        typeof a.dataUrl === 'string' &&
        a.dataUrl.startsWith('data:image/') &&
        !/<(script|foreignObject)/i.test(a.dataUrl) &&
        !/javascript:/i.test(a.dataUrl)
    );

    if (creations.length === 0 && scenes.length === 0 && customAssets.length === 0) {
      return { ok: false, error: 'Craft Pack contains no characters, scenes, or assets.' };
    }

    const expected = computePackChecksum({
      title: parsed.title,
      creations,
      scenes,
      customAssets,
    });

    if (parsed.checksum && parsed.checksum !== expected) {
      return {
        ok: false,
        error: `Craft Pack integrity check failed (expected ${expected}, found ${parsed.checksum}).`,
      };
    }

    return {
      ok: true,
      pack: {
        format: 'doodlewood-pack-v1',
        packId: parsed.packId || `DW-PACK-${expected}`,
        title: parsed.title.trim().slice(0, 60),
        authorName: (parsed.authorName || 'Guest Maker').trim().slice(0, 40),
        description: (parsed.description || '').trim().slice(0, 220),
        createdAt: parsed.createdAt || new Date().toISOString(),
        checksum: expected,
        creations,
        scenes,
        customAssets,
      },
    };
  } catch {
    return { ok: false, error: 'Could not read JSON from the selected Craft Pack file.' };
  }
}

export function estimateMediaBlobsBytes(
  blobs: { byteSize?: number; dataUrl?: string }[] | undefined
): number {
  if (!Array.isArray(blobs)) return 0;
  return blobs.reduce((sum, item) => sum + (item.byteSize || item.dataUrl?.length || 0), 0);
}

export function createFullStudioBackup(
  data: Omit<FullStudioBackup, 'format' | 'exportedAt' | 'appVersion'>
): FullStudioBackup {
  return {
    format: 'doodlewood-backup-v1',
    exportedAt: new Date().toISOString(),
    appVersion: '2.1.0',
    ...data,
    mediaBlobs: Array.isArray(data.mediaBlobs) && data.mediaBlobs.length > 0 ? data.mediaBlobs : undefined,
  };
}

export function parseFullStudioBackup(
  rawJson: string
): { ok: true; backup: FullStudioBackup } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<FullStudioBackup>;
    if (!parsed || parsed.format !== 'doodlewood-backup-v1') {
      return {
        ok: false,
        error: 'Not a valid Doodlewood Full Studio Backup (.doodlewood-backup.json).',
      };
    }
    if (!Array.isArray(parsed.creations) || !Array.isArray(parsed.scenes)) {
      return { ok: false, error: 'Backup file is missing creations or scenes lists.' };
    }
    const sanitizedBlobs = Array.isArray(parsed.mediaBlobs)
      ? parsed.mediaBlobs.filter(
          b =>
            b &&
            typeof b.id === 'string' &&
            typeof b.kind === 'string' &&
            typeof b.dataUrl === 'string' &&
            b.dataUrl.startsWith('data:')
        )
      : undefined;
    return {
      ok: true,
      backup: {
        ...(parsed as FullStudioBackup),
        creations: parsed.creations.map(c =>
          c && typeof c === 'object' && c.craftRecipe
            ? { ...c, craftRecipe: sanitizeCraftRecipe(c.craftRecipe) }
            : c
        ),
        customAssets: Array.isArray(parsed.customAssets)
          ? parsed.customAssets.filter(
              a =>
                a &&
                typeof a.dataUrl === 'string' &&
                a.dataUrl.startsWith('data:image/') &&
                !/<(script|foreignObject)/i.test(a.dataUrl) &&
                !/javascript:/i.test(a.dataUrl)
            )
          : [],
        mediaBlobs: sanitizedBlobs && sanitizedBlobs.length > 0 ? sanitizedBlobs : undefined,
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON from the backup file.' };
  }
}
