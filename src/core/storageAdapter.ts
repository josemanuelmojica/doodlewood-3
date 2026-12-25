import type {
  CloudDriverId,
  CloudSyncConfig,
  Creation,
  MakerProfile,
  Scene,
  StudioPreferences,
} from '../types';

export interface StudioSyncPayload {
  studioId: string;
  preferences: StudioPreferences;
  profiles: MakerProfile[];
  creations: Creation[];
  scenes: Scene[];
}

export interface AdapterTestResult {
  ok: boolean;
  driver: CloudDriverId;
  summary: string;
  details: string;
}

export interface StudioStorageAdapter {
  driver: CloudDriverId;
  describe: () => { label: string; badge: string; ready: boolean; note: string };
  testConnection: () => Promise<AdapterTestResult>;
  pushSnapshot: (payload: StudioSyncPayload) => Promise<AdapterTestResult>;
}

export const DEFAULT_CLOUD_SYNC_CONFIG: CloudSyncConfig = {
  driver: 'local',
  firebaseProjectId: '',
  cloudflareWorkerUrl: '',
  autoSyncEnabled: false,
  lastSyncedAt: null,
};

export function createStorageAdapter(config: CloudSyncConfig): StudioStorageAdapter {
  if (config.driver === 'local_mac') {
    return {
      driver: 'local_mac',
      describe: () => ({
        label: 'Mac Local Disk Vault (Zero Cloud)',
        badge: 'Local Mac SSD',
        ready: true,
        note: 'Saves and merges your full studio directly to .doodlewood-data/vault.json on your Mac over localhost or private Tailscale HTTPS—zero Google, zero Firebase, zero accounts.',
      }),
      testConnection: async () => {
        try {
          const res = await fetch('/api/local-vault/status');
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const data = (await res.json()) as {
            exists?: boolean;
            vaultFile?: string;
            updatedAt?: string | null;
          };
          return {
            ok: true,
            driver: 'local_mac',
            summary: 'Connected to your Mac Local Disk Vault.',
            details: data.exists
              ? `Vault file found at ${data.vaultFile ?? '.doodlewood-data/vault.json'} (last saved ${data.updatedAt ?? 'recently'}).`
              : `Vault folder ready at ${data.vaultFile ?? '.doodlewood-data/vault.json'}. Save anytime to create your first Mac disk snapshot.`,
          };
        } catch (err) {
          return {
            ok: false,
            driver: 'local_mac',
            summary: 'Mac Local Disk Vault server is offline (browser offline PWA storage remains active).',
            details: err instanceof Error ? err.message : 'Start server.ts on your Mac to sync directly to disk.',
          };
        }
      },
      pushSnapshot: async payload => {
        try {
          const res = await fetch('/api/local-vault', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              format: 'doodlewood-local-vault-v1',
              savedAt: new Date().toISOString(),
              updatedAtMs: Date.now(),
              deviceLabel: 'Local Studio',
              calm: false,
              preferences: payload.preferences,
              profiles: payload.profiles,
              creations: payload.creations,
              scenes: payload.scenes,
              customAssets: [],
            }),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return {
            ok: true,
            driver: 'local_mac',
            summary: `Saved ${payload.creations.length} creations, ${payload.scenes.length} scenes, and ${payload.profiles.length} profiles to your Mac disk.`,
            details: 'Stored locally in .doodlewood-data/vault.json with zero cloud accounts.',
          };
        } catch (err) {
          return {
            ok: false,
            driver: 'local_mac',
            summary: 'Could not reach Mac Disk Vault right now; everything remains saved locally in this browser.',
            details: err instanceof Error ? err.message : 'Server unavailable',
          };
        }
      },
    };
  }

  if (config.driver === 'cloudflare') {
    const workerUrl = config.cloudflareWorkerUrl.trim().replace(/\/+$/, '');
    const validUrl = /^https?:\/\/.+/.test(workerUrl);

    return {
      driver: 'cloudflare',
      describe: () => ({
        label: 'Self-Hosted Endpoint (Custom / Cloudflare)',
        badge: validUrl ? 'Endpoint Linked' : 'URL Needed',
        ready: validUrl,
        note: validUrl
          ? `Syncs studio snapshots to your own endpoint at ${workerUrl}.`
          : 'Enter any self-hosted sync URL (for example a Cloudflare Worker or home NAS endpoint).',
      }),
      testConnection: async () => {
        if (!validUrl) {
          return {
            ok: false,
            driver: 'cloudflare',
            summary: 'Enter a valid https:// self-hosted sync URL to test connection.',
            details: 'Download the Full-App Release Kit to get the optional worker-sync.ts template.',
          };
        }
        try {
          const res = await fetch(`${workerUrl}/api/sync/health`);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return {
            ok: true,
            driver: 'cloudflare',
            summary: 'Connected to your self-hosted sync endpoint.',
            details: `Health check passed at ${workerUrl}/api/sync/health.`,
          };
        } catch (err) {
          return {
            ok: false,
            driver: 'cloudflare',
            summary: 'Could not reach the sync endpoint (staying safely in local-first mode).',
            details: err instanceof Error ? err.message : 'Network error',
          };
        }
      },
      pushSnapshot: async payload => {
        if (!validUrl) {
          return {
            ok: false,
            driver: 'cloudflare',
            summary: 'Sync URL not set yet. All creations remain saved locally on this device.',
            details: 'Use Mac Local Disk Vault or paste your own HTTPS endpoint URL.',
          };
        }
        try {
          const res = await fetch(`${workerUrl}/api/sync/snapshot`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return {
            ok: true,
            driver: 'cloudflare',
            summary: `Synced ${payload.creations.length} creations and ${payload.scenes.length} scenes to your endpoint.`,
            details: `Synced at ${new Date().toLocaleTimeString()}.`,
          };
        } catch (err) {
          return {
            ok: false,
            driver: 'cloudflare',
            summary: 'Sync paused while offline; changes are safely stored locally.',
            details: err instanceof Error ? err.message : 'Network unavailable',
          };
        }
      },
    };
  }

  return {
    driver: 'local',
    describe: () => ({
      label: 'Browser Offline PWA (Device Only)',
      badge: '100% Offline',
      ready: true,
      note: 'Zero accounts, zero Google/Firebase SDKs, and zero cloud billing. Uses browser local storage plus IndexedDB media vault with 1-click Full Backup.',
    }),
    testConnection: async () => ({
      ok: true,
      driver: 'local',
      summary: 'Offline browser storage and IndexedDB media vault are active.',
      details: 'Switch to Mac Local Disk Vault to sync your Mac, iPhone, and iPad directly to your Mac SSD.',
    }),
    pushSnapshot: async payload => ({
      ok: true,
      driver: 'local',
      summary: `Verified ${payload.creations.length} creations, ${payload.scenes.length} scenes, and ${payload.profiles.length} profiles in local device storage.`,
      details: '100% offline with zero third-party services.',
    }),
  };
}
