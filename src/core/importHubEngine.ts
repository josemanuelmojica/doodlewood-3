import type {
  CraftPackArchive,
  CraftRecipe,
  Creation,
  CustomAsset,
  FullStudioBackup,
  StationeryBookData,
} from '../types';
import { craftRecipeToDataUri, getDefaultMovesForBody } from './craftEngine';
import { parseFullStudioBackup, validateAndParseCraftPack } from './craftPackEngine';

export type ImportDetectedKind =
  | 'image_cutout'
  | 'svg_asset'
  | 'custom_audio'
  | 'project_json'
  | 'craft_pack'
  | 'full_backup'
  | 'unsupported';

export const MAX_CUSTOM_AUDIO_BYTES = 8 * 1024 * 1024; // 8 MB per clip

export interface StudioProjectImportPayload {
  title: string;
  recipe: CraftRecipe;
  book?: StationeryBookData | null;
}

export function classifyImportFile(name: string, mimeType: string): ImportDetectedKind {
  const lower = (name || '').toLowerCase();
  const mime = (mimeType || '').toLowerCase();

  if (mime === 'image/svg+xml' || lower.endsWith('.svg')) {
    return 'svg_asset';
  }
  if (
    mime.startsWith('image/') ||
    /\.(png|jpe?g|webp|gif|bmp|avif)$/i.test(lower)
  ) {
    return 'image_cutout';
  }
  if (
    mime.startsWith('audio/') ||
    /\.(mp3|wav|m4a|ogg|webm|aac|flac)$/i.test(lower)
  ) {
    return 'custom_audio';
  }
  if (lower.endsWith('.doodlepack.json')) {
    return 'craft_pack';
  }
  if (lower.endsWith('.doodlewood-backup.json')) {
    return 'full_backup';
  }
  if (mime === 'application/json' || lower.endsWith('.json')) {
    return 'project_json';
  }
  return 'unsupported';
}

export function validateAudioFileMeta(
  name: string,
  mimeType: string,
  byteSize: number
): { ok: true } | { ok: false; error: string } {
  const kind = classifyImportFile(name, mimeType);
  if (kind !== 'custom_audio') {
    return { ok: false, error: 'Please pick an audio file (MP3, WAV, M4A, OGG, or WebM).' };
  }
  if (byteSize <= 0) {
    return { ok: false, error: 'Audio file appears to be empty.' };
  }
  if (byteSize > MAX_CUSTOM_AUDIO_BYTES) {
    return {
      ok: false,
      error: `Audio clip is ${formatByteSize(byteSize)} — keep clips under 8 MB for smooth offline playback.`,
    };
  }
  return { ok: true };
}

export function parseAnyStudioJson(rawJson: string):
  | { kind: 'craft_pack'; pack: CraftPackArchive }
  | { kind: 'full_backup'; backup: FullStudioBackup }
  | { kind: 'project_json'; project: StudioProjectImportPayload }
  | { kind: 'error'; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      return { kind: 'error', error: 'JSON file does not contain a valid studio object.' };
    }
    if (parsed.format === 'doodlewood-pack-v1') {
      const check = validateAndParseCraftPack(rawJson);
      return check.ok
        ? { kind: 'craft_pack', pack: check.pack }
        : { kind: 'error', error: check.error };
    }
    if (parsed.format === 'doodlewood-backup-v1') {
      const check = parseFullStudioBackup(rawJson);
      return check.ok
        ? { kind: 'full_backup', backup: check.backup }
        : { kind: 'error', error: check.error };
    }
    // Single character/book project exported from ExportBench (-project.json)
    const recipe = parsed.recipe as Partial<CraftRecipe> | undefined;
    if (recipe && typeof recipe === 'object' && typeof recipe.body === 'string' && typeof recipe.material === 'string') {
      const cleanRecipe: CraftRecipe = {
        seed: typeof recipe.seed === 'number' ? recipe.seed : 42,
        name:
          typeof recipe.name === 'string' && recipe.name.trim()
            ? recipe.name.trim().slice(0, 28)
            : 'Imported Character',
        body: recipe.body as CraftRecipe['body'],
        material: recipe.material as CraftRecipe['material'],
        primaryColor: typeof recipe.primaryColor === 'string' ? recipe.primaryColor : '#469e62',
        accentColor: typeof recipe.accentColor === 'string' ? recipe.accentColor : '#d6f0c2',
        eyes: (recipe.eyes as CraftRecipe['eyes']) || 'googly',
        mouth: (recipe.mouth as CraftRecipe['mouth']) || 'smile',
        headgear: (recipe.headgear as CraftRecipe['headgear']) || 'none',
        accessory: (recipe.accessory as CraftRecipe['accessory']) || 'none',
        stitched: Boolean(recipe.stitched ?? true),
        brassBrads: Boolean(recipe.brassBrads ?? true),
        customOverlayUrl: typeof recipe.customOverlayUrl === 'string' ? recipe.customOverlayUrl : undefined,
        hiddenParts: Array.isArray(recipe.hiddenParts) ? recipe.hiddenParts : undefined,
        partOffsets: recipe.partOffsets,
        headgearColor: typeof recipe.headgearColor === 'string' ? recipe.headgearColor : undefined,
        accessoryColor: typeof recipe.accessoryColor === 'string' ? recipe.accessoryColor : undefined,
        cheekColor: typeof recipe.cheekColor === 'string' ? recipe.cheekColor : undefined,
        customMoves:
          Array.isArray(recipe.customMoves) && recipe.customMoves.length > 0
            ? recipe.customMoves
            : getDefaultMovesForBody(recipe.body as CraftRecipe['body']),
      };

      const title =
        typeof parsed.title === 'string' && parsed.title.trim()
          ? parsed.title.trim().slice(0, 32)
          : cleanRecipe.name;
      const book =
        parsed.book && typeof parsed.book === 'object' && (parsed.book as StationeryBookData).type === 'book'
          ? (parsed.book as StationeryBookData)
          : null;

      return { kind: 'project_json', project: { title, recipe: cleanRecipe, book } };
    }

    return {
      kind: 'error',
      error:
        'Unrecognized JSON format. Supported files: -project.json, .doodlepack.json, or .doodlewood-backup.json.',
    };
  } catch {
    return { kind: 'error', error: 'Could not read JSON — the file may be corrupted.' };
  }
}

export function buildCreationFromImportedProject(
  project: StudioProjectImportPayload,
  id: string,
  ownerProfileId?: string
): Creation {
  const uri = craftRecipeToDataUri(project.recipe);
  return {
    id,
    kind: 'critter',
    name: project.title.slice(0, 28) || project.recipe.name,
    status: 'ready',
    thumb_url: uri,
    cutout_url: uri,
    size: [300, 320],
    craftRecipe: project.recipe,
    customMoves: project.recipe.customMoves ?? getDefaultMovesForBody(project.recipe.body),
    accent: project.recipe.accentColor,
    ownerProfileId,
  };
}

/**
 * Strips any <script> tags or inline event handlers from uploaded SVG markup before turning it into
 * a safe data URI CustomAsset for Craft Box, Diorama Studio, and Stationery Books.
 */
export function buildSafeSvgAssetFromText(
  svgText: string,
  fileName: string,
  id: string,
  ownerProfileId?: string
): { ok: true; asset: CustomAsset } | { ok: false; error: string } {
  const trimmed = svgText.trim();
  if (!/<svg[\s>]/i.test(trimmed)) {
    return { ok: false, error: 'File does not contain a valid <svg> graphic.' };
  }
  const sanitized = trimmed
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '');

  const dataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(sanitized)}`;
  const cleanName = fileName.replace(/\.[^.]+$/, '').slice(0, 26) || 'Uploaded SVG';
  return {
    ok: true,
    asset: {
      id,
      name: cleanName,
      category: 'prop',
      material: 'mulberry',
      dataUrl,
      createdAt: Date.now(),
      ownerProfileId,
    },
  };
}

export function formatByteSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}
