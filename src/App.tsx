import React, { useCallback, useEffect, useState } from 'react';
import { AccessibilityDock } from './components/AccessibilityDock';
import { AppearanceDrawer } from './components/AppearanceDrawer';
import { MakerPassportModal } from './components/MakerPassportModal';
import { MobileNavBar } from './components/MobileNavBar';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ScreeningRoomModal } from './components/ScreeningRoomModal';
import { getDefaultMovesForBody, recipeFromSeed } from './core/craftEngine';
import { createDioramaProp, createStarterDiorama, createTerrainLayer } from './core/dioramaEngine';
import { unlockFoleyAudio } from './core/foleyEngine';
import {
  buildLocalVaultSnapshot,
  pullStudioFromLocalMacVault,
  pushStudioToLocalMacVault,
} from './core/localMacVault';
import { listMediaRecords, saveMediaRecord } from './core/mediaVault';
import { audio } from './core/music';
import type { StudioAction } from './core/nlRouter';
import { evaluateEarnedBadges, incrementMakerStat } from './core/passportEngine';
import { useMobileMode } from './hooks/useMobileMode';
import { STARTER_CREATIONS, STARTER_SCENES } from './data/starters';
import { AdventureScreen } from './screens/AdventureScreen';
import { CraftBoxScreen } from './screens/CraftBoxScreen';
import { CritterBandScreen } from './screens/CritterBandScreen';
import { DioramaStudioScreen } from './screens/DioramaStudioScreen';
import { ExportBenchScreen } from './screens/ExportBenchScreen';
import { FlipBookScreen } from './screens/FlipBookScreen';
import { GrownUpsScreen } from './screens/GrownUpsScreen';
import { HomeScreen } from './screens/HomeScreen';
import { IdeaBoxScreen } from './screens/IdeaBoxScreen';
import { LookingShelfScreen } from './screens/LookingShelfScreen';
import { MusicRoomScreen } from './screens/MusicRoomScreen';
import { OrigamiBenchScreen } from './screens/OrigamiBenchScreen';
import { PlayStageScreen } from './screens/PlayStageScreen';
import { QuickDrawScreen } from './screens/QuickDrawScreen';
import { SketchPadScreen } from './screens/SketchPadScreen';
import { SoundPaintScreen } from './screens/SoundPaintScreen';
import { StationeryBookScreen } from './screens/StationeryBookScreen';
import { StickerWorkshopScreen } from './screens/StickerWorkshopScreen';
import { StoryStageScreen } from './screens/StoryStageScreen';
import {
  initHooks,
  makeHexId,
  readActiveProfileId,
  readCalmPreference,
  readCloudSyncConfig,
  readCreations,
  readCustomAssets,
  readPersonalDeviceConfig,
  readPreferences,
  readProfiles,
  readSafetyConfig,
  readScenes,
  readWhiteLabelConfig,
  writeActiveProfileId,
  writeCalmPreference,
  writeCloudSyncConfig,
  writeCreations,
  writeCustomAssets,
  writePersonalDeviceConfig,
  writePreferences,
  writeProfiles,
  writeSafetyConfig,
  writeScenes,
  writeWhiteLabelConfig,
} from './storage';
import type {
  AnimationPresetId,
  AppRoute,
  BeatPattern,
  CloudSyncConfig,
  CraftBadge,
  CraftPackArchive,
  CraftPrompt,
  CraftRecipe,
  Creation,
  CustomAsset,
  DailyCraftChallenge,
  DioramaSceneData,
  FullStudioBackup,
  GrownUpSafetyConfig,
  MakerProfile,
  MakerStats,
  OrigamiModelId,
  PersonalDeviceConfig,
  PrintStudioMode,
  Scene,
  Score,
  StationeryBookData,
  StationeryTemplateId,
  StudioPreferences,
  WhiteLabelConfig,
} from './types';

function parseHash(): AppRoute {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (!raw) return { name: 'home' };
  const [name, param, sub] = raw.split('/');
  const valid = new Set([
    'home',
    'ideas',
    'craftbox',
    'diorama',
    'books',
    'adventure',
    'export',
    'sketch',
    'flip',
    'play',
    'stage',
    'soundpaint',
    'band',
    'music',
    'look',
    'quickdraw',
    'origami',
    'stickers',
    'grownups',
  ]);
  if (!valid.has(name)) return { name: 'home' };
  return { name: name as AppRoute['name'], param, sub };
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(() => parseHash());
  const [calm, setCalm] = useState<boolean>(() => readCalmPreference());
  const [prefs, setPrefs] = useState<StudioPreferences>(() => readPreferences());
  const [creations, setCreations] = useState<Creation[]>(() => readCreations());
  const [scenes, setScenes] = useState<Scene[]>(() => readScenes());
  const [customAssets, setCustomAssets] = useState<CustomAsset[]>(() => readCustomAssets());
  const [profiles, setProfiles] = useState<MakerProfile[]>(() => readProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>(() =>
    readActiveProfileId(profiles)
  );
  const [whiteLabelConfig, setWhiteLabelConfig] = useState<WhiteLabelConfig>(() =>
    readWhiteLabelConfig()
  );
  const [personalDeviceConfig, setPersonalDeviceConfig] = useState<PersonalDeviceConfig>(() =>
    readPersonalDeviceConfig()
  );
  const [safety, setSafety] = useState<GrownUpSafetyConfig>(() => readSafetyConfig());
  const [cloudConfig, setCloudConfig] = useState<CloudSyncConfig>(() => readCloudSyncConfig());
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [appearanceOpen, setAppearanceOpen] = useState(false);
  const [passportOpen, setPassportOpen] = useState(false);
  const [screeningRoomOpen, setScreeningRoomOpen] = useState(false);
  const [badgeToast, setBadgeToast] = useState<CraftBadge | null>(null);
  const [forcedMobile, setForcedMobile] = useState(false);
  const [mobileVoiceOpen, setMobileVoiceOpen] = useState(false);
  const { isMobileMode } = useMobileMode(forcedMobile);

  const activeProfile = profiles.find(p => p.id === activeProfileId) ?? profiles[0];

  // Global iOS & iPadOS Safari Web Audio unlock on first gesture + resume after app switch/lock
  useEffect(() => {
    const unlockBoth = () => {
      audio.unlock();
      unlockFoleyAudio();
    };
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        unlockBoth();
      }
    };
    window.addEventListener('pointerdown', unlockBoth, { passive: true });
    window.addEventListener('touchstart', unlockBoth, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('pointerdown', unlockBoth);
      window.removeEventListener('touchstart', unlockBoth);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  // Cross-room active studio handoffs
  const [activeCraftRecipe, setActiveCraftRecipe] = useState<CraftRecipe | null>(null);
  const [editingCreationId, setEditingCreationId] = useState<string | null>(null);
  const [featuredStageCreationId, setFeaturedStageCreationId] = useState<string | null>(null);
  const [craftBoxKey, setCraftBoxKey] = useState(0);
  const [activeBookTemplate, setActiveBookTemplate] = useState<StationeryTemplateId | undefined>(undefined);
  const [activeBookTitle, setActiveBookTitle] = useState<string | undefined>(undefined);
  const [exportBookPayload, setExportBookPayload] = useState<{ title: string; data: StationeryBookData } | null>(null);
  const [activeExportPreset, setActiveExportPreset] = useState<AnimationPresetId>('hop');
  const [pendingAutoExport, setPendingAutoExport] = useState<
    'gif' | 'svg' | 'html' | 'spritesheet' | 'printable' | 'json' | null
  >(null);
  const [importedBeat, setImportedBeat] = useState<{ pattern: BeatPattern; title: string } | null>(null);
  const [importedScore, setImportedScore] = useState<{ score: Score; title: string } | null>(null);
  const [printTarget, setPrintTarget] = useState<{
    mode?: PrintStudioMode;
    lessonId?: string | null;
    score?: { title: string; score: Score } | null;
  } | null>(null);
  const [activeDiorama, setActiveDiorama] = useState<{ name: string; data: DioramaSceneData } | null>(null);
  const [dioramaKey, setDioramaKey] = useState(0);

  // Sync <html class="calm">, desk surface, font pairing, font scale, and window.__dw hooks without writing to localStorage on initial load
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle('calm', calm);
    html.setAttribute('data-desk', prefs.deskTheme);
    html.setAttribute('data-font', prefs.fontTheme);
    html.setAttribute('data-scale', prefs.fontScale);
    if (forcedMobile) {
      html.setAttribute('data-mobile-preview', '1');
    } else {
      html.removeAttribute('data-mobile-preview');
    }

    if (prefs.customDeskUrl) {
      html.setAttribute('data-custom-desk', '1');
      document.body.style.backgroundImage = `url("${prefs.customDeskUrl}")`;
    } else {
      html.removeAttribute('data-custom-desk');
      document.body.style.backgroundImage = '';
    }

    if (calm) {
      html.style.setProperty('--light-x', '0px');
      html.style.setProperty('--light-y', '0px');
    } else {
      html.style.setProperty('--light-x', '3px');
      html.style.setProperty('--light-y', '4px');
    }

    initHooks({
      calm,
      boilFrame: calm ? 0 : window.__dw?.boilFrame ?? 0,
      activeRoute: route.name,
      creationsCount: creations.length,
      scenesCount: scenes.length,
      pinUnlocked,
      deskTheme: prefs.deskTheme,
      fontTheme: prefs.fontTheme,
    });
  }, [calm, prefs, route.name, creations.length, scenes.length, pinUnlocked, forcedMobile]);

  // Passive deviceorientation tilt light (paused & reset to 0px under Calm)
  useEffect(() => {
    if (calm) return;
    const onTilt = (e: DeviceOrientationEvent) => {
      const gx = Math.max(-12, Math.min(12, Math.round((e.gamma ?? 0) * 0.25)));
      const gy = Math.max(-12, Math.min(12, Math.round(((e.beta ?? 35) - 35) * 0.2)));
      document.documentElement.style.setProperty('--light-x', `${gx || 3}px`);
      document.documentElement.style.setProperty('--light-y', `${gy || 4}px`);
    };
    window.addEventListener('deviceorientation', onTilt, { passive: true });
    return () => window.removeEventListener('deviceorientation', onTilt);
  }, [calm]);

  // Hash navigation listener
  useEffect(() => {
    const onHash = () => setRoute(parseHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigate = useCallback(
    (next: AppRoute) => {
      setRoute(next);
      const parts = [next.name, next.param, next.sub].filter(Boolean);
      const nextHash = next.name === 'home' ? '#/' : `#/${parts.join('/')}`;
      if (window.location.hash !== nextHash) {
        window.location.hash = nextHash;
      }
      window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    },
    [calm]
  );

  const speakText = useCallback(
    (text: string) => {
      if (!prefs.voiceReadback || typeof window === 'undefined' || !('speechSynthesis' in window)) {
        return;
      }
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = 0.98;
        window.speechSynthesis.speak(utter);
      } catch {
        // Ignore browser speech restrictions
      }
    },
    [prefs.voiceReadback]
  );

  function handleUpdatePrefs(patch: Partial<StudioPreferences>) {
    setPrefs(prev => {
      const next = { ...prev, ...patch };
      writePreferences(next);
      return next;
    });
  }

  function handleToggleCalm() {
    setCalm(prev => {
      const next = !prev;
      writeCalmPreference(next);
      return next;
    });
  }

  const showBadgeToast = useCallback(
    (badge: CraftBadge) => {
      setBadgeToast(badge);
      speakText(`New Craft Passport badge unlocked: ${badge.title}`);
      window.setTimeout(() => {
        setBadgeToast(prev => (prev?.id === badge.id ? null : prev));
      }, 4500);
    },
    [speakText]
  );

  function bumpActiveProfileStat(stat: keyof MakerStats) {
    setProfiles(prev => {
      const targetId = prev.some(p => p.id === activeProfileId) ? activeProfileId : prev[0]?.id;
      let unlocked: CraftBadge | null = null;
      const next = prev.map(p => {
        if (p.id !== targetId) return p;
        const result = incrementMakerStat(p, stat, 1);
        if (result.newlyUnlocked.length > 0) {
          unlocked = result.newlyUnlocked[0];
        }
        return result.profile;
      });
      writeProfiles(next);
      if (unlocked) {
        const badgeToShow = unlocked;
        window.setTimeout(() => showBadgeToast(badgeToShow), 0);
      }
      return next;
    });
  }

  function handleSelectProfile(id: string) {
    setActiveProfileId(id);
    writeActiveProfileId(id);
  }

  function handleAddProfile(profile: MakerProfile) {
    setProfiles(prev => {
      const next = [...prev, profile].slice(0, 6);
      writeProfiles(next);
      return next;
    });
    setActiveProfileId(profile.id);
    writeActiveProfileId(profile.id);
  }

  function handleDeleteProfile(id: string) {
    if (!pinUnlocked) return;
    setProfiles(prev => {
      if (prev.length <= 1) return prev;
      const next = prev.filter(p => p.id !== id);
      writeProfiles(next);
      if (activeProfileId === id && next[0]) {
        setActiveProfileId(next[0].id);
        writeActiveProfileId(next[0].id);
      }
      return next;
    });
  }

  function handleCompleteDailyChallenge(dateKey: string) {
    setProfiles(prev => {
      const targetId = prev.some(p => p.id === activeProfileId) ? activeProfileId : prev[0]?.id;
      let unlocked: CraftBadge | null = null;
      const next = prev.map(p => {
        if (p.id !== targetId) return p;
        if (p.completedChallengeDates.includes(dateKey)) return p;
        const draft: MakerProfile = {
          ...p,
          completedChallengeDates: [...p.completedChallengeDates, dateKey],
        };
        const evaluated = evaluateEarnedBadges(draft);
        if (evaluated.newlyUnlocked.length > 0) {
          unlocked = evaluated.newlyUnlocked[0];
        }
        return { ...draft, earnedBadgeIds: evaluated.earnedBadgeIds };
      });
      writeProfiles(next);
      if (unlocked) {
        const badgeToShow = unlocked;
        window.setTimeout(() => showBadgeToast(badgeToShow), 0);
      }
      return next;
    });
  }

  function handleCompleteMusicLesson(lessonId: string) {
    setProfiles(prev => {
      const targetId = prev.some(p => p.id === activeProfileId) ? activeProfileId : prev[0]?.id;
      const next = prev.map(p => {
        if (p.id !== targetId) return p;
        const current = p.completedLessonIds ?? [];
        if (current.includes(lessonId)) return p;
        return { ...p, completedLessonIds: [...current, lessonId] };
      });
      writeProfiles(next);
      return next;
    });
  }

  function handleLaunchDailyChallenge(challenge: DailyCraftChallenge) {
    const base = recipeFromSeed(challenge.seed);
    setEditingCreationId(null);
    setActiveCraftRecipe({
      ...base,
      name: challenge.title.slice(0, 26),
      body: challenge.character,
      material: challenge.material,
    });
    setCraftBoxKey(k => k + 1);
    setPassportOpen(false);
    navigate({ name: challenge.recommendedRoute });
  }

  function handleOpenCreationInCraftBox(creation: Creation) {
    const starterFallback = STARTER_CREATIONS.find(s => s.id === creation.id)?.craftRecipe;
    const baseRecipe: CraftRecipe = creation.craftRecipe
      ? {
          ...creation.craftRecipe,
          name: creation.name,
          customMoves:
            creation.customMoves ??
            creation.craftRecipe.customMoves ??
            getDefaultMovesForBody(creation.craftRecipe.body),
        }
      : starterFallback
      ? {
          ...starterFallback,
          name: creation.name,
          customMoves: creation.customMoves ?? starterFallback.customMoves,
        }
      : {
          ...recipeFromSeed(42),
          name: creation.name,
          body: 'frog',
          headgear: 'none',
          accessory: 'none',
          customOverlayUrl: creation.cutout_url,
          customMoves: creation.customMoves ?? getDefaultMovesForBody('frog'),
        };

    setEditingCreationId(creation.id);
    setActiveCraftRecipe(baseRecipe);
    setCraftBoxKey(k => k + 1);
    navigate({ name: 'craftbox' });
  }

  function handleUpdateWhiteLabel(next: WhiteLabelConfig) {
    setWhiteLabelConfig(next);
    writeWhiteLabelConfig(next);
  }

  function handleUpdatePersonalDevice(next: PersonalDeviceConfig) {
    setPersonalDeviceConfig(next);
    writePersonalDeviceConfig(next);
  }

  function handleUpdateSafety(patch: Partial<GrownUpSafetyConfig>) {
    setSafety(prev => {
      const next = { ...prev, ...patch };
      writeSafetyConfig(next);
      return next;
    });
  }

  function handleUpdateCloudConfig(patch: Partial<CloudSyncConfig>) {
    setCloudConfig(prev => {
      const next = { ...prev, ...patch };
      writeCloudSyncConfig(next);
      return next;
    });
  }

  function handleImportCraftPack(pack: CraftPackArchive) {
    if (!safety.allowCraftPackImport) return;
    setCreations(prev => {
      const existingIds = new Set(prev.map(c => c.id));
      const incoming = pack.creations.map(c => ({
        ...c,
        id: existingIds.has(c.id) ? makeHexId() : c.id,
        ownerProfileId: activeProfile.id,
        starter: false,
      }));
      const next = [...incoming, ...prev];
      writeCreations(next);
      return next;
    });
    setScenes(prev => {
      const existingIds = new Set(prev.map(s => s.id));
      const incoming = pack.scenes.map(s => ({
        ...s,
        id: existingIds.has(s.id) ? makeHexId() : s.id,
        ownerProfileId: activeProfile.id,
        starter: false,
      }));
      const next = [...incoming, ...prev];
      writeScenes(next);
      return next;
    });
    if (pack.customAssets.length > 0) {
      setCustomAssets(prev => {
        const existingIds = new Set(prev.map(a => a.id));
        const incoming = pack.customAssets.map(a => ({
          ...a,
          id: existingIds.has(a.id) ? makeHexId() : a.id,
        }));
        const next = [...incoming, ...prev].slice(0, 24);
        writeCustomAssets(next);
        return next;
      });
    }
    bumpActiveProfileStat('packsShared');
  }

  function handleRestoreBackup(backup: FullStudioBackup, mode: 'merge' | 'replace') {
    if (backup.mediaBlobs && backup.mediaBlobs.length > 0) {
      for (const mediaRec of backup.mediaBlobs) {
        void saveMediaRecord(mediaRec).catch(() => {
          // Ignore individual IndexedDB quota errors during media restore
        });
      }
    }

    if (mode === 'replace') {
      const nextCreations = backup.creations.length > 0 ? backup.creations : [...STARTER_CREATIONS];
      const nextScenes = backup.scenes.length > 0 ? backup.scenes : [...STARTER_SCENES];
      setCreations(nextCreations);
      writeCreations(nextCreations);
      setScenes(nextScenes);
      writeScenes(nextScenes);
      setCustomAssets(backup.customAssets);
      writeCustomAssets(backup.customAssets);
      if (backup.profiles.length > 0) {
        setProfiles(backup.profiles);
        writeProfiles(backup.profiles);
        const restoredActiveId = backup.profiles.some(p => p.id === backup.activeProfileId)
          ? backup.activeProfileId
          : backup.profiles[0].id;
        setActiveProfileId(restoredActiveId);
        writeActiveProfileId(restoredActiveId);
      }
      setPrefs(backup.preferences);
      writePreferences(backup.preferences);
      setWhiteLabelConfig(backup.whiteLabelConfig);
      writeWhiteLabelConfig(backup.whiteLabelConfig);
      setSafety(backup.safety);
      writeSafetyConfig(backup.safety);
      setCloudConfig(backup.cloudConfig);
      writeCloudSyncConfig(backup.cloudConfig);
      return;
    }

    // Merge mode
    setCreations(prev => {
      const existing = new Set(prev.map(c => c.id));
      const added = backup.creations.filter(c => !existing.has(c.id));
      const next = [...added, ...prev];
      writeCreations(next);
      return next;
    });
    setScenes(prev => {
      const existing = new Set(prev.map(s => s.id));
      const added = backup.scenes.filter(s => !existing.has(s.id));
      const next = [...added, ...prev];
      writeScenes(next);
      return next;
    });
    setCustomAssets(prev => {
      const existing = new Set(prev.map(a => a.id));
      const added = backup.customAssets.filter(a => !existing.has(a.id));
      const next = [...added, ...prev].slice(0, 24);
      writeCustomAssets(next);
      return next;
    });
    setProfiles(prev => {
      const existing = new Set(prev.map(p => p.id));
      const added = backup.profiles.filter(p => !existing.has(p.id));
      const next = [...prev, ...added].slice(0, 6);
      writeProfiles(next);
      return next;
    });
  }

  function handleCreateCreation(creation: Creation) {
    const tagged: Creation = {
      ...creation,
      ownerProfileId: creation.ownerProfileId ?? activeProfile.id,
    };
    setCreations(prev => {
      const next = [tagged, ...prev];
      writeCreations(next);
      return next;
    });
    bumpActiveProfileStat('creationsCount');
    navigate({ name: 'play', param: tagged.id });
  }

  function upsertCharacterStudioAsset(creation: Creation) {
    if (creation.kind === 'world' || !creation.cutout_url) return;
    const assetId = `char-asset-${creation.id}`;
    const entry: CustomAsset = {
      id: assetId,
      name: creation.name.slice(0, 28),
      category: 'character',
      material: creation.craftRecipe?.material ?? 'mulberry',
      dataUrl: creation.cutout_url,
      createdAt: Date.now(),
    };
    setCustomAssets(prev => {
      const next = [entry, ...prev.filter(a => a.id !== assetId)].slice(0, 28);
      writeCustomAssets(next);
      return next;
    });
  }

  function handleSaveCraftCreation(creation: Creation) {
    const tagged: Creation = {
      ...creation,
      ownerProfileId: creation.ownerProfileId ?? activeProfile.id,
    };
    setCreations(prev => {
      const next = [tagged, ...prev];
      writeCreations(next);
      return next;
    });
    setEditingCreationId(tagged.id);
    upsertCharacterStudioAsset(tagged);
    bumpActiveProfileStat('creationsCount');
  }

  function handleAddCustomAsset(asset: CustomAsset) {
    setCustomAssets(prev => {
      const next = [asset, ...prev].slice(0, 28);
      writeCustomAssets(next);
      return next;
    });
  }

  function handleDeleteCustomAsset(id: string) {
    setCustomAssets(prev => {
      const next = prev.filter(a => a.id !== id);
      writeCustomAssets(next);
      return next;
    });
  }

  function handleUpdateCreation(updated: Creation) {
    setCreations(prev => {
      const next = prev.map(c => (c.id === updated.id ? updated : c));
      writeCreations(next);
      return next;
    });
    upsertCharacterStudioAsset(updated);
  }

  function handleRenameCreation(id: string, name: string) {
    const cleaned = name.trim().slice(0, 28);
    if (!cleaned) return;
    setCreations(prev => {
      const next = prev.map(c => (c.id === id ? { ...c, name: cleaned } : c));
      writeCreations(next);
      return next;
    });
  }

  function handleDuplicateCreation(id: string) {
    setCreations(prev => {
      const found = prev.find(c => c.id === id);
      if (!found) return prev;
      const copy: Creation = {
        ...found,
        id: makeHexId(),
        name: `${found.name.slice(0, 20)} Copy`,
        starter: false,
        ownerProfileId: activeProfile.id,
      };
      const next = [copy, ...prev];
      writeCreations(next);
      return next;
    });
  }

  function handleShelfDeleteCreation(id: string) {
    setCreations(prev => {
      if (prev.length <= 1) return prev;
      const next = prev.filter(c => c.id !== id);
      writeCreations(next);
      return next;
    });
  }

  function handleSaveScene(
    name: string,
    type: Scene['type'],
    data: Record<string, unknown>
  ) {
    const scene: Scene = {
      id: makeHexId(),
      name,
      type,
      created_at: Math.floor(Date.now() / 1000),
      ownerProfileId: activeProfile.id,
      data,
    };
    setScenes(prev => {
      const next = [scene, ...prev];
      writeScenes(next);
      return next;
    });
    if (type === 'diorama') {
      bumpActiveProfileStat('dioramasCount');
    } else if (type === 'book') {
      bumpActiveProfileStat('booksMade');
    }
  }

  function handleRenameScene(id: string, name: string) {
    const cleaned = name.trim().slice(0, 32);
    if (!cleaned) return;
    setScenes(prev => {
      const next = prev.map(s => (s.id === id ? { ...s, name: cleaned } : s));
      writeScenes(next);
      return next;
    });
  }

  function handleDuplicateScene(id: string) {
    setScenes(prev => {
      const found = prev.find(s => s.id === id);
      if (!found) return prev;
      const copy: Scene = {
        ...found,
        id: makeHexId(),
        name: `${found.name.slice(0, 24)} Copy`,
        starter: false,
        created_at: Math.floor(Date.now() / 1000),
        ownerProfileId: activeProfile.id,
      };
      const next = [copy, ...prev];
      writeScenes(next);
      return next;
    });
  }

  function handleShelfDeleteScene(id: string) {
    setScenes(prev => {
      const next = prev.filter(s => s.id !== id);
      writeScenes(next);
      return next;
    });
  }

  function handleDeleteCreation(id: string) {
    if (!pinUnlocked) return;
    setCreations(prev => {
      const next = prev.filter(c => c.id !== id);
      writeCreations(next);
      return next;
    });
  }

  function handleDeleteScene(id: string) {
    if (!pinUnlocked) return;
    setScenes(prev => {
      const next = prev.filter(s => s.id !== id);
      writeScenes(next);
      return next;
    });
  }

  function handleResetStarters() {
    if (!pinUnlocked) return;
    setCreations([...STARTER_CREATIONS]);
    setScenes([...STARTER_SCENES]);
    writeCreations([...STARTER_CREATIONS]);
    writeScenes([...STARTER_SCENES]);
  }

  async function handlePushLocalMacVault(): Promise<string> {
    const mediaBlobs = await listMediaRecords().catch(() => []);
    const snapshot = buildLocalVaultSnapshot({
      calm,
      preferences: prefs,
      profiles,
      creations,
      scenes,
      customAssets,
      mediaBlobs,
      deviceLabel: typeof navigator !== 'undefined' ? navigator.platform || 'Mac Studio' : 'Mac Studio',
    });
    const result = await pushStudioToLocalMacVault(snapshot);
    handleUpdateCloudConfig({ driver: 'local_mac', lastSyncedAt: Date.now() });
    const kb = (result.sizeBytes / 1024).toFixed(1);
    return `Saved ${result.counts.profiles} profiles, ${result.counts.creations} creations, ${result.counts.scenes} scenes, ${result.counts.customAssets} cutouts, and ${result.counts.mediaBlobs} media clips to your Mac disk (${kb} KB).`;
  }

  async function handlePullLocalMacVault(): Promise<string> {
    const snapshot = await pullStudioFromLocalMacVault();
    if (snapshot.preferences) {
      handleUpdatePrefs(snapshot.preferences);
    }
    if (typeof snapshot.calm === 'boolean') {
      setCalm(snapshot.calm);
      writeCalmPreference(snapshot.calm);
    }
    if (snapshot.mediaBlobs && snapshot.mediaBlobs.length > 0) {
      for (const mediaRec of snapshot.mediaBlobs) {
        void saveMediaRecord(mediaRec).catch(() => {
          // Ignore individual IndexedDB quota errors
        });
      }
    }
    if (snapshot.profiles.length > 0) {
      setProfiles(prev => {
        const byId = new Map(prev.map(p => [p.id, p]));
        for (const p of snapshot.profiles) byId.set(p.id, p);
        const next = Array.from(byId.values()).slice(0, 6);
        writeProfiles(next);
        return next;
      });
    }
    if (snapshot.creations.length > 0) {
      setCreations(prev => {
        const existing = new Set(prev.map(c => c.id));
        const added = snapshot.creations.filter(c => !existing.has(c.id));
        const next = [...added, ...prev];
        writeCreations(next);
        return next;
      });
    }
    if (snapshot.scenes.length > 0) {
      setScenes(prev => {
        const existing = new Set(prev.map(s => s.id));
        const added = snapshot.scenes.filter(s => !existing.has(s.id));
        const next = [...added, ...prev];
        writeScenes(next);
        return next;
      });
    }
    if (snapshot.customAssets.length > 0) {
      setCustomAssets(prev => {
        const existing = new Set(prev.map(a => a.id));
        const added = snapshot.customAssets.filter(a => !existing.has(a.id));
        const next = [...added, ...prev].slice(0, 28);
        writeCustomAssets(next);
        return next;
      });
    }
    handleUpdateCloudConfig({ driver: 'local_mac', lastSyncedAt: Date.now() });
    return `Merged ${snapshot.profiles.length} profiles, ${snapshot.creations.length} creations, ${snapshot.scenes.length} scenes, and ${snapshot.customAssets.length} cutouts from your Mac Disk Vault.`;
  }

  function handleLaunchPrompt(prompt: CraftPrompt) {
    const base = recipeFromSeed(prompt.seed);
    const customRecipe: CraftRecipe = {
      ...base,
      name: prompt.title.slice(0, 26),
      body: prompt.character,
      material: prompt.material,
    };
    setActiveCraftRecipe(customRecipe);
    if (prompt.targetRoute === 'books') {
      setActiveBookTemplate(prompt.stationery);
      setActiveBookTitle(prompt.title);
      navigate({ name: 'books' });
    } else if (prompt.targetRoute === 'export') {
      navigate({ name: 'export' });
    } else {
      setCraftBoxKey(k => k + 1);
      navigate({ name: prompt.targetRoute });
    }
  }

  function executeStudioActions(actions: StudioAction[]) {
    for (const act of actions) {
      switch (act.type) {
        case 'navigate':
          navigate({ name: act.route, param: act.param });
          break;
        case 'set_desk':
          handleUpdatePrefs({ deskTheme: act.desk, customDeskUrl: null });
          break;
        case 'set_font':
          handleUpdatePrefs({ fontTheme: act.font });
          break;
        case 'set_font_scale':
          handleUpdatePrefs({ fontScale: act.scale });
          break;
        case 'toggle_calm':
          if (typeof act.enabled === 'boolean') {
            setCalm(act.enabled);
            writeCalmPreference(act.enabled);
          } else {
            handleToggleCalm();
          }
          break;
        case 'open_appearance':
          setAppearanceOpen(act.open);
          break;
        case 'craft_character': {
          const seed = act.randomize
            ? Math.floor(Math.random() * 6400) + 1
            : act.seed ?? activeCraftRecipe?.seed ?? 42;
          const base = recipeFromSeed(seed);
          const next: CraftRecipe = {
            ...base,
            body: act.body ?? base.body,
            material: act.material ?? base.material,
            eyes: act.eyes ?? base.eyes,
            headgear: act.headgear ?? base.headgear,
            accessory: act.accessory ?? base.accessory,
          };
          setActiveCraftRecipe(next);
          setCraftBoxKey(k => k + 1);
          navigate({ name: 'craftbox' });
          break;
        }
        case 'craft_snip':
          navigate({ name: 'craftbox' });
          window.setTimeout(() => {
            if (act.target === 'eye') {
              document.querySelector<HTMLButtonElement>('[data-testid="quick-snip-eye"]')?.click();
            }
          }, 120);
          break;
        case 'craft_repair':
          navigate({ name: 'craftbox' });
          window.setTimeout(() => {
            document.querySelector<HTMLButtonElement>('[data-testid="repair-craft"]')?.click();
          }, 120);
          break;
        case 'select_stationery':
          setActiveBookTemplate(act.templateId);
          navigate({ name: 'books' });
          break;
        case 'set_animation':
          setActiveExportPreset(act.preset);
          navigate({ name: 'export' });
          break;
        case 'trigger_export':
          setPendingAutoExport(act.format);
          navigate({ name: 'export' });
          break;
        case 'diorama_build': {
          const base = activeDiorama?.data ?? createStarterDiorama(act.preset ?? 'alpine_river');
          const nextLayers = [...base.layers];
          if (act.addTerrains?.length) {
            for (const tk of act.addTerrains) {
              nextLayers.push(createTerrainLayer(tk));
            }
          }
          const nextProps = [...base.props];
          if (act.addProps?.length) {
            act.addProps.forEach((pk, idx) => {
              nextProps.push(createDioramaProp(pk, 220 + idx * 140, 175));
            });
          }
          const updated: DioramaSceneData = {
            ...base,
            layers: nextLayers,
            props: nextProps,
            breeze: typeof act.breeze === 'number' ? act.breeze : base.breeze,
            lighting: act.lighting ?? base.lighting,
            weather: act.weather ?? base.weather,
          };
          if (act.weather && act.weather !== 'clear') {
            bumpActiveProfileStat('weatherChanged');
          }
          setActiveDiorama({ name: activeDiorama?.name ?? 'Custom Paper Diorama', data: updated });
          setDioramaKey(k => k + 1);
          navigate({ name: 'diorama' });
          break;
        }
      }
    }
  }

  let screen: React.ReactNode;

  if (route.name === 'craftbox') {
    const editingCreation = editingCreationId
      ? creations.find(c => c.id === editingCreationId) ?? null
      : null;
    screen = (
      <CraftBoxScreen
        key={craftBoxKey}
        initialRecipe={activeCraftRecipe}
        editingCreation={editingCreation}
        customAssets={customAssets}
        allowCamera={safety.allowKidCamera}
        activeProfileId={activeProfile.id}
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => {
          setEditingCreationId(null);
          navigate({ name: 'home' });
        }}
        onSaveCreation={handleSaveCraftCreation}
        onUpdateCreation={handleUpdateCreation}
        onPlayCreation={id => navigate({ name: 'play', param: id })}
        onOpenStoryStage={saved => {
          setFeaturedStageCreationId(saved.id);
          setDioramaKey(k => k + 1);
          navigate({ name: 'stage' });
        }}
        onAddCustomAsset={handleAddCustomAsset}
        onOpenExport={recipe => {
          setActiveCraftRecipe(recipe);
          setExportBookPayload(null);
          navigate({ name: 'export', param: 'media' });
        }}
        onOpenPrintStudio={recipe => {
          setActiveCraftRecipe(recipe);
          setPrintTarget({ mode: 'paper_doll', lessonId: null, score: null });
          navigate({ name: 'export', param: 'print' });
        }}
        onOpenImportHub={() => navigate({ name: 'export', param: 'import' })}
        onScissorCut={() => bumpActiveProfileStat('cutsCount')}
        onCutoutImported={() => bumpActiveProfileStat('cutoutsImported')}
        onAnnounce={speakText}
      />
    );
  } else if (route.name === 'diorama') {
    const found = scenes.find(s => s.id === route.param && s.type === 'diorama') ?? null;
    screen = (
      <DioramaStudioScreen
        key={`${route.param ?? 'live'}-${dioramaKey}`}
        initialScene={found}
        initialDiorama={found ? null : activeDiorama?.data ?? null}
        creations={creations}
        customAssets={customAssets}
        allowCamera={safety.allowKidCamera}
        activeProfileId={activeProfile.id}
        calm={calm}
        isMobileMode={isMobileMode}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onSaveDiorama={(name, data) => {
          setActiveDiorama({ name, data });
          handleSaveScene(name, 'diorama', data as unknown as Record<string, unknown>);
        }}
        onOpenInStoryStage={(name, data) => {
          setActiveDiorama({ name, data });
          navigate({ name: 'stage' });
        }}
        onAddCustomAsset={handleAddCustomAsset}
        onWeatherChanged={() => bumpActiveProfileStat('weatherChanged')}
        onAnnounce={speakText}
      />
    );
  } else if (route.name === 'books') {
    const found = scenes.find(s => s.id === route.param && s.type === 'book') ?? null;
    screen = (
      <StationeryBookScreen
        key={`${route.param ?? 'new'}-${activeBookTemplate ?? ''}`}
        creations={creations}
        customAssets={customAssets}
        initialScene={found}
        initialTemplateId={activeBookTemplate}
        initialTitle={activeBookTitle}
        allowMicrophone={safety.allowKidMicrophone}
        activeProfileId={activeProfile.id}
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onSaveScene={(name, type, data) => handleSaveScene(name, type, data)}
        onOpenExportBook={(title, data) => {
          setExportBookPayload({ title, data });
          navigate({ name: 'export', param: 'media' });
        }}
        onOpenPrintBook={(title, data) => {
          setExportBookPayload({ title, data });
          setPrintTarget({ mode: 'storybook_sheet', lessonId: null, score: null });
          navigate({ name: 'export', param: 'print' });
        }}
        onVoiceoverRecorded={() => bumpActiveProfileStat('voiceoversRecorded')}
      />
    );
  } else if (route.name === 'adventure') {
    screen = (
      <AdventureScreen
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onApplyDeskTheme={deskTheme => handleUpdatePrefs({ deskTheme, customDeskUrl: null })}
        onLaunchCraftRecipe={recipe => {
          setActiveCraftRecipe(recipe);
          setCraftBoxKey(k => k + 1);
          navigate({ name: 'craftbox' });
        }}
        onLaunchStationeryBook={(templateId, title) => {
          setActiveBookTemplate(templateId);
          setActiveBookTitle(title);
          navigate({ name: 'books' });
        }}
        onLaunchExport={(recipe, preset) => {
          setActiveCraftRecipe(recipe);
          setActiveExportPreset(preset);
          navigate({ name: 'export' });
        }}
        onLaunchPrompt={handleLaunchPrompt}
        onAnnounce={speakText}
      />
    );
  } else if (route.name === 'export') {
    const exportInitialTab =
      route.param === 'print' ||
      route.param === 'import' ||
      route.param === 'release' ||
      route.param === 'packs' ||
      route.param === 'devices'
        ? route.param
        : 'media';
    screen = (
      <ExportBenchScreen
        key={`${route.param ?? 'media'}-${printTarget?.mode ?? ''}-${printTarget?.lessonId ?? ''}`}
        creations={creations}
        scenes={scenes}
        customAssets={customAssets}
        profiles={profiles}
        activeProfile={activeProfile}
        prefs={prefs}
        whiteLabelConfig={whiteLabelConfig}
        personalDeviceConfig={personalDeviceConfig}
        safety={safety}
        cloudConfig={cloudConfig}
        initialTab={exportInitialTab}
        initialRecipe={activeCraftRecipe}
        initialPreset={activeExportPreset}
        initialBook={exportBookPayload}
        initialPrintMode={printTarget?.mode}
        initialLessonId={printTarget?.lessonId ?? null}
        initialPrintScore={printTarget?.score ?? null}
        pendingAutoExport={pendingAutoExport}
        onClearAutoExport={() => setPendingAutoExport(null)}
        onUpdateWhiteLabel={handleUpdateWhiteLabel}
        onUpdatePersonalDevice={handleUpdatePersonalDevice}
        onAddCustomAsset={handleAddCustomAsset}
        onAddCreation={handleSaveCraftCreation}
        onImportProjectBook={(title, data) => handleSaveScene(title, 'book', data)}
        onImportCraftPack={handleImportCraftPack}
        onRestoreBackup={handleRestoreBackup}
        onPackShared={() => bumpActiveProfileStat('packsShared')}
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onAnnounce={speakText}
      />
    );
  } else if (route.name === 'ideas') {
    screen = (
      <IdeaBoxScreen
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onNavigate={navigate}
      />
    );
  } else if (route.name === 'sketch') {
    screen = (
      <SketchPadScreen
        key={route.param ?? 'blank'}
        initialStencilId={route.param}
        customAssets={customAssets}
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onCreateCreation={handleCreateCreation}
      />
    );
  } else if (route.name === 'flip') {
    const found = scenes.find(s => s.id === route.param) ?? null;
    screen = (
      <FlipBookScreen
        key={route.param ?? 'new-flip'}
        initialScene={found}
        customAssets={customAssets}
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onSaveScene={(name, type, data) => handleSaveScene(name, type, data)}
      />
    );
  } else if (route.name === 'play') {
    const found = creations.find(c => c.id === route.param) ?? creations[0];
    screen = found ? (
      <PlayStageScreen
        key={found.id}
        creation={found}
        allCreations={creations}
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onUpdateCreation={handleUpdateCreation}
        onEditInCraftBox={handleOpenCreationInCraftBox}
        onRemixWorldToMusic={(pattern, title) => {
          setImportedBeat({ pattern, title });
          setImportedScore(null);
          navigate({ name: 'music', param: 'beats' });
        }}
      />
    ) : null;
  } else if (route.name === 'stage') {
    const found = scenes.find(s => s.id === route.param) ?? null;
    const savedDioramas = scenes.filter(s => s.type === 'diorama');
    const savedMusicScenes = scenes.filter(s => s.type === 'song' || s.type === 'sheet');
    screen = (
      <StoryStageScreen
        key={`${route.param ?? 'new'}-${route.sub ?? ''}-${dioramaKey}`}
        creations={creations}
        customAssets={customAssets}
        savedDioramas={savedDioramas}
        savedMusicScenes={savedMusicScenes}
        initialScene={found}
        initialBackdropId={route.sub}
        initialDiorama={found ? null : activeDiorama?.data ?? null}
        initialFeaturedCreationId={found ? null : featuredStageCreationId}
        allowMicrophone={safety.allowKidMicrophone}
        allowCamera={safety.allowKidCamera}
        activeProfileId={activeProfile.id}
        calm={calm}
        isMobileMode={isMobileMode}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onSaveScene={(name, type, data) => handleSaveScene(name, type, data)}
        onAddCustomAsset={handleAddCustomAsset}
        onOpenDioramaStudio={(name, data) => {
          setActiveDiorama({ name, data });
          setDioramaKey(k => k + 1);
          navigate({ name: 'diorama' });
        }}
        onOpenScreeningRoom={() => setScreeningRoomOpen(true)}
        onOpenImportHub={() => navigate({ name: 'export', param: 'import' })}
        onMovieRecorded={() => bumpActiveProfileStat('moviesRecorded')}
        onVoiceoverRecorded={() => bumpActiveProfileStat('voiceoversRecorded')}
        onWeatherChanged={() => bumpActiveProfileStat('weatherChanged')}
      />
    );
  } else if (route.name === 'soundpaint') {
    screen = (
      <SoundPaintScreen
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
      />
    );
  } else if (route.name === 'band') {
    screen = (
      <CritterBandScreen
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
      />
    );
  } else if (route.name === 'music') {
    const initialTab =
      route.param === 'sheet'
        ? 'sheet'
        : route.param === 'lessons'
        ? 'lessons'
        : 'beats';
    const found = scenes.find(s => s.id === route.sub) ?? null;
    screen = (
      <MusicRoomScreen
        key={`${initialTab}-${route.sub ?? ''}-${importedBeat?.title ?? ''}-${importedScore?.title ?? ''}`}
        initialTab={initialTab}
        initialScene={found}
        importedBeat={importedBeat}
        importedScore={importedScore}
        completedLessonIds={activeProfile.completedLessonIds ?? []}
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => {
          setImportedBeat(null);
          setImportedScore(null);
          navigate({ name: 'home' });
        }}
        onSaveScene={(name, type, data) => handleSaveScene(name, type, data)}
        onCompleteLesson={handleCompleteMusicLesson}
        onPrintLesson={lesson => {
          setPrintTarget({ mode: 'sheet_music', lessonId: lesson.id, score: null });
          navigate({ name: 'export', param: 'print' });
        }}
        onPrintScore={(score, title) => {
          setPrintTarget({ mode: 'sheet_music', lessonId: null, score: { title, score } });
          navigate({ name: 'export', param: 'print' });
        }}
        onAnnounce={speakText}
      />
    );
  } else if (route.name === 'look') {
    screen = (
      <LookingShelfScreen
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onOpenTuneInSongBook={(score, title) => {
          setImportedScore({ score, title });
          setImportedBeat(null);
          navigate({ name: 'music', param: 'sheet' });
        }}
      />
    );
  } else if (route.name === 'quickdraw') {
    screen = (
      <QuickDrawScreen
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
      />
    );
  } else if (route.name === 'origami') {
    const validModels = new Set<OrigamiModelId>(['boat', 'fox', 'crane', 'frog', 'star', 'tulip']);
    const initialModel =
      route.param && validModels.has(route.param as OrigamiModelId)
        ? (route.param as OrigamiModelId)
        : undefined;
    screen = (
      <OrigamiBenchScreen
        key={route.param ?? 'origami-bench'}
        initialModelId={initialModel}
        activeProfileId={activeProfile.id}
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onSaveCreation={handleSaveCraftCreation}
        onSendToDiorama={(propKind, color, label) => {
          const base = activeDiorama?.data ?? createStarterDiorama('alpine_river');
          const injected = createDioramaProp(propKind, 380, 175, {
            color,
            label,
            creased: true,
          });
          setActiveDiorama({
            name: activeDiorama?.name ?? 'Origami Paper Diorama',
            data: { ...base, props: [...base.props, injected] },
          });
          setDioramaKey(k => k + 1);
          navigate({ name: 'diorama' });
        }}
        onOrigamiCompleted={() => bumpActiveProfileStat('origamiFolded')}
        onAnnounce={speakText}
      />
    );
  } else if (route.name === 'stickers') {
    screen = (
      <StickerWorkshopScreen
        customAssets={customAssets}
        calm={calm}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onAddCustomAsset={handleAddCustomAsset}
        onDeleteCustomAsset={handleDeleteCustomAsset}
        onOpenBooks={() => navigate({ name: 'books' })}
        onStickerPressed={() => bumpActiveProfileStat('stickersPressed')}
        onAnnounce={speakText}
      />
    );
  } else if (route.name === 'grownups') {
    screen = (
      <GrownUpsScreen
        creations={creations}
        scenes={scenes}
        profiles={profiles}
        prefs={prefs}
        safety={safety}
        cloudConfig={cloudConfig}
        calm={calm}
        pinUnlocked={pinUnlocked}
        onPushLocalMacVault={handlePushLocalMacVault}
        onPullLocalMacVault={handlePullLocalMacVault}
        onUnlock={() => setPinUnlocked(true)}
        onLock={() => setPinUnlocked(false)}
        onToggleCalm={handleToggleCalm}
        onHome={() => navigate({ name: 'home' })}
        onOpenReleaseKit={() => navigate({ name: 'export', param: 'release' })}
        onOpenDeviceSetup={() => navigate({ name: 'export', param: 'devices' })}
        onUpdateSafety={handleUpdateSafety}
        onUpdateCloudConfig={handleUpdateCloudConfig}
        onDeleteProfile={handleDeleteProfile}
        onDeleteCreation={handleDeleteCreation}
        onDeleteScene={handleDeleteScene}
        onResetStarters={handleResetStarters}
      />
    );
  } else {
    screen = (
      <HomeScreen
        creations={creations}
        scenes={scenes}
        activeProfile={activeProfile}
        profilesCount={profiles.length}
        calm={calm}
        isMobileMode={isMobileMode}
        onToggleCalm={handleToggleCalm}
        onOpenAppearance={() => setAppearanceOpen(true)}
        onOpenPassport={() => setPassportOpen(true)}
        onOpenScreeningRoom={() => setScreeningRoomOpen(true)}
        onRenameCreation={handleRenameCreation}
        onEditCreation={handleOpenCreationInCraftBox}
        onDuplicateCreation={handleDuplicateCreation}
        onDeleteCreation={handleShelfDeleteCreation}
        onRenameScene={handleRenameScene}
        onDuplicateScene={handleDuplicateScene}
        onDeleteScene={handleShelfDeleteScene}
        onLaunchDailyChallenge={handleLaunchDailyChallenge}
        onNavigate={next => {
          if (next.name === 'craftbox') setEditingCreationId(null);
          navigate(next);
        }}
      />
    );
  }

  return (
    <>
      <OfflineIndicator />
      {badgeToast && (
        <div
          data-testid="badge-unlock-toast"
          className="fixed top-20 right-4 z-[95] paper-card paper-border px-4 py-3 max-w-xs"
          style={{
            background: '#fffaf0',
            borderColor: badgeToast.color,
            boxShadow: '4px 6px 0 rgba(43,42,51,0.22)',
          }}
        >
          <div className="text-[11px] font-extrabold uppercase tracking-wider" style={{ color: badgeToast.color }}>
            Craft Passport Badge Unlocked
          </div>
          <div className="font-display font-bold text-base text-[var(--ink)]">{badgeToast.title}</div>
          <div className="text-xs font-bold text-[var(--ink-soft)]">{badgeToast.description}</div>
        </div>
      )}
      {screen}
      <ScreeningRoomModal
        open={screeningRoomOpen}
        calm={calm}
        onClose={() => setScreeningRoomOpen(false)}
        onOpenStoryStage={() => {
          setScreeningRoomOpen(false);
          navigate({ name: 'stage' });
        }}
      />
      <MakerPassportModal
        open={passportOpen}
        profiles={profiles}
        activeProfile={activeProfile}
        calm={calm}
        onClose={() => setPassportOpen(false)}
        onSelectProfile={handleSelectProfile}
        onAddProfile={handleAddProfile}
        onLaunchChallenge={handleLaunchDailyChallenge}
        onCompleteDailyChallenge={handleCompleteDailyChallenge}
      />
      <AppearanceDrawer
        open={appearanceOpen}
        prefs={prefs}
        calm={calm}
        forcedMobile={forcedMobile}
        onToggleForcedMobile={next => {
          setForcedMobile(next);
          if (!next) setMobileVoiceOpen(false);
        }}
        onClose={() => setAppearanceOpen(false)}
        onUpdatePrefs={handleUpdatePrefs}
      />
      <AccessibilityDock
        activeRoute={route.name}
        prefs={prefs}
        isMobileMode={isMobileMode}
        mobileOpen={mobileVoiceOpen}
        onCloseMobile={() => setMobileVoiceOpen(false)}
        onUpdatePrefs={handleUpdatePrefs}
        onExecuteActions={executeStudioActions}
        onSpeak={speakText}
      />
      {isMobileMode && (
        <MobileNavBar
          activeRoute={route.name}
          calm={calm}
          voiceOpen={mobileVoiceOpen}
          forcedMobile={forcedMobile}
          onNavigate={next => {
            setMobileVoiceOpen(false);
            navigate(next);
          }}
          onToggleVoice={() => setMobileVoiceOpen(prev => !prev)}
          onOpenAppearance={() => setAppearanceOpen(true)}
          onToggleCalm={handleToggleCalm}
          onExitPreview={() => {
            setForcedMobile(false);
            setMobileVoiceOpen(false);
          }}
        />
      )}
    </>
  );
}
