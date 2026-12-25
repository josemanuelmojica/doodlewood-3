import React, { useEffect, useMemo, useState } from 'react';
import { CentralImportHubPanel } from '../components/CentralImportHubPanel';
import { CraftPacksBackupPanel } from '../components/CraftPacksBackupPanel';
import { FullAppReleasePanel } from '../components/FullAppReleasePanel';
import { PersonalDeviceCompanionPanel } from '../components/PersonalDeviceCompanionPanel';
import { PrintStudioPanel } from '../components/PrintStudioPanel';
import { TopBar } from '../components/TopBar';
import { craftRecipeToDataUri, recipeFromSeed, renderCraftSvg } from '../core/craftEngine';
import {
  ANIMATION_PRESETS,
  buildAnimatedSvg,
  buildPlayableHtmlShow,
  buildPrintableCraftSheetHtml,
  buildSpriteSheetBundle,
  encodeAnimatedGif,
  getPreset,
} from '../core/exportEngine';
import { audio } from '../core/music';
import { renderSvgToHighResPngBlob } from '../core/printStudioEngine';
import { Pic } from '../data/icons';
import type {
  AnimationPresetId,
  CloudSyncConfig,
  CraftPackArchive,
  CraftRecipe,
  Creation,
  CustomAsset,
  FullStudioBackup,
  GrownUpSafetyConfig,
  MakerProfile,
  PersonalDeviceConfig,
  PrintStudioMode,
  Scene,
  Score,
  StationeryBookData,
  StudioPreferences,
  WhiteLabelConfig,
} from '../types';

export type ExportBenchTab = 'print' | 'import' | 'media' | 'devices' | 'packs' | 'release';

interface ExportBenchScreenProps {
  creations: Creation[];
  scenes: Scene[];
  customAssets: CustomAsset[];
  profiles: MakerProfile[];
  activeProfile: MakerProfile;
  prefs: StudioPreferences;
  whiteLabelConfig: WhiteLabelConfig;
  personalDeviceConfig: PersonalDeviceConfig;
  safety: GrownUpSafetyConfig;
  cloudConfig: CloudSyncConfig;
  initialTab?: ExportBenchTab;
  initialRecipe?: CraftRecipe | null;
  initialPreset?: AnimationPresetId;
  initialBook?: { title: string; data: StationeryBookData } | null;
  initialPrintMode?: PrintStudioMode;
  initialLessonId?: string | null;
  initialPrintScore?: { title: string; score: Score } | null;
  pendingAutoExport?: 'gif' | 'svg' | 'html' | 'spritesheet' | 'printable' | 'json' | 'png' | null;
  onClearAutoExport?: () => void;
  onUpdateWhiteLabel: (next: WhiteLabelConfig) => void;
  onUpdatePersonalDevice: (next: PersonalDeviceConfig) => void;
  onAddCustomAsset: (asset: CustomAsset) => void;
  onAddCreation: (creation: Creation) => void;
  onImportProjectBook?: (title: string, data: Record<string, unknown>) => void;
  onImportCraftPack: (pack: CraftPackArchive) => void;
  onRestoreBackup: (backup: FullStudioBackup, mode: 'merge' | 'replace') => void;
  onPackShared?: () => void;
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onAnnounce?: (text: string) => void;
}

export function ExportBenchScreen({
  creations,
  scenes,
  customAssets,
  profiles,
  activeProfile,
  prefs,
  whiteLabelConfig,
  personalDeviceConfig,
  safety,
  cloudConfig,
  initialTab = 'media',
  initialRecipe,
  initialPreset,
  initialBook,
  initialPrintMode,
  initialLessonId,
  initialPrintScore,
  pendingAutoExport,
  onClearAutoExport,
  onUpdateWhiteLabel,
  onUpdatePersonalDevice,
  onAddCustomAsset,
  onAddCreation,
  onImportProjectBook,
  onImportCraftPack,
  onRestoreBackup,
  onPackShared,
  calm,
  onToggleCalm,
  onHome,
  onAnnounce,
}: ExportBenchScreenProps) {
  const [benchTab, setBenchTab] = useState<ExportBenchTab>(initialTab);
  const [recipe, setRecipe] = useState<CraftRecipe>(() => initialRecipe ?? recipeFromSeed(42));
  const [presetId, setPresetId] = useState<AnimationPresetId>(initialPreset ?? 'hop');
  const [fps, setFps] = useState<3 | 8 | 12>(8);
  const [playing, setPlaying] = useState(!calm);
  const [frameIdx, setFrameIdx] = useState(0);
  const [exportTitle, setExportTitle] = useState(initialBook?.title ?? recipe.name);
  const [pngScale, setPngScale] = useState<512 | 1024 | 2048>(1024);
  const [pngTransparent, setPngTransparent] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busyFormat, setBusyFormat] = useState<string | null>(null);

  const activePreset = useMemo(() => getPreset(presetId), [presetId]);
  const activeFrame = activePreset.frames[frameIdx % activePreset.frames.length];
  const previewUri = useMemo(() => craftRecipeToDataUri(recipe), [recipe]);

  useEffect(() => {
    setBenchTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialRecipe) {
      setRecipe(initialRecipe);
      setExportTitle(initialBook?.title ?? initialRecipe.name);
    }
  }, [initialRecipe, initialBook]);

  useEffect(() => {
    if (initialPreset) {
      setPresetId(initialPreset);
    }
  }, [initialPreset]);

  useEffect(() => {
    if (calm || !playing) return;
    const ms = Math.max(60, Math.round(1000 / fps));
    const id = window.setInterval(() => {
      setFrameIdx(prev => (prev + 1) % activePreset.frames.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [calm, playing, fps, activePreset.frames.length]);

  useEffect(() => {
    if (pendingAutoExport) {
      setBenchTab('media');
      void runExport(pendingAutoExport);
      onClearAutoExport?.();
    }
  }, [pendingAutoExport]);

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function runExport(
    format: 'png' | 'gif' | 'svg' | 'html' | 'spritesheet' | 'printable' | 'json'
  ) {
    setBusyFormat(format);
    setStatusMessage(null);
    const safeSlug = (exportTitle || recipe.name).toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'doodlewood';

    try {
      if (format === 'png') {
        const svgMarkup = renderCraftSvg(recipe);
        const pngBlob = await renderSvgToHighResPngBlob(
          svgMarkup,
          pngScale,
          pngTransparent ? null : '#fffaf0'
        );
        const suffix = pngTransparent ? 'transparent' : 'card';
        const filename = `${safeSlug}-${pngScale}px-${suffix}.png`;
        downloadBlob(pngBlob, filename);
        const msg = `Downloaded ${filename} (${pngScale}px high-res PNG, rendered locally offline).`;
        setStatusMessage(msg);
        audio.playTone(659.25, 'chime', 0.22);
        onAnnounce?.(msg);
        return;
      }

      if (format === 'json') {
        const bundle = {
          app: 'Doodlewood Craft Box Studio',
          exportedAt: new Date().toISOString(),
          title: exportTitle,
          recipe,
          animation: { preset: presetId, fps },
          book: initialBook?.data ?? null,
          shelfCount: creations.length,
          scenesCount: scenes.length,
        };
        downloadBlob(
          new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' }),
          `${safeSlug}-project.json`
        );
        const msg = 'Exported portable JSON studio project bundle (re-import anytime in Import Hub).';
        setStatusMessage(msg);
        audio.playTone(587.33, 'chime', 0.22);
        onAnnounce?.(msg);
        return;
      }

      if (format === 'spritesheet') {
        const data = buildSpriteSheetBundle(recipe, presetId, fps);
        downloadBlob(new Blob([data.spriteSvg], { type: 'image/svg+xml' }), `${safeSlug}-spritesheet.svg`);
        downloadBlob(
          new Blob([JSON.stringify(data.manifest, null, 2)], { type: 'application/json' }),
          `${safeSlug}-keyframes.json`
        );
        const msg = 'Downloaded 8-frame Sprite Sheet SVG plus Keyframe JSON manifest locally.';
        setStatusMessage(msg);
        audio.playTone(587.33, 'chime', 0.22);
        onAnnounce?.(msg);
        return;
      }

      if (format === 'gif') {
        const bytes = encodeAnimatedGif(recipe, presetId, fps);
        const arrayBuf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
        const filename = `${safeSlug}-${presetId}.gif`;
        downloadBlob(new Blob([arrayBuf], { type: 'image/gif' }), filename);
        const msg = `Downloaded ${filename} (looping binary GIF89a rendered offline on your device).`;
        setStatusMessage(msg);
        audio.playTone(587.33, 'chime', 0.22);
        onAnnounce?.(msg);
        return;
      }

      if (format === 'svg') {
        const svg = buildAnimatedSvg(recipe, presetId, fps);
        const filename = `${safeSlug}-${presetId}.svg`;
        downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), filename);
        const msg = `Downloaded ${filename} (textured animated vector SVG).`;
        setStatusMessage(msg);
        audio.playTone(587.33, 'chime', 0.22);
        onAnnounce?.(msg);
        return;
      }

      if (format === 'html') {
        const html = buildPlayableHtmlShow(exportTitle, recipe, presetId, fps, initialBook?.data ?? null);
        const filename = `${safeSlug}-playable.html`;
        downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), filename);
        const msg = `Downloaded ${filename} (standalone offline playable web show).`;
        setStatusMessage(msg);
        audio.playTone(587.33, 'chime', 0.22);
        onAnnounce?.(msg);
        return;
      }

      if (format === 'printable') {
        const html = buildPrintableCraftSheetHtml(exportTitle, recipe, initialBook?.data ?? null);
        const filename = `${safeSlug}-printable-craft.html`;
        downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), filename);
        const msg = `Downloaded ${filename} (printable paper doll cutout sheet).`;
        setStatusMessage(msg);
        audio.playTone(587.33, 'chime', 0.22);
        onAnnounce?.(msg);
      }
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Export could not complete.');
    } finally {
      setBusyFormat(null);
    }
  }

  return (
    <main className="dw-desk-shell" data-testid="export-bench-screen">
      <TopBar
        title="Print, Import & Export Bench"
        icon="export"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
      />

      {/* 6-Mode Studio Export, Print & Import Navigation */}
      <div
        role="tablist"
        aria-label="Export bench sections"
        className="mb-4 sm:mb-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 rounded-2xl border-2 border-[#2b2a33]/18 bg-[#eadfc9] p-1.5"
      >
        {(
          [
            ['print', 'Print Studio', 'Music sheets, dolls & PDF'],
            ['import', 'Import Hub', 'Photos, SVG, Audio & JSON'],
            ['media', 'Animate & PNG', 'High-res PNG, GIF & SVG'],
            ['devices', 'iPhone & iPad', 'Tailscale, Cloud & Xcode'],
            ['packs', 'Craft Packs', 'Backups & Media Vault'],
            ['release', 'Full-App Release', 'iOS, Android & Desktop'],
          ] as const
        ).map(([tabKey, label, sub]) => (
          <button
            key={tabKey}
            type="button"
            role="tab"
            aria-selected={benchTab === tabKey}
            data-testid={`export-tab-${tabKey}`}
            onClick={() => {
              audio.playPaperTap(calm);
              setBenchTab(tabKey);
            }}
            className={`min-h-[48px] rounded-xl px-3 py-2 text-left transition-colors min-w-0 ${
              benchTab === tabKey
                ? 'bg-[#2b2a33] text-[#fffaf0]'
                : 'bg-[#fffaf0]/80 text-[#2b2a33] hover:bg-[#fffaf0]'
            }`}
          >
            <div className="text-xs sm:text-sm font-bold truncate">{label}</div>
            <div className={`text-[11px] truncate ${benchTab === tabKey ? 'text-[#f7f1e1]/80' : 'text-[#5d5560]'}`}>
              {sub}
            </div>
          </button>
        ))}
      </div>

      {benchTab === 'print' && (
        <PrintStudioPanel
          creations={creations}
          scenes={scenes}
          activeProfileName={activeProfile.name}
          initialMode={initialPrintMode}
          initialLessonId={initialLessonId}
          initialScore={initialPrintScore}
          initialRecipe={recipe}
          initialBook={initialBook}
          calm={calm}
          onAnnounce={onAnnounce}
        />
      )}

      {benchTab === 'import' && (
        <CentralImportHubPanel
          activeProfileId={activeProfile.id}
          safety={safety}
          calm={calm}
          onAddCustomAsset={onAddCustomAsset}
          onAddCreation={onAddCreation}
          onImportCraftPack={onImportCraftPack}
          onRestoreBackup={onRestoreBackup}
          onImportProjectBook={onImportProjectBook}
          onAnnounce={onAnnounce}
        />
      )}

      {benchTab === 'devices' && (
        <PersonalDeviceCompanionPanel
          config={personalDeviceConfig}
          whiteLabelConfig={whiteLabelConfig}
          calm={calm}
          onUpdateConfig={onUpdatePersonalDevice}
          onAnnounce={onAnnounce}
        />
      )}

      {benchTab === 'release' && (
        <FullAppReleasePanel
          config={whiteLabelConfig}
          personalDeviceConfig={personalDeviceConfig}
          calm={calm}
          onUpdateConfig={onUpdateWhiteLabel}
          onAnnounce={onAnnounce}
        />
      )}

      {benchTab === 'packs' && (
        <CraftPacksBackupPanel
          creations={creations}
          scenes={scenes}
          customAssets={customAssets}
          profiles={profiles}
          activeProfile={activeProfile}
          prefs={prefs}
          whiteLabelConfig={whiteLabelConfig}
          safety={safety}
          cloudConfig={cloudConfig}
          calm={calm}
          onImportCraftPack={onImportCraftPack}
          onRestoreBackup={onRestoreBackup}
          onPackShared={onPackShared}
          onAnnounce={onAnnounce}
        />
      )}

      {benchTab === 'media' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Live Stop-Motion Preview Stage */}
          <section className="lg:col-span-7 dw-dotted-sheet p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="m-0 text-xl font-bold text-[#2b2a33]">
                  {activePreset.label} Preview
                </h2>
                <p className="m-0 text-xs text-[#5d5560] tabular-nums">
                  {activePreset.description} · Frame {(frameIdx % activePreset.frames.length) + 1} of {activePreset.frames.length} · {fps} fps
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPlaying(p => !p)}
                  className={`dw-btn min-h-[38px] py-1 px-3 text-xs ${
                    playing && !calm ? 'dw-btn-sun' : 'dw-btn-leaf'
                  }`}
                >
                  <Pic name={playing && !calm ? 'stop' : 'play'} size={16} />
                  <span>{playing && !calm ? 'Pause' : 'Play'}</span>
                </button>
                {([3, 8, 12] as const).map(rate => (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setFps(rate)}
                    className={`dw-btn min-h-[38px] py-1 px-2.5 text-xs tabular-nums ${
                      fps === rate ? 'dw-btn-sky' : ''
                    }`}
                  >
                    {rate} fps
                  </button>
                ))}
              </div>
            </div>

            {/* Saved Studio Characters Picker */}
            {creations.some(c => c.craftRecipe) && (
              <div className="mb-4" data-testid="export-character-picker">
                <div className="text-xs font-bold text-[#5d5560] mb-1.5">
                  Pick a Saved Studio Character to Export
                </div>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {creations
                    .filter(c => c.kind !== 'world' && c.craftRecipe)
                    .slice(0, 12)
                    .map(cr => {
                      const active = recipe.name === cr.name && recipe.seed === cr.craftRecipe!.seed;
                      return (
                        <button
                          key={cr.id}
                          type="button"
                          data-testid={`export-pick-char-${cr.id}`}
                          onClick={() => {
                            setRecipe(cr.craftRecipe!);
                            setExportTitle(cr.name);
                            audio.playPaperTap(calm);
                          }}
                          className={`shrink-0 flex items-center gap-2 rounded-xl border-2 px-2.5 py-1.5 text-left transition-colors ${
                            active
                              ? 'border-[#3f9b5f] bg-[#d6f0c2] text-[#2b2a33]'
                              : 'border-[#2b2a33]/16 bg-[#fffaf0] text-[#2b2a33] hover:bg-[#f7f1e1]'
                          }`}
                        >
                          <img
                            src={cr.cutout_url}
                            alt={cr.name}
                            className="h-9 w-9 object-contain"
                          />
                          <span className="text-xs font-bold whitespace-nowrap">{cr.name}</span>
                        </button>
                      );
                    })}
                </div>
              </div>
            )}

            <div className="relative flex h-80 items-center justify-center rounded-2xl border-4 border-[#a9835a] bg-[#fffaf0] overflow-hidden">
              <div
                style={{
                  transform: calm
                    ? 'none'
                    : `translate(${activeFrame.tx}px, ${activeFrame.ty}px) rotate(${activeFrame.rot}deg) scale(${activeFrame.sx}, ${activeFrame.sy})`,
                }}
                className="h-56 w-56"
              >
                <img
                  src={previewUri}
                  alt={recipe.name}
                  className="h-full w-full object-contain"
                />
              </div>
            </div>

            {/* 7 Choreography Presets */}
            <div className="mt-4">
              <div className="text-xs font-bold text-[#5d5560] mb-2">
                Stop-Motion Choreography Presets (7)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {ANIMATION_PRESETS.map(p => (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`preset-${p.id}`}
                    onClick={() => {
                      setPresetId(p.id);
                      setFps(p.defaultFps);
                      setFrameIdx(0);
                      audio.playPaperTap(calm);
                    }}
                    className={`rounded-xl border-2 p-2.5 text-left ${
                      presetId === p.id
                        ? 'border-[#3f9b5f] bg-[#d6f0c2]'
                        : 'border-[#2b2a33]/15 bg-[#fffaf0]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#2b2a33]">{p.label}</div>
                    <div className="text-[11px] text-[#5d5560] tabular-nums">{p.defaultFps} fps</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Quick Character Switcher */}
            <div className="mt-4 pt-4 border-t-2 border-dashed border-[#2b2a33]/15">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <span className="text-xs font-bold text-[#5d5560]">Pick a Starter Character or Open Print Studio</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      audio.playPaperTap(calm);
                      setBenchTab('print');
                    }}
                    className="dw-btn dw-btn-sky min-h-[34px] py-1 px-2.5 text-xs whitespace-nowrap"
                  >
                    <Pic name="print" size={14} />
                    <span>Customize Print Sheet</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = recipeFromSeed(Math.floor(Math.random() * 6400) + 1);
                      setRecipe(next);
                      setExportTitle(next.name);
                    }}
                    className="dw-btn min-h-[34px] py-1 px-2.5 text-xs whitespace-nowrap"
                  >
                    <Pic name="dice" size={14} />
                    <span>Randomize</span>
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {[42, 108, 317, 905, 2048].map(seed => {
                  const sample = recipeFromSeed(seed);
                  return (
                    <button
                      key={seed}
                      type="button"
                      onClick={() => {
                        setRecipe(sample);
                        setExportTitle(sample.name);
                      }}
                      className={`rounded-xl border-2 px-2.5 py-1.5 text-xs font-bold bg-[#fffaf0] ${
                        recipe.seed === seed ? 'border-[#3f9b5f]' : 'border-[#2b2a33]/15'
                      }`}
                    >
                      {sample.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* RIGHT: 100% Offline Local Export Cards (PNG, GIF, SVG, HTML, Sprites, Printable, JSON) */}
          <aside className="lg:col-span-5 dw-dotted-sheet p-5 space-y-4">
            <div>
              <h2 className="m-0 text-xl font-bold text-[#2b2a33]">
                100% Offline Studio Exports (7 Formats)
              </h2>
              <p className="m-0 mt-1 text-xs text-[#5d5560]">
                Built right in your browser — works identically on Mac, iPhone, iPad, Cloudflare Pages, and offline Home Screen apps with zero server dependency.
              </p>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#5d5560] mb-1">Export Title</label>
              <input
                type="text"
                value={exportTitle}
                onChange={e => setExportTitle(e.target.value)}
                className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33]"
              />
            </div>

            {statusMessage && (
              <div
                data-testid="export-status"
                className="rounded-xl border-2 border-[#3f9b5f] bg-[#d6f0c2] p-3 text-xs font-bold text-[#2b2a33]"
              >
                {statusMessage}
              </div>
            )}

            {/* High-Res PNG Studio Card */}
            <div className="rounded-xl border-2 border-[#3f9b5f]/40 bg-[#f0faeb] p-3.5 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm font-bold text-[#2b2a33]">High-Res Character PNG (.png)</div>
                  <div className="text-xs text-[#5d5560]">
                    Crisp sticker or poster PNG at 1×, 2×, or 4× resolution.
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="export-png"
                  disabled={busyFormat !== null}
                  onClick={() => void runExport('png')}
                  className="dw-btn dw-btn-leaf min-h-[38px] py-1.5 px-3 text-xs shrink-0 whitespace-nowrap"
                >
                  {busyFormat === 'png' ? 'Rendering...' : 'Download PNG'}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {([
                  [512, '1× (512px)'],
                  [1024, '2× (1024px)'],
                  [2048, '4× (2048px)'],
                ] as const).map(([px, label]) => (
                  <button
                    key={px}
                    type="button"
                    onClick={() => setPngScale(px)}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-bold tabular-nums ${
                      pngScale === px
                        ? 'border-[#2b2a33] bg-[#2b2a33] text-[#fffaf0]'
                        : 'border-[#2b2a33]/20 bg-[#fffaf0] text-[#2b2a33]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPngTransparent(v => !v)}
                  className="rounded-lg border border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-1 text-[11px] font-bold text-[#2b2a33]"
                >
                  {pngTransparent ? 'Transparent BG' : 'Cream Paper BG'}
                </button>
              </div>
            </div>

            <div className="space-y-2.5">
              {(
                [
                  {
                    format: 'gif',
                    title: 'Animated GIF (.gif)',
                    desc: 'Looping binary GIF89a animation ready to share anywhere.',
                    tone: 'dw-btn-leaf',
                  },
                  {
                    format: 'svg',
                    title: 'Animated Cut-Paper SVG (.svg)',
                    desc: 'Resolution-independent textured vector animation with embedded paper filters.',
                    tone: 'dw-btn-sky',
                  },
                  {
                    format: 'html',
                    title: 'Standalone Playable Show (.html)',
                    desc: 'Single offline web file with Play/Pause controls and stationery pages.',
                    tone: 'dw-btn-sun',
                  },
                  {
                    format: 'spritesheet',
                    title: 'Sprite Sheet + Keyframes (.svg + .json)',
                    desc: '8-frame horizontal strip plus coordinate JSON for game engines.',
                    tone: '',
                  },
                  {
                    format: 'printable',
                    title: 'Quick Paper Doll Sheet (.html)',
                    desc: 'Instant dashed scissor cut sheet (use Print Studio for Paper Size & Ink-Saver).',
                    tone: '',
                  },
                  {
                    format: 'json',
                    title: 'Portable Studio Project (.json)',
                    desc: 'Re-importable character recipe, animation, and book file.',
                    tone: '',
                  },
                ] as const
              ).map(item => (
                <div
                  key={item.format}
                  className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#2b2a33]">{item.title}</div>
                    <div className="text-xs text-[#5d5560]">{item.desc}</div>
                  </div>
                  <button
                    type="button"
                    data-testid={`export-${item.format}`}
                    disabled={busyFormat !== null}
                    onClick={() => void runExport(item.format)}
                    className={`dw-btn min-h-[38px] py-1.5 px-3 text-xs shrink-0 ${item.tone}`}
                  >
                    {busyFormat === item.format ? 'Building...' : 'Download'}
                  </button>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}
    </main>
  );
}
