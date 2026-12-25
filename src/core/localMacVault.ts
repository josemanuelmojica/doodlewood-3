import type {
  Creation,
  CustomAsset,
  MakerProfile,
  MediaBlobRecord,
  Scene,
  StudioPreferences,
} from '../types';

export interface LocalMacVaultSnapshot {
  format: 'doodlewood-local-vault-v1';
  savedAt: string;
  updatedAtMs: number;
  deviceLabel?: string;
  calm: boolean;
  preferences: StudioPreferences;
  profiles: MakerProfile[];
  creations: Creation[];
  scenes: Scene[];
  customAssets: CustomAsset[];
  mediaBlobs?: MediaBlobRecord[];
}

export interface LocalMacVaultCounts {
  profiles: number;
  creations: number;
  scenes: number;
  customAssets: number;
  mediaBlobs: number;
}

export interface LocalMacVaultStatus {
  available: boolean;
  vaultDir: string;
  vaultFile: string;
  exists: boolean;
  updatedAt: string | null;
  sizeBytes: number;
  counts: LocalMacVaultCounts;
}

export function summarizeVaultCounts(
  snapshot: Pick<
    LocalMacVaultSnapshot,
    'profiles' | 'creations' | 'scenes' | 'customAssets' | 'mediaBlobs'
  >
): LocalMacVaultCounts {
  return {
    profiles: Array.isArray(snapshot.profiles) ? snapshot.profiles.length : 0,
    creations: Array.isArray(snapshot.creations) ? snapshot.creations.length : 0,
    scenes: Array.isArray(snapshot.scenes) ? snapshot.scenes.length : 0,
    customAssets: Array.isArray(snapshot.customAssets) ? snapshot.customAssets.length : 0,
    mediaBlobs: Array.isArray(snapshot.mediaBlobs) ? snapshot.mediaBlobs.length : 0,
  };
}

export function buildLocalVaultSnapshot(input: {
  calm: boolean;
  preferences: StudioPreferences;
  profiles: MakerProfile[];
  creations: Creation[];
  scenes: Scene[];
  customAssets: CustomAsset[];
  mediaBlobs?: MediaBlobRecord[];
  deviceLabel?: string;
}): LocalMacVaultSnapshot {
  const now = Date.now();
  return {
    format: 'doodlewood-local-vault-v1',
    savedAt: new Date(now).toISOString(),
    updatedAtMs: now,
    deviceLabel: input.deviceLabel || 'Local Studio',
    calm: Boolean(input.calm),
    preferences: input.preferences,
    profiles: Array.isArray(input.profiles) ? input.profiles : [],
    creations: Array.isArray(input.creations) ? input.creations : [],
    scenes: Array.isArray(input.scenes) ? input.scenes : [],
    customAssets: Array.isArray(input.customAssets) ? input.customAssets : [],
    mediaBlobs: Array.isArray(input.mediaBlobs) ? input.mediaBlobs : [],
  };
}

export function parseLocalVaultSnapshot(
  raw: unknown
): { ok: true; snapshot: LocalMacVaultSnapshot } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') {
    return { ok: false, error: 'Vault payload is empty or invalid.' };
  }
  const obj = raw as Partial<LocalMacVaultSnapshot>;
  if (obj.format !== 'doodlewood-local-vault-v1') {
    return { ok: false, error: 'Unsupported local vault format.' };
  }
  if (!Array.isArray(obj.creations) || !Array.isArray(obj.scenes) || !Array.isArray(obj.profiles)) {
    return { ok: false, error: 'Local vault is missing studio collections.' };
  }
  return {
    ok: true,
    snapshot: {
      format: 'doodlewood-local-vault-v1',
      savedAt: typeof obj.savedAt === 'string' ? obj.savedAt : new Date().toISOString(),
      updatedAtMs: typeof obj.updatedAtMs === 'number' ? obj.updatedAtMs : Date.now(),
      deviceLabel: typeof obj.deviceLabel === 'string' ? obj.deviceLabel : 'Mac Vault',
      calm: Boolean(obj.calm),
      preferences: obj.preferences as StudioPreferences,
      profiles: obj.profiles,
      creations: obj.creations,
      scenes: obj.scenes,
      customAssets: Array.isArray(obj.customAssets) ? obj.customAssets : [],
      mediaBlobs: Array.isArray(obj.mediaBlobs) ? obj.mediaBlobs : [],
    },
  };
}

export async function fetchLocalVaultStatus(): Promise<LocalMacVaultStatus | null> {
  try {
    const res = await fetch('/api/local-vault/status');
    if (!res.ok) return null;
    return (await res.json()) as LocalMacVaultStatus;
  } catch {
    return null;
  }
}

export async function pushStudioToLocalMacVault(
  snapshot: LocalMacVaultSnapshot
): Promise<{
  ok: boolean;
  savedAt: string;
  sizeBytes: number;
  counts: LocalMacVaultCounts;
  vaultFile: string;
}> {
  const res = await fetch('/api/local-vault', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(snapshot),
  });
  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    savedAt?: string;
    sizeBytes?: number;
    counts?: LocalMacVaultCounts;
    vaultFile?: string;
    error?: string;
  };
  if (!res.ok || !data.ok) {
    throw new Error(
      data.error ||
        'Local Mac Disk Vault server was not reached. Start Doodlewood on your Mac to save directly to disk.'
    );
  }
  return {
    ok: true,
    savedAt: data.savedAt || snapshot.savedAt,
    sizeBytes: data.sizeBytes ?? 0,
    counts: data.counts ?? summarizeVaultCounts(snapshot),
    vaultFile: data.vaultFile || '.doodlewood-data/vault.json',
  };
}

export async function pullStudioFromLocalMacVault(): Promise<LocalMacVaultSnapshot> {
  const res = await fetch('/api/local-vault');
  if (res.status === 404) {
    throw new Error('No snapshot saved in your Mac Disk Vault yet. Click "Save Studio to Mac Disk" first.');
  }
  const data = (await res.json().catch(() => null)) as unknown;
  if (!res.ok) {
    const errMsg =
      data && typeof data === 'object' && 'error' in data && typeof (data as { error?: unknown }).error === 'string'
        ? (data as { error: string }).error
        : 'Could not read Local Mac Disk Vault.';
    throw new Error(errMsg);
  }
  const parsed = parseLocalVaultSnapshot(data);
  if (!parsed.ok) {
    throw new Error(parsed.error);
  }
  return parsed.snapshot;
}
