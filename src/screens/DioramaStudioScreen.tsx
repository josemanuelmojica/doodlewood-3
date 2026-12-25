import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DioramaStageCanvas } from '../components/DioramaStageCanvas';
import { PhotoCutoutModal } from '../components/PhotoCutoutModal';
import { TopBar } from '../components/TopBar';
import {
  DIORAMA_GLUES,
  DIORAMA_LIGHTING,
  DIORAMA_PROP_CATALOG,
  DIORAMA_SKIES,
  DIORAMA_TERRAIN_CATALOG,
  DIORAMA_TOOLS,
  DIORAMA_WEATHER_MODES,
  applyGlueToProp,
  applyToolToProp,
  createDioramaProp,
  createStarterDiorama,
  createTerrainLayer,
  pokeSkyPinhole,
  propTemplatePreviewUri,
  stepDioramaPhysics,
} from '../core/dioramaEngine';
import { audio } from '../core/music';
import { SEASONAL_SHADOWBOX_PACKS } from '../core/seasonalPacks';
import { CRAFT_MATERIALS } from '../core/textures';
import { Pic } from '../data/icons';
import { useUndoHistory } from '../hooks/useUndoHistory';
import type {
  CraftMaterialId,
  CustomAsset,
  DioramaDebris,
  DioramaGlueId,
  DioramaProp,
  DioramaPropKind,
  DioramaSceneData,
  DioramaTerrainKind,
  DioramaToolId,
  Scene,
} from '../types';

interface DioramaStudioScreenProps {
  initialScene?: Scene | null;
  initialDiorama?: DioramaSceneData | null;
  creations?: import('../types').Creation[];
  customAssets?: CustomAsset[];
  allowCamera?: boolean;
  activeProfileId?: string;
  calm: boolean;
  isMobileMode?: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onSaveDiorama: (name: string, data: DioramaSceneData) => void;
  onOpenInStoryStage: (name: string, data: DioramaSceneData) => void;
  onAddCustomAsset?: (asset: CustomAsset) => void;
  onWeatherChanged?: () => void;
  onAnnounce?: (text: string) => void;
}

export function DioramaStudioScreen({
  initialScene,
  initialDiorama,
  creations = [],
  customAssets = [],
  allowCamera = true,
  activeProfileId,
  calm,
  isMobileMode = false,
  onToggleCalm,
  onHome,
  onSaveDiorama,
  onOpenInStoryStage,
  onAddCustomAsset,
  onWeatherChanged,
  onAnnounce,
}: DioramaStudioScreenProps) {
  const [title, setTitle] = useState(initialScene?.name ?? 'Alpine Paper River Box');
  const sceneHistory = useUndoHistory<DioramaSceneData>(() => {
    if (initialDiorama) return initialDiorama;
    if (initialScene?.type === 'diorama' && initialScene.data) {
      return initialScene.data as unknown as DioramaSceneData;
    }
    return createStarterDiorama('alpine_river');
  });
  const scene = sceneHistory.state;
  const setScene = sceneHistory.setWithHistory;
  const setSceneSilent = sceneHistory.setSilent;

  const [photoCutoutOpen, setPhotoCutoutOpen] = useState(false);
  const [debris, setDebris] = useState<DioramaDebris[]>([]);
  const debrisRef = useRef<DioramaDebris[]>([]);
  debrisRef.current = debris;
  const [activeTab, setActiveTab] = useState<'backdrop' | 'props' | 'tools'>('backdrop');
  const [mobileBenchOpen, setMobileBenchOpen] = useState(false);
  const [propCategory, setPropCategory] = useState<'all' | 'woodland' | 'water' | 'village' | 'sky'>('all');
  const [activeTool, setActiveTool] = useState<DioramaToolId>('move');
  const [activeGlue, setActiveGlue] = useState<DioramaGlueId | null>(null);
  const [selectedPropId, setSelectedPropId] = useState<string | null>(null);
  const [wavePhase, setWavePhase] = useState(0);
  const [physicsLog, setPhysicsLog] = useState<string>(
    'Layer mountains, fuzzy felt hills, and rippling water, then use Craft Tools & Glues to attach or test live physics.'
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const selectedProp = useMemo(
    () => scene.props.find(p => p.id === selectedPropId) ?? null,
    [scene.props, selectedPropId]
  );

  // Sync if a natural-language command or Story Stage handoff injects a diorama
  useEffect(() => {
    if (initialDiorama) {
      setScene(initialDiorama);
    }
  }, [initialDiorama]);

  // Live tabletop physics loop (water buoyancy, gravity, wind sway, pendulum yarn, wet glue crumb sticking)
  useEffect(() => {
    if (calm) return;
    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      const t = frame * 0.04;
      setWavePhase(t);
      setSceneSilent(prevScene => {
        const stepped = stepDioramaPhysics(prevScene, debrisRef.current, t);
        if (stepped.debris !== debrisRef.current) {
          debrisRef.current = stepped.debris;
          setDebris(stepped.debris);
        }
        return { ...prevScene, props: stepped.props };
      });
    }, 65);
    return () => window.clearInterval(id);
  }, [calm, setSceneSilent]);

  function announce(msg: string) {
    setPhysicsLog(msg);
    onAnnounce?.(msg);
  }

  function addTerrain(kind: DioramaTerrainKind) {
    audio.playPaperTap(calm);
    const layer = createTerrainLayer(kind);
    setScene(prev => ({ ...prev, layers: [...prev.layers, layer] }));
    announce(`Added ${layer.label} layer on the ${layer.plane} shadowbox plane.`);
  }

  function removeLayer(id: string) {
    audio.playPaperTap(calm);
    setScene(prev => ({ ...prev, layers: prev.layers.filter(l => l.id !== id) }));
  }

  function updateLayer(id: string, patch: Partial<DioramaSceneData['layers'][number]>) {
    setScene(prev => ({
      ...prev,
      layers: prev.layers.map(l => (l.id === id ? { ...l, ...patch } : l)),
    }));
  }

  function addProp(kind: DioramaPropKind) {
    audio.playPaperTap(calm);
    const x = 180 + ((scene.props.length * 107) % 420);
    const y = kind === 'yarn_cloud' || kind === 'paper_sun' || kind === 'crescent_moon' || kind === 'glowing_lantern'
      ? 95
      : 160;
    const prop = createDioramaProp(kind, x, y);
    setScene(prev => ({ ...prev, props: [...prev.props, prop] }));
    setSelectedPropId(prop.id);
    setActiveTool('move');
    setActiveGlue(null);
    announce(
      prop.glue === 'none'
        ? `Dropped ${prop.label} onto the stage. Watch gravity and water buoyancy react!`
        : `Placed ${prop.label} using ${prop.glue.replace('_', ' ')}.`
    );
  }

  function addCustomAssetProp(asset: CustomAsset) {
    audio.playPaperTap(calm);
    const x = 195 + ((scene.props.length * 103) % 400);
    const y = 175;
    const base = createDioramaProp('felt_toadstool', x, y, {
      label: asset.name,
      material: asset.material,
      glue: 'washi_tape',
    });
    const customProp: DioramaProp = {
      ...base,
      customImageUrl: asset.dataUrl,
      resting: true,
    };
    setScene(prev => ({ ...prev, props: [...prev.props, customProp] }));
    setSelectedPropId(customProp.id);
    setActiveTool('move');
    setActiveGlue(null);
    announce(`Placed your custom cutout "${asset.name}" into the shadowbox.`);
  }

  function addCharacterCreationProp(cr: import('../types').Creation) {
    audio.playPaperTap(calm);
    const x = 180 + ((scene.props.length * 95) % 420);
    const y = 245;
    const base = createDioramaProp('cardboard_cottage', x, y, {
      label: cr.name,
      material: cr.craftRecipe?.material ?? 'mulberry',
      glue: 'washi_tape',
    });
    const charProp: DioramaProp = {
      ...base,
      customImageUrl: cr.cutout_url,
      resting: true,
    };
    setScene(prev => ({ ...prev, props: [...prev.props, charProp] }));
    setSelectedPropId(charProp.id);
    setActiveTool('move');
    setActiveGlue(null);
    announce(`Placed your saved character "${cr.name}" into the shadowbox.`);
  }

  function updateProp(id: string, patch: Partial<DioramaProp>) {
    setScene(prev => ({
      ...prev,
      props: prev.props.map(p => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }

  function handleMoveProp(id: string, x: number, y: number) {
    setSceneSilent(prev => ({
      ...prev,
      props: prev.props.map(p =>
        p.id === id
          ? {
              ...p,
              x,
              y,
              anchorX: p.glue === 'yarn_hanger' ? x : p.anchorX,
              vx: 0,
              vy: 0,
              resting: p.glue !== 'none',
            }
          : p
      ),
    }));
  }

  function handlePropInteract(prop: DioramaProp) {
    if (activeGlue !== null) {
      audio.playPaperTap(calm);
      const res = applyGlueToProp(prop, activeGlue);
      updateProp(prop.id, res.prop);
      announce(res.message);
      return;
    }

    if (activeTool !== 'move' && activeTool !== 'pin_punch') {
      audio.playTone(activeTool === 'scissors' ? 520 : 390, 'pluck', 0.12);
      const res = applyToolToProp(prop, activeTool, Date.now());
      updateProp(prop.id, res.prop);
      if (res.debris.length > 0) {
        setDebris(prev => [...prev.slice(-30), ...res.debris]);
      }
      if (res.message) announce(res.message);
    }
  }

  function handleStageClick(x: number, y: number) {
    if (activeTool === 'pin_punch') {
      audio.playTone(740, 'chime', 0.14);
      const hole = pokeSkyPinhole(x, y);
      setScene(prev => ({ ...prev, pinholes: [...prev.pinholes.slice(-36), hole] }));
      announce('Poked a glowing backlit pinhole star into the shadowbox sky.');
    } else {
      setSelectedPropId(null);
    }
  }

  function handleSave() {
    const cleanTitle = title.trim() || 'My Paper Diorama';
    onSaveDiorama(cleanTitle, scene);
    setSavedNotice(true);
    audio.playTone(587.33, 'chime', 0.24);
    announce(`Saved "${cleanTitle}" to your studio shelf. It is now available in Story Stage and Books.`);
    window.setTimeout(() => setSavedNotice(false), 1800);
  }

  const visibleProps = useMemo(
    () =>
      propCategory === 'all'
        ? DIORAMA_PROP_CATALOG
        : DIORAMA_PROP_CATALOG.filter(p => p.category === propCategory),
    [propCategory]
  );

  return (
    <main className="dw-desk-shell" data-testid="diorama-studio-screen">
      <TopBar
        title="Diorama & Backdrop Studio"
        icon="stage"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              aria-label="Diorama title"
              value={title}
              maxLength={32}
              onChange={e => setTitle(e.target.value)}
              className="rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-1.5 text-sm font-bold text-[#2b2a33] w-40 sm:w-48"
            />
            <button
              type="button"
              data-testid="diorama-undo-btn"
              disabled={!sceneHistory.canUndo}
              onClick={() => {
                audio.playPaperTap(calm);
                sceneHistory.undo();
              }}
              aria-label="Undo diorama change"
              className="dw-btn min-h-[38px] py-1 px-2.5 text-xs"
            >
              <Pic name="undo" size={16} />
              <span>Undo</span>
            </button>
            <button
              type="button"
              data-testid="diorama-redo-btn"
              disabled={!sceneHistory.canRedo}
              onClick={() => {
                audio.playPaperTap(calm);
                sceneHistory.redo();
              }}
              aria-label="Redo diorama change"
              className="dw-btn min-h-[38px] py-1 px-2.5 text-xs"
            >
              <span>Redo</span>
            </button>
            <button
              type="button"
              data-testid="diorama-send-stage"
              onClick={() => onOpenInStoryStage(title.trim() || 'My Paper Diorama', scene)}
              className="dw-btn dw-btn-sun"
            >
              <Pic name="stage" size={18} />
              <span>Use in Story Stage</span>
            </button>
            <button
              type="button"
              data-testid="diorama-save"
              onClick={handleSave}
              className="dw-btn dw-btn-leaf"
            >
              <Pic name="save" size={18} />
              <span>{savedNotice ? 'Saved!' : 'Save Diorama'}</span>
            </button>
          </div>
        }
      />

      <div className={isMobileMode ? 'space-y-4' : 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start'}>
        {/* LEFT (65%): Live Multi-Plane Backlit Shadowbox Canvas + Quick Toolbar */}
        <section className={`${isMobileMode ? '' : 'lg:col-span-7'} dw-dotted-sheet p-3.5 sm:p-5 space-y-3.5`}>
          {/* Starter Preset Strip */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-[#5d5560]">
              Start from a shadowbox preset or blank paper sky:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['alpine_river', 'Alpine River'],
                  ['lantern_village', 'Lantern Village'],
                  ['tissue_cove', 'Tissue Cove'],
                  ['blank_paper', 'Blank Paper World'],
                ] as const
              ).map(([presetKey, label]) => (
                <button
                  key={presetKey}
                  type="button"
                  data-testid={`diorama-preset-${presetKey}`}
                  onClick={() => {
                    audio.playPaperTap(calm);
                    setScene(createStarterDiorama(presetKey));
                    setDebris([]);
                    setSelectedPropId(null);
                    setTitle(label);
                    announce(`Loaded ${label} multi-plane diorama.`);
                  }}
                  className="rounded-lg border-2 border-[#2b2a33]/18 bg-[#fffaf0] px-2.5 py-1 text-xs font-bold text-[#2b2a33] hover:bg-[#ffe9c4]"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Seasonal Shadowbox Packs (6 Curated Tactile Worlds) */}
          <div className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="text-xs font-bold text-[#2b2a33]">
                Seasonal &amp; World Packs ({SEASONAL_SHADOWBOX_PACKS.length})
              </span>
              <span className="text-[11px] text-[#5d5560]">
                One-tap multi-plane worlds with bespoke skies, felt props &amp; cut-paper weather
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SEASONAL_SHADOWBOX_PACKS.map(pack => (
                <button
                  key={pack.id}
                  type="button"
                  data-testid={`seasonal-pack-${pack.id}`}
                  onClick={() => {
                    audio.playPaperTap(calm);
                    setScene({
                      ...pack.dioramaTemplate,
                      layers: pack.dioramaTemplate.layers.map(l => ({ ...l })),
                      props: pack.dioramaTemplate.props.map(p => ({ ...p })),
                      pinholes: pack.dioramaTemplate.pinholes.map(h => ({ ...h })),
                    });
                    setDebris([]);
                    setSelectedPropId(null);
                    setTitle(pack.title);
                    announce(`Loaded ${pack.title} (${pack.seasonLabel}).`);
                  }}
                  className="rounded-xl border-2 border-[#2b2a33]/16 bg-[#f7f1e1] p-2 text-left hover:bg-[#ffe9c4] transition-colors"
                >
                  <div className="flex items-center gap-1 mb-1" aria-hidden="true">
                    {pack.palette.map(col => (
                      <span
                        key={col}
                        className="h-2.5 flex-1 rounded-sm border border-[#2b2a33]/20"
                        style={{ backgroundColor: col }}
                      />
                    ))}
                  </div>
                  <div className="text-xs font-bold text-[#2b2a33] leading-tight truncate">
                    {pack.title}
                  </div>
                  <div className="text-[10px] text-[#5d5560]">{pack.seasonLabel}</div>
                </button>
              ))}
            </div>
          </div>

          <DioramaStageCanvas
            scene={scene}
            debris={debris}
            activeTool={activeTool}
            activeGlue={activeGlue}
            selectedPropId={selectedPropId}
            wavePhase={wavePhase}
            calm={calm}
            onSelectProp={setSelectedPropId}
            onMoveProp={handleMoveProp}
            onPropInteract={handlePropInteract}
            onStageClick={handleStageClick}
          />

          {/* Mobile Touch-Lite Quick Layer Chips & Bottom Sheet Launcher */}
          {isMobileMode && (
            <div data-testid="diorama-mobile-quickbar" className="space-y-2">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                <button
                  type="button"
                  onClick={() => addTerrain('mountains')}
                  className="shrink-0 rounded-lg border-2 border-[#2b2a33]/18 bg-[#cfe3f8] px-2.5 py-1 text-xs font-bold text-[#2b2a33]"
                >
                  + Mountains
                </button>
                <button
                  type="button"
                  onClick={() => addTerrain('rolling_hills')}
                  className="shrink-0 rounded-lg border-2 border-[#2b2a33]/18 bg-[#d6f0c2] px-2.5 py-1 text-xs font-bold text-[#2b2a33]"
                >
                  + Felt Hills
                </button>
                <button
                  type="button"
                  onClick={() => addTerrain('water_river')}
                  className="shrink-0 rounded-lg border-2 border-[#2b2a33]/18 bg-[#dff3fb] px-2.5 py-1 text-xs font-bold text-[#2b2a33]"
                >
                  + Water
                </button>
                <button
                  type="button"
                  onClick={() => addProp('origami_boat')}
                  className="shrink-0 rounded-lg border-2 border-[#2b2a33]/18 bg-[#ffe9c4] px-2.5 py-1 text-xs font-bold text-[#2b2a33]"
                >
                  + Paper Boat
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ['backdrop', 'Paper & Sky'],
                    ['props', `Props (${DIORAMA_PROP_CATALOG.length})`],
                    ['tools', 'Glues'],
                  ] as const
                ).map(([tab, label]) => (
                  <button
                    key={tab}
                    type="button"
                    data-testid={`diorama-mobile-open-${tab}`}
                    onClick={() => {
                      audio.playPaperTap(calm);
                      setActiveTab(tab);
                      setMobileBenchOpen(true);
                    }}
                    className="rounded-xl border-2 border-[#b47d19] bg-[#f4b63f] px-2 py-2.5 text-xs font-bold text-[#2b2a33] shadow-[inset_0_2px_0_rgba(255,255,255,0.4),1px_3px_0_rgba(122,82,16,0.38)] active:scale-95 transition-transform text-center"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Compact Craft Tools Strip right under stage */}
          <div className="flex flex-wrap items-center gap-1.5">
            {DIORAMA_TOOLS.map(t => (
              <button
                key={t.id}
                type="button"
                data-testid={`diorama-tool-${t.id}`}
                onClick={() => {
                  setActiveTool(t.id);
                  setActiveGlue(null);
                  audio.playPaperTap(calm);
                  announce(`${t.label}: ${t.hint}`);
                }}
                className={`dw-btn min-h-[36px] py-1 px-2.5 text-xs ${
                  activeTool === t.id && activeGlue === null ? 'dw-btn-berry' : ''
                }`}
              >
                {t.short}
              </button>
            ))}
          </div>

          {/* Cut-Paper Weather Strip */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] px-3 py-2">
            <span className="text-xs font-bold text-[#5d5560] mr-1">Cut-Paper Weather:</span>
            {DIORAMA_WEATHER_MODES.map(w => {
              const active = (scene.weather ?? 'clear') === w.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  data-testid={`weather-${w.id}`}
                  onClick={() => {
                    audio.playPaperTap(calm);
                    setScene(prev => ({ ...prev, weather: w.id }));
                    if (w.id !== 'clear') {
                      onWeatherChanged?.();
                    }
                    announce(`Cut-paper weather set to ${w.label}: ${w.hint}`);
                  }}
                  className={`rounded-lg border-2 px-2.5 py-1 text-xs font-bold transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'bg-[#2b2a33] text-[#fffaf0] border-[#2b2a33]'
                      : 'bg-[#f7f1e1] text-[#2b2a33] border-[#2b2a33]/18 hover:bg-[#ffe9c4]'
                  }`}
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-[#2b2a33]/35 shrink-0"
                    style={{ backgroundColor: w.swatch }}
                  />
                  <span>{w.label}</span>
                </button>
              );
            })}
          </div>

          {/* Lighting, Backlight Glow, Breeze & Gravity Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3">
            <label className="text-xs font-bold text-[#2b2a33] flex flex-col gap-1">
              <span className="flex justify-between">
                <span>Backlight Glow</span>
                <span className="tabular-nums text-[#5d5560]">{scene.backlightGlow}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={scene.backlightGlow}
                onChange={e => setScene(prev => ({ ...prev, backlightGlow: Number(e.target.value) }))}
              />
            </label>
            <label className="text-xs font-bold text-[#2b2a33] flex flex-col gap-1">
              <span className="flex justify-between">
                <span>Stage Breeze</span>
                <span className="tabular-nums text-[#5d5560]">{scene.breeze}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={scene.breeze}
                onChange={e => setScene(prev => ({ ...prev, breeze: Number(e.target.value) }))}
              />
            </label>
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#2b2a33]">Drop Gravity</span>
              <button
                type="button"
                data-testid="toggle-diorama-gravity"
                onClick={() => {
                  setScene(prev => ({
                    ...prev,
                    gravityEnabled: !prev.gravityEnabled,
                    props: prev.props.map(p => (p.glue === 'none' ? { ...p, resting: false } : p)),
                  }));
                }}
                className={`dw-btn min-h-[34px] py-1 px-2.5 text-xs ${
                  scene.gravityEnabled ? 'dw-btn-leaf' : ''
                }`}
              >
                {scene.gravityEnabled ? 'On' : 'Paused'}
              </button>
            </div>
          </div>

          {/* Live Physics Event Log + Selected Prop Quick Inspector */}
          <div
            data-testid="diorama-physics-log"
            className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] px-3.5 py-2.5 text-xs font-semibold text-[#2b2a33]"
          >
            {physicsLog}
          </div>

          {selectedProp && (
            <div className="rounded-xl border-2 border-[#f4b63f] bg-[#fff9e8] p-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs font-bold text-[#2b2a33]">
                  Selected: {selectedProp.label} · {selectedProp.material.replace('_', ' ')} ·{' '}
                  {selectedProp.glue === 'none' ? 'Unfastened (free physics)' : selectedProp.glue.replace('_', ' ')}
                  {selectedProp.stuckCrumbs > 0 ? ` · ${selectedProp.stuckCrumbs} crumbs stuck` : ''}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setScene(prev => ({
                      ...prev,
                      props: prev.props.filter(p => p.id !== selectedProp.id),
                    }));
                    setSelectedPropId(null);
                  }}
                  className="rounded-lg border border-[#e2574c]/40 bg-[#fffaf0] px-2 py-0.5 text-xs font-bold text-[#c83f35]"
                >
                  Remove
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    updateProp(selectedProp.id, { scale: Math.min(1.6, Number((selectedProp.scale + 0.15).toFixed(2))) })
                  }
                  className="dw-btn min-h-[32px] py-0.5 px-2 text-xs"
                >
                  Bigger
                </button>
                <button
                  type="button"
                  onClick={() =>
                    updateProp(selectedProp.id, { scale: Math.max(0.55, Number((selectedProp.scale - 0.15).toFixed(2))) })
                  }
                  className="dw-btn min-h-[32px] py-0.5 px-2 text-xs"
                >
                  Smaller
                </button>
                <button
                  type="button"
                  onClick={() => updateProp(selectedProp.id, { flip: !selectedProp.flip })}
                  className="dw-btn min-h-[32px] py-0.5 px-2 text-xs"
                >
                  Flip
                </button>
                {(['far', 'mid', 'front'] as const).map(pl => (
                  <button
                    key={pl}
                    type="button"
                    onClick={() => updateProp(selectedProp.id, { plane: pl })}
                    className={`dw-btn min-h-[32px] py-0.5 px-2 text-xs ${
                      selectedProp.plane === pl ? 'dw-btn-sky' : ''
                    }`}
                  >
                    {pl === 'far' ? 'Far' : pl === 'mid' ? 'Mid' : 'Front'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => {
                    const res = applyToolToProp(selectedProp, 'fuzz_brush', Date.now());
                    updateProp(selectedProp.id, res.prop);
                    setDebris(prev => [...prev.slice(-30), ...res.debris]);
                    announce(res.message);
                  }}
                  className="dw-btn min-h-[32px] py-0.5 px-2 text-xs dw-btn-leaf"
                >
                  Fluff Fuzz
                </button>
              </div>
            </div>
          )}
        </section>

        {/* RIGHT (35%) on desktop, or Slide-Up Bottom Sheet on Mobile Mode */}
        {(!isMobileMode || mobileBenchOpen) && (
          <div
            className={
              isMobileMode
                ? 'fixed inset-0 z-[54] flex flex-col justify-end bg-[#2b2a33]/45 no-print'
                : 'lg:col-span-5'
            }
            onClick={isMobileMode ? () => setMobileBenchOpen(false) : undefined}
          >
            <aside
              data-testid={isMobileMode ? 'diorama-mobile-sheet' : 'diorama-desktop-bench'}
              onClick={e => e.stopPropagation()}
              className={
                isMobileMode
                  ? 'mx-auto w-full max-w-[520px] max-h-[72vh] overflow-y-auto rounded-t-3xl border-t-3 border-x-2 border-[#2b2a33]/25 bg-[#f7f1e1] px-4 pt-3 pb-24 shadow-[0_-8px_24px_rgba(58,36,14,0.3)] space-y-4'
                  : 'dw-dotted-sheet p-4 sm:p-5 space-y-4'
              }
            >
              {isMobileMode && (
                <div className="flex items-center justify-between gap-2 pb-1">
                  <span className="text-sm font-bold text-[#2b2a33]">Diorama Craft Tray</span>
                  <button
                    type="button"
                    data-testid="diorama-mobile-sheet-close"
                    onClick={() => setMobileBenchOpen(false)}
                    className="dw-btn min-h-[34px] py-1 px-3 text-xs"
                  >
                    Done
                  </button>
                </div>
              )}
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#eadfc9] p-1">
            {(
              [
                ['backdrop', 'Paper & Terrain'],
                ['props', `Felt Props (${DIORAMA_PROP_CATALOG.length})`],
                ['tools', 'Glues & Tools'],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                data-testid={`diorama-tab-${tab}`}
                onClick={() => setActiveTab(tab)}
                className={`rounded-lg py-2 px-2 text-xs font-bold transition-colors ${
                  activeTab === tab
                    ? 'bg-[#2b2a33] text-[#fffaf0]'
                    : 'text-[#2b2a33] hover:bg-[#fffaf0]/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'backdrop' && (
            <div className="space-y-4">
              {/* Sky / Base Shadowbox Selector */}
              <div>
                <h2 className="m-0 mb-2 text-sm font-bold text-[#2b2a33]">
                  Base Shadowbox or Painted Sky (11)
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto pr-1">
                  {DIORAMA_SKIES.map(sky => (
                    <button
                      key={sky.id}
                      type="button"
                      data-testid={`sky-opt-${sky.id}`}
                      onClick={() => {
                        audio.playPaperTap(calm);
                        setScene(prev => ({ ...prev, skyId: sky.id }));
                        announce(`Switched sky backdrop to ${sky.label}.`);
                      }}
                      className={`rounded-xl border-2 p-1 text-left bg-[#fffaf0] ${
                        scene.skyId === sky.id ? 'border-[#3f9b5f] ring-2 ring-[#3f9b5f]/30' : 'border-[#2b2a33]/15'
                      }`}
                    >
                      {sky.kind === 'photo' && sky.imageUrl ? (
                        <img
                          src={sky.imageUrl}
                          alt={sky.label}
                          className="h-11 w-full object-cover rounded-lg"
                        />
                      ) : (
                        <div
                          className="h-11 w-full rounded-lg border border-[#2b2a33]/15"
                          style={{ background: sky.gradient }}
                        />
                      )}
                      <div className="mt-1 px-0.5 text-[11px] font-bold text-[#2b2a33] truncate">
                        {sky.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Lighting Mood */}
              <div>
                <h3 className="m-0 mb-2 text-xs font-bold text-[#5d5560]">Shadowbox Lighting Mood</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {DIORAMA_LIGHTING.map(l => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setScene(prev => ({ ...prev, lighting: l.id }))}
                      className={`rounded-lg border-2 py-1.5 px-2 text-xs font-bold ${
                        scene.lighting === l.id
                          ? 'border-[#f4b63f] bg-[#ffe9c4] text-[#2b2a33]'
                          : 'border-[#2b2a33]/15 bg-[#fffaf0] text-[#2b2a33]'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Add Paper Terrain Layers (Mountains, Felt Hills, Water, Waves, Clouds) */}
              <div>
                <h3 className="m-0 mb-2 text-sm font-bold text-[#2b2a33]">
                  Add Cut-Paper Mountains, Hills &amp; Water
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {DIORAMA_TERRAIN_CATALOG.map(t => (
                    <button
                      key={t.kind}
                      type="button"
                      data-testid={`add-terrain-${t.kind}`}
                      onClick={() => addTerrain(t.kind)}
                      className="rounded-xl border-2 border-[#2b2a33]/16 bg-[#fffaf0] p-2 text-left hover:bg-[#ffe9c4] transition-colors flex items-center gap-2"
                    >
                      <span
                        className="h-6 w-6 rounded-md border border-[#2b2a33]/25 shrink-0"
                        style={{ backgroundColor: t.defaultColor }}
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#2b2a33] truncate">{t.label}</div>
                        <div className="text-[10px] text-[#5d5560]">
                          {t.isWater ? 'Buoyant water' : `${t.defaultMaterial} · ${t.defaultPlane}`}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Stacked Layers List */}
              {scene.layers.length > 0 && (
                <div>
                  <h3 className="m-0 mb-2 text-xs font-bold text-[#5d5560]">
                    Active Paper Layers ({scene.layers.length})
                  </h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {scene.layers.map(layer => (
                      <div
                        key={layer.id}
                        className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-2.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#2b2a33] truncate">
                            {layer.label} ({layer.plane})
                          </span>
                          <button
                            type="button"
                            onClick={() => removeLayer(layer.id)}
                            className="text-[11px] font-bold text-[#c83f35] hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => updateLayer(layer.id, { tornEdge: !layer.tornEdge })}
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                              layer.tornEdge ? 'bg-[#ffe9c4] border-[#c88a2e]' : 'bg-white border-[#2b2a33]/20'
                            }`}
                          >
                            Torn Edge
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateLayer(layer.id, { fuzzLevel: layer.fuzzLevel >= 2 ? 0 : 2, material: 'felt' })
                            }
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                              layer.fuzzLevel >= 2 ? 'bg-[#d6f0c2] border-[#3f9b5f]' : 'bg-white border-[#2b2a33]/20'
                            }`}
                          >
                            Felt Fuzz
                          </button>
                          <button
                            type="button"
                            onClick={() => updateLayer(layer.id, { creased: !layer.creased })}
                            className={`rounded-md border px-2 py-0.5 text-[11px] font-bold ${
                              layer.creased ? 'bg-[#cfe3f8] border-[#3d8fd6]' : 'bg-white border-[#2b2a33]/20'
                            }`}
                          >
                            Origami Fold
                          </button>
                          <select
                            aria-label={`Material for ${layer.label}`}
                            value={layer.material}
                            onChange={e =>
                              updateLayer(layer.id, { material: e.target.value as CraftMaterialId })
                            }
                            className="rounded-md border border-[#2b2a33]/20 bg-white px-1.5 py-0.5 text-[11px] font-bold text-[#2b2a33]"
                          >
                            {CRAFT_MATERIALS.slice(0, 8).map(m => (
                              <option key={m.id} value={m.id}>
                                {m.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'props' && (
            <div className="space-y-3">
              {/* Saved Studio Characters Tray */}
              {creations.filter(c => c.kind !== 'world').length > 0 && (
                <div
                  data-testid="diorama-saved-characters"
                  className="rounded-xl border-2 border-[#f4b63f]/55 bg-[#fff8e6] p-2.5 space-y-2"
                >
                  <div className="text-xs font-bold text-[#2b2a33]">
                    My Saved Characters ({creations.filter(c => c.kind !== 'world').length})
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {creations
                      .filter(c => c.kind !== 'world')
                      .slice(0, 9)
                      .map(cr => (
                        <button
                          key={cr.id}
                          type="button"
                          data-testid={`diorama-add-char-${cr.id}`}
                          onClick={() => addCharacterCreationProp(cr)}
                          className="rounded-lg border border-[#b47d19]/35 bg-[#fffaf0] p-1.5 text-center hover:bg-[#ffe9c4]"
                        >
                          <img
                            src={cr.cutout_url}
                            alt={cr.name}
                            className="h-10 w-10 mx-auto object-contain"
                          />
                          <div className="mt-0.5 text-[10px] font-bold text-[#2b2a33] truncate">
                            {cr.name}
                          </div>
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {/* Custom Stickers & Photo-to-Cutouts Tray */}
              <div className="rounded-xl border-2 border-[#3f9b5f]/35 bg-[#f1fae8] p-2.5 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#2b2a33]">
                    My Stickers &amp; Photo Cutouts ({customAssets.length})
                  </span>
                  {onAddCustomAsset && (
                    <button
                      type="button"
                      data-testid="diorama-open-photo-cutout"
                      onClick={() => setPhotoCutoutOpen(true)}
                      className="dw-btn dw-btn-sun min-h-[32px] py-0.5 px-2.5 text-[11px]"
                    >
                      <Pic name="scissors" size={13} />
                      <span>Photo to Cutout</span>
                    </button>
                  )}
                </div>
                {customAssets.length > 0 ? (
                  <div className="grid grid-cols-3 gap-1.5">
                    {customAssets.slice(0, 9).map(asset => (
                      <button
                        key={asset.id}
                        type="button"
                        data-testid={`diorama-add-custom-${asset.id}`}
                        onClick={() => addCustomAssetProp(asset)}
                        className="rounded-lg border border-[#3f9b5f]/40 bg-[#fffaf0] p-1.5 text-center hover:bg-[#d6f0c2]"
                      >
                        <img src={asset.dataUrl} alt={asset.name} className="h-10 w-10 mx-auto object-contain" />
                        <div className="mt-0.5 text-[10px] font-bold text-[#2b2a33] truncate">{asset.name}</div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="m-0 text-[11px] text-[#5d5560]">
                    Press stickers in Sticker Workshop or import a Photo Cutout to place them right inside your shadowbox.
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', `All (${DIORAMA_PROP_CATALOG.length})`],
                    ['woodland', 'Woodland & Felt'],
                    ['water', 'Water & Peaks'],
                    ['village', 'Village & Lights'],
                    ['sky', 'Sky & Yarn'],
                  ] as const
                ).map(([cat, label]) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setPropCategory(cat)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${
                      propCategory === cat
                        ? 'bg-[#2b2a33] text-[#fffaf0] border-[#2b2a33]'
                        : 'bg-[#fffaf0] text-[#2b2a33] border-[#2b2a33]/18'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[430px] overflow-y-auto pr-1">
                {visibleProps.map(item => (
                  <button
                    key={item.kind}
                    type="button"
                    data-testid={`add-prop-${item.kind}`}
                    onClick={() => addProp(item.kind)}
                    className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-2 text-center hover:bg-[#ffe9c4] transition-colors"
                  >
                    <img
                      src={propTemplatePreviewUri(item.kind)}
                      alt={item.label}
                      className="h-14 w-14 mx-auto object-contain"
                    />
                    <div className="mt-1 text-xs font-bold text-[#2b2a33] leading-tight">
                      {item.label}
                    </div>
                    <div className="text-[10px] text-[#5d5560]">
                      {item.buoyant === 'float'
                        ? 'Floats on water'
                        : item.defaultGlue === 'yarn_hanger'
                          ? 'Hangs on yarn'
                          : item.fuzzLevel >= 2
                            ? 'Fuzzy wool felt'
                            : item.material}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'tools' && (
            <div className="space-y-4">
              <div>
                <h2 className="m-0 mb-2 text-sm font-bold text-[#2b2a33]">
                  Glues &amp; Fasteners (Tap a Prop to Apply)
                </h2>
                <div className="grid grid-cols-2 gap-2">
                  {DIORAMA_GLUES.map(g => (
                    <button
                      key={g.id}
                      type="button"
                      data-testid={`diorama-glue-${g.id}`}
                      onClick={() => {
                        setActiveGlue(prev => (prev === g.id ? null : g.id));
                        audio.playPaperTap(calm);
                        if (selectedProp) {
                          const res = applyGlueToProp(selectedProp, g.id);
                          updateProp(selectedProp.id, res.prop);
                          announce(res.message);
                        } else {
                          announce(`${g.label} selected. Tap any prop on the stage to attach it.`);
                        }
                      }}
                      className={`rounded-xl border-2 p-2.5 text-left transition-colors ${
                        activeGlue === g.id
                          ? 'border-[#3f9b5f] bg-[#d6f0c2]'
                          : 'border-[#2b2a33]/15 bg-[#fffaf0] hover:bg-[#ffe9c4]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-4 w-4 rounded-full border border-[#2b2a33]/30 shrink-0"
                          style={{ backgroundColor: g.swatch }}
                        />
                        <span className="text-xs font-bold text-[#2b2a33]">{g.label}</span>
                      </div>
                      <p className="m-0 mt-1 text-[11px] text-[#5d5560] leading-snug">{g.hint}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="m-0 mb-2 text-sm font-bold text-[#2b2a33]">Craft Tools</h3>
                <div className="space-y-1.5">
                  {DIORAMA_TOOLS.map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setActiveTool(t.id);
                        setActiveGlue(null);
                        audio.playPaperTap(calm);
                        announce(`${t.label}: ${t.hint}`);
                      }}
                      className={`w-full rounded-xl border-2 p-2.5 text-left ${
                        activeTool === t.id && activeGlue === null
                          ? 'border-[#e2574c] bg-[#ffebe8]'
                          : 'border-[#2b2a33]/15 bg-[#fffaf0]'
                      }`}
                    >
                      <div className="text-xs font-bold text-[#2b2a33]">{t.label}</div>
                      <div className="text-[11px] text-[#5d5560] mt-0.5">{t.hint}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
            </aside>
          </div>
        )}
      </div>

      <PhotoCutoutModal
        open={photoCutoutOpen}
        allowCamera={allowCamera}
        calm={calm}
        ownerProfileId={activeProfileId}
        onClose={() => setPhotoCutoutOpen(false)}
        onSaveCutoutAsset={asset => {
          onAddCustomAsset?.(asset);
          const prop = createDioramaProp('cardboard_cottage', 320, 210, {
            label: asset.name,
            customImageUrl: asset.dataUrl,
          });
          setScene(prev => ({ ...prev, props: [...prev.props, prop] }));
          setSelectedPropId(prop.id);
          setPhotoCutoutOpen(false);
          setPhysicsLog(`Snipped photo cutout "${asset.name}" and placed it into your diorama.`);
          announce(`Added photo cutout ${asset.name} to diorama.`);
        }}
      />
    </main>
  );
}
