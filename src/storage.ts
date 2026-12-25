import { DEFAULT_MAKER_PROFILES } from './core/passportEngine';
import { DEFAULT_PERSONAL_DEVICE_CONFIG } from './core/personalDeviceKit';
import { DEFAULT_WHITE_LABEL_CONFIG } from './core/releaseKitEngine';
import { DEFAULT_CLOUD_SYNC_CONFIG } from './core/storageAdapter';
import { STARTER_CREATIONS, STARTER_SCENES } from './data/starters';
import type {
  CloudSyncConfig,
  Creation,
  CustomAsset,
  GrownUpSafetyConfig,
  MakerProfile,
  PersonalDeviceConfig,
  Scene,
  StudioPreferences,
  WhiteLabelConfig,
} from './types';

const KEYS = {
  creations: 'dw_creations_v2',
  scenes: 'dw_scenes_v2',
  calm: 'dw_calm_v1',
  pin: 'dw_pin_v1',
  prefs: 'dw_prefs_v1',
  customAssets: 'dw_custom_assets_v1',
  profiles: 'dw_profiles_v1',
  activeProfile: 'dw_active_profile_v1',
  whiteLabel: 'dw_white_label_v1',
  safety: 'dw_safety_v1',
  cloudSync: 'dw_cloud_sync_v1',
  personalDevice: 'dw_personal_device_v1',
} as const;

export const DEFAULT_SAFETY_CONFIG: GrownUpSafetyConfig = {
  allowKidMicrophone: true,
  allowKidCamera: true,
  allowCraftPackImport: true,
};

export const DEFAULT_PREFS: StudioPreferences = {
  deskTheme: 'kraft',
  customDeskUrl: null,
  deskWarmth: 0,
  deskGrain: 65,
  fontTheme: 'storybook',
  fontScale: 'normal',
  voiceReadback: false,
  showOneTapChips: true,
};

export interface DwHooks {
  calm: boolean;
  boilFrame: 0 | 1 | 2;
  beatHops: number;
  activeRoute: string;
  creationsCount: number;
  scenesCount: number;
  pinUnlocked: boolean;
  deskTheme: string;
  fontTheme: string;
}

declare global {
  interface Window {
    __dw?: DwHooks;
  }
}

export function initHooks(partial?: Partial<DwHooks>): DwHooks {
  const defaults: DwHooks = {
    calm: false,
    boilFrame: 0,
    beatHops: 0,
    activeRoute: 'home',
    creationsCount: STARTER_CREATIONS.length,
    scenesCount: STARTER_SCENES.length,
    pinUnlocked: false,
    deskTheme: DEFAULT_PREFS.deskTheme,
    fontTheme: DEFAULT_PREFS.fontTheme,
  };
  if (typeof window === 'undefined') {
    return { ...defaults, ...partial };
  }
  const current: DwHooks = window.__dw ?? defaults;
  window.__dw = { ...current, ...partial };
  return window.__dw;
}

/**
 * Pure read helpers: NEVER write to localStorage on initial `/` load.
 */
export function readCalmPreference(): boolean {
  try {
    return window.localStorage.getItem(KEYS.calm) === '1';
  } catch {
    return false;
  }
}

export function writeCalmPreference(calm: boolean): void {
  try {
    window.localStorage.setItem(KEYS.calm, calm ? '1' : '0');
  } catch {
    // Ignore storage quota / private mode
  }
}

export function readPreferences(): StudioPreferences {
  try {
    const raw = window.localStorage.getItem(KEYS.prefs);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<StudioPreferences>;
    return { ...DEFAULT_PREFS, ...parsed };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function writePreferences(prefs: StudioPreferences): void {
  try {
    window.localStorage.setItem(KEYS.prefs, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota
  }
}

export function readCustomAssets(): CustomAsset[] {
  try {
    const raw = window.localStorage.getItem(KEYS.customAssets);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CustomAsset[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeCustomAssets(items: CustomAsset[]): void {
  try {
    window.localStorage.setItem(KEYS.customAssets, JSON.stringify(items));
  } catch {
    // Ignore storage quota
  }
}

export function readCreations(): Creation[] {
  try {
    const raw = window.localStorage.getItem(KEYS.creations);
    if (!raw) return [...STARTER_CREATIONS];
    const parsed = JSON.parse(raw) as Creation[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...STARTER_CREATIONS];
  } catch {
    return [...STARTER_CREATIONS];
  }
}

export function writeCreations(items: Creation[]): void {
  try {
    window.localStorage.setItem(KEYS.creations, JSON.stringify(items));
  } catch {
    // Ignore storage quota
  }
}

export function readScenes(): Scene[] {
  try {
    const raw = window.localStorage.getItem(KEYS.scenes);
    if (!raw) return [...STARTER_SCENES];
    const parsed = JSON.parse(raw) as Scene[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : [...STARTER_SCENES];
  } catch {
    return [...STARTER_SCENES];
  }
}

export function writeScenes(items: Scene[]): void {
  try {
    window.localStorage.setItem(KEYS.scenes, JSON.stringify(items));
  } catch {
    // Ignore storage quota
  }
}

export function readStoredPin(): string | null {
  try {
    return window.localStorage.getItem(KEYS.pin);
  } catch {
    return null;
  }
}

export function writeStoredPin(pin: string): void {
  try {
    window.localStorage.setItem(KEYS.pin, pin);
  } catch {
    // Ignore storage quota
  }
}

export function readProfiles(): MakerProfile[] {
  try {
    const raw = window.localStorage.getItem(KEYS.profiles);
    if (!raw) return DEFAULT_MAKER_PROFILES.map(p => ({ ...p, stats: { ...p.stats } }));
    const parsed = JSON.parse(raw) as MakerProfile[];
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_MAKER_PROFILES.map(p => ({ ...p, stats: { ...p.stats } }));
  } catch {
    return DEFAULT_MAKER_PROFILES.map(p => ({ ...p, stats: { ...p.stats } }));
  }
}

export function writeProfiles(profiles: MakerProfile[]): void {
  try {
    window.localStorage.setItem(KEYS.profiles, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota
  }
}

export function readActiveProfileId(profiles: MakerProfile[]): string {
  try {
    const stored = window.localStorage.getItem(KEYS.activeProfile);
    if (stored && profiles.some(p => p.id === stored)) return stored;
    return profiles[0]?.id ?? 'maker-default';
  } catch {
    return profiles[0]?.id ?? 'maker-default';
  }
}

export function writeActiveProfileId(id: string): void {
  try {
    window.localStorage.setItem(KEYS.activeProfile, id);
  } catch {
    // Ignore storage quota
  }
}

export function readWhiteLabelConfig(): WhiteLabelConfig {
  try {
    const raw = window.localStorage.getItem(KEYS.whiteLabel);
    if (!raw) return { ...DEFAULT_WHITE_LABEL_CONFIG, platforms: { ...DEFAULT_WHITE_LABEL_CONFIG.platforms } };
    const parsed = JSON.parse(raw) as Partial<WhiteLabelConfig>;
    return {
      ...DEFAULT_WHITE_LABEL_CONFIG,
      ...parsed,
      platforms: {
        ...DEFAULT_WHITE_LABEL_CONFIG.platforms,
        ...(parsed.platforms ?? {}),
      },
    };
  } catch {
    return { ...DEFAULT_WHITE_LABEL_CONFIG, platforms: { ...DEFAULT_WHITE_LABEL_CONFIG.platforms } };
  }
}

export function writeWhiteLabelConfig(config: WhiteLabelConfig): void {
  try {
    window.localStorage.setItem(KEYS.whiteLabel, JSON.stringify(config));
  } catch {
    // Ignore storage quota
  }
}

export function readSafetyConfig(): GrownUpSafetyConfig {
  try {
    const raw = window.localStorage.getItem(KEYS.safety);
    if (!raw) return { ...DEFAULT_SAFETY_CONFIG };
    const parsed = JSON.parse(raw) as Partial<GrownUpSafetyConfig>;
    return { ...DEFAULT_SAFETY_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_SAFETY_CONFIG };
  }
}

export function writeSafetyConfig(config: GrownUpSafetyConfig): void {
  try {
    window.localStorage.setItem(KEYS.safety, JSON.stringify(config));
  } catch {
    // Ignore storage quota
  }
}

export function readCloudSyncConfig(): CloudSyncConfig {
  try {
    const raw = window.localStorage.getItem(KEYS.cloudSync);
    if (!raw) return { ...DEFAULT_CLOUD_SYNC_CONFIG };
    const parsed = JSON.parse(raw) as Partial<CloudSyncConfig>;
    const merged = { ...DEFAULT_CLOUD_SYNC_CONFIG, ...parsed };
    if (merged.driver === 'firebase') {
      merged.driver = 'local_mac';
    }
    return merged;
  } catch {
    return { ...DEFAULT_CLOUD_SYNC_CONFIG };
  }
}

export function writeCloudSyncConfig(config: CloudSyncConfig): void {
  try {
    window.localStorage.setItem(KEYS.cloudSync, JSON.stringify(config));
  } catch {
    // Ignore storage quota
  }
}

export function readPersonalDeviceConfig(): PersonalDeviceConfig {
  try {
    const raw = window.localStorage.getItem(KEYS.personalDevice);
    if (!raw) return { ...DEFAULT_PERSONAL_DEVICE_CONFIG };
    const parsed = JSON.parse(raw) as Partial<PersonalDeviceConfig>;
    return { ...DEFAULT_PERSONAL_DEVICE_CONFIG, ...parsed };
  } catch {
    return { ...DEFAULT_PERSONAL_DEVICE_CONFIG };
  }
}

export function writePersonalDeviceConfig(config: PersonalDeviceConfig): void {
  try {
    window.localStorage.setItem(KEYS.personalDevice, JSON.stringify(config));
  } catch {
    // Ignore storage quota
  }
}

export function makeHexId(): string {
  const chars = '0123456789abcdef';
  let out = '';
  for (let i = 0; i < 12; i++) {
    out += chars[Math.floor(Math.random() * 16)];
  }
  return out;
}
