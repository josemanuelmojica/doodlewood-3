import React, { useEffect, useMemo, useRef, useState } from 'react';
import { playCustomMoveSound } from '../components/CraftMovesPanel';
import { DioramaStageCanvas } from '../components/DioramaStageCanvas';
import { PhotoCutoutModal } from '../components/PhotoCutoutModal';
import { StoryVideoRecorderBar } from '../components/StoryVideoRecorderBar';
import { TopBar } from '../components/TopBar';
import { VoiceoverRecorderBar } from '../components/VoiceoverRecorderBar';
import { evaluateCustomMoveFrame, getDefaultMovesForBody } from '../core/craftEngine';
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
import { FOLEY_SOUNDS, playFoleySound, QUICK_SPEECH_LINES } from '../core/foleyEngine';
import { formatByteSize, validateAudioFileMeta } from '../core/importHubEngine';
import { blobToDataUrl, listMediaRecords, saveMediaRecord } from '../core/mediaVault';
import { audio, SCALES, semitoneToFreq } from '../core/music';
import { SEASONAL_SHADOWBOX_PACKS } from '../core/seasonalPacks';
import { PAPER_STAMPS } from '../data/cutouts';
import { Pic } from '../data/icons';
import { STAGE_BACKDROPS } from '../data/starters';
import { useUndoHistory } from '../hooks/useUndoHistory';
import { makeHexId } from '../storage';
import type {
  BeatPattern,
  Creation,
  CustomAsset,
  MediaBlobRecord,
  DioramaDebris,
  DioramaGlueId,
  DioramaProp,
  DioramaPropKind,
  DioramaSceneData,
  DioramaSkyId,
  DioramaTerrainKind,
  DioramaToolId,
  PlacedStamp,
  Scene,
  Score,
  StageActor,
  StageRecordingFrame,
  StoryStageData,
} from '../types';

interface StoryStageScreenProps {
  creations: Creation[];
  customAssets?: CustomAsset[];
  savedDioramas?: Scene[];
  savedMusicScenes?: Scene[];
  initialScene?: Scene | null;
  initialBackdropId?: string;
  initialDiorama?: DioramaSceneData | null;
  initialFeaturedCreationId?: string | null;
  allowMicrophone?: boolean;
  allowCamera?: boolean;
  activeProfileId?: string;
  calm: boolean;
  isMobileMode?: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onSaveScene: (name: string, type: 'stage', data: Record<string, unknown>) => void;
  onAddCustomAsset?: (asset: CustomAsset) => void;
  onOpenDioramaStudio?: (name: string, data: DioramaSceneData) => void;
  onOpenScreeningRoom?: () => void;
  onOpenImportHub?: () => void;
  onMovieRecorded?: () => void;
  onVoiceoverRecorded?: () => void;
  onWeatherChanged?: () => void;
}

function backdropIdToSkyId(id?: string): DioramaSkyId {
  const legacyMap: Record<string, DioramaSkyId> = {
    alpineRiver: 'photo_alpine',
    lanternVillage: 'photo_lantern',
    sunsetCove: 'photo_sunset',
    meadow: 'photo_meadow',
    night: 'photo_night',
    ocean: 'photo_ocean',
    treehouse: 'photo_treehouse',
  };
  if (id && legacyMap[id]) return legacyMap[id];
  const valid = new Set(DIORAMA_SKIES.map(s => s.id));
  if (id && valid.has(id as DioramaSkyId)) {
    return id as DioramaSkyId;
  }
  return 'photo_alpine';
}

function buildInitialStageDiorama(
  initialDiorama?: DioramaSceneData | null,
  initialData?: StoryStageData | null,
  initialBackdropId?: string
): DioramaSceneData {
  if (initialDiorama) return initialDiorama;
  if (initialData?.diorama) return initialData.diorama;
  const starter = createStarterDiorama('alpine_river');
  if (initialBackdropId || initialData?.backdropId) {
    const skyId = backdropIdToSkyId(initialBackdropId ?? initialData?.backdropId);
    return {
      ...starter,
      skyId,
      layers:
        skyId === 'photo_alpine'
          ? starter.layers
          : [createTerrainLayer('rolling_hills', { plane: 'front' })],
      props: [
        createDioramaProp('felt_pine', 110, 290),
        createDioramaProp('glowing_lantern', 640, 125),
      ],
    };
  }
  return starter;
}

export function StoryStageScreen({
  creations,
  customAssets = [],
  savedDioramas = [],
  savedMusicScenes = [],
  initialScene,
  initialBackdropId,
  initialDiorama,
  initialFeaturedCreationId,
  allowMicrophone = true,
  allowCamera = true,
  activeProfileId,
  calm,
  isMobileMode = false,
  onToggleCalm,
  onHome,
  onSaveScene,
  onAddCustomAsset,
  onOpenDioramaStudio,
  onOpenScreeningRoom,
  onOpenImportHub,
  onMovieRecorded,
  onVoiceoverRecorded,
  onWeatherChanged,
}: StoryStageScreenProps) {
  const initialData =
    initialScene && initialScene.type === 'stage'
      ? (initialScene.data as unknown as StoryStageData)
      : null;

  const castPool = creations.filter(c => c.kind !== 'world');

  const stageHistory = useUndoHistory<{ diorama: DioramaSceneData; actors: StageActor[] }>(() => {
    const featuredId =
      initialFeaturedCreationId && castPool.some(c => c.id === initialFeaturedCreationId)
        ? initialFeaturedCreationId
        : null;
    const secondId =
      castPool.find(c => c.id !== (featuredId ?? castPool[0]?.id))?.id ??
      castPool[1]?.id ??
      'a10000000002';
    return {
      diorama: buildInitialStageDiorama(initialDiorama, initialData, initialBackdropId),
      actors: initialData?.actors ?? [
        { uid: 'a1', creationId: featuredId ?? castPool[0]?.id ?? 'a10000000001', x: 240, y: 270, scale: 0.92, flip: false },
        { uid: 'a2', creationId: secondId, x: 510, y: 255, scale: 0.85, flip: true },
      ],
    };
  });

  const [actorMoves, setActorMoves] = useState<Record<string, { moveId: string; startedAt: number }>>({});
  const [moveNow, setMoveNow] = useState(() => performance.now());
  const [customAudioClips, setCustomAudioClips] = useState<MediaBlobRecord[]>([]);
  const [playingClipId, setPlayingClipId] = useState<string | null>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let active = true;
    listMediaRecords('custom_audio')
      .then(list => {
        if (active) setCustomAudioClips(list);
      })
      .catch(() => {
        // Ignore IndexedDB unavailability
      });
    return () => {
      active = false;
      if (customAudioRef.current) {
        customAudioRef.current.pause();
        customAudioRef.current = null;
      }
    };
  }, []);

  function handleToggleCustomAudioClip(clip: MediaBlobRecord) {
    if (playingClipId === clip.id && customAudioRef.current) {
      customAudioRef.current.pause();
      customAudioRef.current = null;
      setPlayingClipId(null);
      return;
    }
    if (customAudioRef.current) {
      customAudioRef.current.pause();
      customAudioRef.current = null;
    }
    const el = new Audio(clip.dataUrl);
    el.onended = () => {
      setPlayingClipId(prev => (prev === clip.id ? null : prev));
    };
    customAudioRef.current = el;
    setPlayingClipId(clip.id);
    void el.play().catch(() => {
      setPlayingClipId(null);
    });
  }

  async function handleQuickAudioUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const validation = validateAudioFileMeta(file.name, file.type, file.size);
    if (!validation.ok) {
      return;
    }
    try {
      const dataUrl = await blobToDataUrl(file);
      const record: MediaBlobRecord = {
        id: `aud-${makeHexId()}`,
        kind: 'custom_audio',
        label: file.name.replace(/\.[^.]+$/, '').slice(0, 32) || 'Uploaded Audio',
        mimeType: file.type || 'audio/mpeg',
        dataUrl,
        durationMs: 0,
        byteSize: file.size,
        createdAt: Date.now(),
        ownerProfileId: activeProfileId,
      };
      await saveMediaRecord(record);
      setCustomAudioClips(prev => [record, ...prev]);
      audio.playTone(587.33, 'chime', 0.2);
    } catch {
      // Ignore storage failure
    }
  }

  useEffect(() => {
    if (calm || Object.keys(actorMoves).length === 0) return;
    let raf = 0;
    const tick = (now: number) => {
      setMoveNow(now);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [calm, actorMoves]);

  const diorama = stageHistory.state.diorama;
  const actors = stageHistory.state.actors;

  function setDiorama(updater: DioramaSceneData | ((prev: DioramaSceneData) => DioramaSceneData)) {
    stageHistory.setWithHistory(prev => ({
      ...prev,
      diorama: typeof updater === 'function' ? updater(prev.diorama) : updater,
    }));
  }

  function setDioramaSilent(updater: (prev: DioramaSceneData) => DioramaSceneData) {
    stageHistory.setSilent(prev => ({ ...prev, diorama: updater(prev.diorama) }));
  }

  function setActors(updater: StageActor[] | ((prev: StageActor[]) => StageActor[])) {
    stageHistory.setWithHistory(prev => ({
      ...prev,
      actors: typeof updater === 'function' ? updater(prev.actors) : updater,
    }));
  }

  function setActorsSilent(updater: (prev: StageActor[]) => StageActor[]) {
    stageHistory.setSilent(prev => ({ ...prev, actors: updater(prev.actors) }));
  }

  const [debris, setDebris] = useState<DioramaDebris[]>([]);
  const debrisRef = useRef<DioramaDebris[]>([]);
  debrisRef.current = debris;

  const [legacyProps, setLegacyProps] = useState<PlacedStamp[]>(() => initialData?.props ?? []);
  const [frames, setFrames] = useState<StageRecordingFrame[]>(() => initialData?.frames ?? []);
  const [recording, setRecording] = useState(false);
  const [replaying, setReplaying] = useState(false);
  const [draggingUid, setDraggingUid] = useState<string | null>(null);
  const [selectedActorUid, setSelectedActorUid] = useState<string | null>(null);
  const [showName, setShowName] = useState(initialScene?.name ?? 'My Shadowbox Show');
  const [voiceoverMediaId, setVoiceoverMediaId] = useState<string | undefined>(
    initialData?.voiceoverMediaId
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [photoCutoutOpen, setPhotoCutoutOpen] = useState(false);

  // Live Show Soundtrack (Beat or Song Book playback)
  const [soundtrackId, setSoundtrackId] = useState<string>(() => savedMusicScenes[0]?.id ?? '');
  const [soundtrackPlaying, setSoundtrackPlaying] = useState(false);

  const [benchTab, setBenchTab] = useState<'cast' | 'backdrop' | 'props' | 'tools'>('backdrop');
  const [mobileBenchOpen, setMobileBenchOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<DioramaToolId>('move');
  const [activeGlue, setActiveGlue] = useState<DioramaGlueId | null>(null);
  const [selectedPropId, setSelectedPropId] = useState<string | null>(null);
  const [wavePhase, setWavePhase] = useState(0);
  const [stageNotice, setStageNotice] = useState(
    'Drag puppets to act, add speech bubbles, tap foley sounds, or play a saved studio soundtrack.'
  );

  const stageWrapRef = useRef<HTMLDivElement | null>(null);
  const recordStartRef = useRef(0);
  const actorsRef = useRef(actors);
  actorsRef.current = actors;

  const selectedProp = useMemo(
    () => diorama.props.find(p => p.id === selectedPropId) ?? null,
    [diorama.props, selectedPropId]
  );

  const selectedActor = useMemo(
    () => actors.find(a => a.uid === selectedActorUid) ?? null,
    [actors, selectedActorUid]
  );

  const selectedSoundtrack = useMemo(
    () => savedMusicScenes.find(s => s.id === soundtrackId) ?? savedMusicScenes[0] ?? null,
    [savedMusicScenes, soundtrackId]
  );

  // Sync if user sends a fresh custom diorama from Diorama Studio
  useEffect(() => {
    if (initialDiorama) {
      setDiorama(initialDiorama);
    }
  }, [initialDiorama]);

  // Live Soundtrack sequencer (plays saved Beat or Song Book scenes behind puppet shows)
  useEffect(() => {
    if (!soundtrackPlaying || !selectedSoundtrack) return;
    if (selectedSoundtrack.type === 'song') {
      const pattern = (selectedSoundtrack.data as { pattern?: BeatPattern })?.pattern;
      if (!pattern) return;
      const stepMs = Math.max(110, Math.round((60000 / Math.max(60, pattern.tempo || 105)) / 2));
      const scale = SCALES[pattern.scale] ?? SCALES.pentatonic;
      let step = 0;
      const id = window.setInterval(() => {
        pattern.notes.forEach((row, rIdx) => {
          if (row[step] && row[step] > 0) {
            audio.playTone(semitoneToFreq(scale[rIdx] ?? 0), pattern.voice || 'marimba', 0.2, 0.11);
          }
        });
        if (pattern.drums[0]?.[step]) audio.playDrum('kick');
        if (pattern.drums[1]?.[step]) audio.playDrum('wood');
        if (pattern.drums[2]?.[step]) audio.playDrum('shaker');
        step = (step + 1) % pattern.steps;
      }, stepMs);
      return () => window.clearInterval(id);
    }
    if (selectedSoundtrack.type === 'sheet') {
      const score = (selectedSoundtrack.data as { score?: Score })?.score;
      if (!score || !score.notes.length) return;
      const beatMs = Math.max(160, Math.round(60000 / Math.max(60, score.tempo || 110)));
      let idx = 0;
      const id = window.setInterval(() => {
        const note = score.notes[idx];
        if (note && note.p !== null) {
          audio.playTone(semitoneToFreq(note.p), 'kalimba', 0.28, 0.12);
        }
        idx = (idx + 1) % score.notes.length;
      }, beatMs);
      return () => window.clearInterval(id);
    }
    return undefined;
  }, [soundtrackPlaying, selectedSoundtrack]);

  // Live physics tick for floating boats, yarn hangers, wind breeze, wet-glue crumb capture
  useEffect(() => {
    if (calm) return;
    let frame = 0;
    const id = window.setInterval(() => {
      frame += 1;
      const t = frame * 0.04;
      setWavePhase(t);
      setDioramaSilent(prev => {
        const stepped = stepDioramaPhysics(prev, debrisRef.current, t);
        if (stepped.debris !== debrisRef.current) {
          debrisRef.current = stepped.debris;
          setDebris(stepped.debris);
        }
        return { ...prev, props: stepped.props };
      });
    }, 65);
    return () => window.clearInterval(id);
  }, [calm]);

  // Record actor positions every 100ms while recording
  useEffect(() => {
    if (!recording) return;
    recordStartRef.current = performance.now();
    setFrames([]);
    const id = window.setInterval(() => {
      const t = performance.now() - recordStartRef.current;
      const snap: StageRecordingFrame = {
        t,
        actors: actorsRef.current.map(a => ({ uid: a.uid, x: a.x, y: a.y })),
      };
      setFrames(prev => (prev.length < 180 ? [...prev, snap] : prev));
    }, 100);
    return () => window.clearInterval(id);
  }, [recording]);

  // Replay recorded puppet show
  useEffect(() => {
    if (!replaying || frames.length === 0) return;
    let idx = 0;
    const id = window.setInterval(() => {
      const frame = frames[idx];
      if (!frame) {
        setReplaying(false);
        return;
      }
      setActorsSilent(prev =>
        prev.map(actor => {
          const hit = frame.actors.find(fa => fa.uid === actor.uid);
          return hit ? { ...actor, x: hit.x, y: hit.y } : actor;
        })
      );
      idx++;
      if (idx >= frames.length) {
        setReplaying(false);
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [replaying, frames]);

  function addActor(creationId: string) {
    if (actors.length >= 6) return;
    audio.playPaperTap(calm);
    setActors(prev => [
      ...prev,
      {
        uid: makeHexId(),
        creationId,
        x: 160 + prev.length * 82,
        y: 255,
        scale: 0.86,
        flip: false,
      },
    ]);
  }

  function addTerrain(kind: DioramaTerrainKind) {
    audio.playPaperTap(calm);
    const layer = createTerrainLayer(kind);
    setDiorama(prev => ({ ...prev, layers: [...prev.layers, layer] }));
    setStageNotice(`Layered ${layer.label} onto the ${layer.plane} shadowbox plane.`);
  }

  function addFeltProp(kind: DioramaPropKind) {
    audio.playPaperTap(calm);
    const x = 190 + ((diorama.props.length * 103) % 410);
    const y =
      kind === 'yarn_cloud' || kind === 'paper_sun' || kind === 'crescent_moon' || kind === 'glowing_lantern'
        ? 105
        : 175;
    const prop = createDioramaProp(kind, x, y);
    setDiorama(prev => ({ ...prev, props: [...prev.props, prop] }));
    setSelectedPropId(prop.id);
    setActiveTool('move');
    setActiveGlue(null);
    setStageNotice(
      prop.glue === 'none'
        ? `Dropped ${prop.label} onto the stage with live gravity and water buoyancy.`
        : `Placed ${prop.label} (${prop.glue.replace('_', ' ')}).`
    );
  }

  function addCustomAssetProp(asset: CustomAsset) {
    audio.playPaperTap(calm);
    const x = 210 + ((diorama.props.length * 97) % 380);
    const y = 180;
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
    setDiorama(prev => ({ ...prev, props: [...prev.props, customProp] }));
    setSelectedPropId(customProp.id);
    setSelectedActorUid(null);
    setStageNotice(`Placed your custom cutout "${asset.name}" onto the theatre stage.`);
  }

  function updateProp(id: string, patch: Partial<DioramaProp>) {
    setDiorama(prev => ({
      ...prev,
      props: prev.props.map(p => (p.id === id ? { ...p, ...patch } : p)),
    }));
  }

  function handleMoveProp(id: string, x: number, y: number) {
    setDioramaSilent(prev => ({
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
      setStageNotice(res.message);
      return;
    }
    if (activeTool !== 'move' && activeTool !== 'pin_punch') {
      audio.playTone(activeTool === 'scissors' ? 520 : 390, 'pluck', 0.12);
      const res = applyToolToProp(prop, activeTool, Date.now());
      updateProp(prop.id, res.prop);
      if (res.debris.length > 0) {
        setDebris(prev => [...prev.slice(-28), ...res.debris]);
      }
      if (res.message) setStageNotice(res.message);
    }
  }

  function handleStageClick(x: number, y: number) {
    if (activeTool === 'pin_punch') {
      audio.playTone(740, 'chime', 0.14);
      const hole = pokeSkyPinhole(x, y);
      setDiorama(prev => ({ ...prev, pinholes: [...prev.pinholes.slice(-36), hole] }));
      setStageNotice('Poked a glowing backlit pinhole star into the theatre sky.');
    } else {
      setSelectedPropId(null);
    }
  }

  function handleStagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingUid || !stageWrapRef.current) return;
    const rect = stageWrapRef.current.getBoundingClientRect();
    const x = Math.max(40, Math.min(720, ((e.clientX - rect.left) / rect.width) * 760));
    const y = Math.max(50, Math.min(390, ((e.clientY - rect.top) / rect.height) * 430));
    setActorsSilent(prev => prev.map(a => (a.uid === draggingUid ? { ...a, x, y } : a)));
  }

  function saveShow() {
    const payload: StoryStageData = {
      type: 'stage',
      backdropId: diorama.skyId,
      actors,
      props: legacyProps,
      frames,
      diorama,
      voiceoverMediaId,
    };
    onSaveScene(showName.trim() || 'My Puppet Show', 'stage', payload as unknown as Record<string, unknown>);
    setSavedNotice(true);
    audio.playTone(587.33, 'chime', 0.25);
    window.setTimeout(() => setSavedNotice(false), 2000);
  }

  return (
    <main className="dw-desk-shell" data-testid="story-stage-screen">
      <TopBar
        title="Story Stage"
        icon="stage"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              aria-label="Puppet show title"
              value={showName}
              maxLength={28}
              onChange={e => setShowName(e.target.value)}
              className="rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-1.5 text-sm font-bold text-[#2b2a33] w-40 sm:w-48"
            />
            <button
              type="button"
              data-testid="stage-undo-btn"
              disabled={!stageHistory.canUndo}
              onClick={() => {
                audio.playPaperTap(calm);
                stageHistory.undo();
              }}
              aria-label="Undo stage change"
              className="dw-btn min-h-[38px] py-1 px-2.5 text-xs"
            >
              <Pic name="undo" size={16} />
              <span>Undo</span>
            </button>
            <button
              type="button"
              data-testid="stage-redo-btn"
              disabled={!stageHistory.canRedo}
              onClick={() => {
                audio.playPaperTap(calm);
                stageHistory.redo();
              }}
              aria-label="Redo stage change"
              className="dw-btn min-h-[38px] py-1 px-2.5 text-xs"
            >
              <span>Redo</span>
            </button>
            {onOpenDioramaStudio && (
              <button
                type="button"
                data-testid="stage-open-diorama"
                onClick={() => onOpenDioramaStudio(showName.trim() || 'Stage Backdrop', diorama)}
                className="dw-btn dw-btn-sun"
              >
                <Pic name="scissors" size={18} />
                <span>Edit Diorama</span>
              </button>
            )}
            <button type="button" onClick={saveShow} className="dw-btn dw-btn-leaf">
              <Pic name="save" size={18} />
              <span>{savedNotice ? 'Saved!' : 'Save'}</span>
            </button>
          </div>
        }
      />

      <div className={isMobileMode ? 'space-y-4' : 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'}>
        <section className={`${isMobileMode ? '' : 'lg:col-span-7'} dw-dotted-sheet p-3.5 sm:p-4 space-y-3.5`}>
          {/* Interactive Multi-Plane Backlit Paper Puppet Theatre */}
          <div
            ref={stageWrapRef}
            onPointerMove={handleStagePointerMove}
            onPointerUp={() => setDraggingUid(null)}
            onPointerLeave={() => setDraggingUid(null)}
            className="relative"
          >
            <DioramaStageCanvas
              scene={diorama}
              debris={debris}
              activeTool={activeTool}
              activeGlue={activeGlue}
              selectedPropId={selectedPropId}
              wavePhase={wavePhase}
              calm={calm}
              showCurtains
              onSelectProp={setSelectedPropId}
              onMoveProp={handleMoveProp}
              onPropInteract={handlePropInteract}
              onStageClick={handleStageClick}
            >
              {/* Legacy flat paper stamps (if opened from older save) */}
              {legacyProps.map(pr => {
                const stamp = PAPER_STAMPS.find(s => s.id === pr.stampId);
                if (!stamp) return null;
                return (
                  <button
                    key={pr.id}
                    type="button"
                    title="Tap to remove stamp"
                    onClick={() => setLegacyProps(prev => prev.filter(p => p.id !== pr.id))}
                    style={{
                      left: `${(pr.x / 760) * 100}%`,
                      top: `${(pr.y / 430) * 100}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className="absolute z-[13] h-14 w-14 bg-transparent border-0 p-0 cursor-pointer"
                  >
                    <img
                      src={stamp.dataUri}
                      alt={stamp.label}
                      className="h-full w-full object-contain drop-shadow-[2px_3px_0_rgba(43,42,51,0.35)]"
                    />
                  </button>
                );
              })}

              {/* Draggable Cut-Paper Puppet Cast + Paper Speech Bubbles + Custom Moves */}
              {actors.map(actor => {
                const cr = creations.find(c => c.id === actor.creationId);
                if (!cr) return null;
                const isSelected = selectedActorUid === actor.uid;
                const activeMoveState = actorMoves[actor.uid];
                const crMoves =
                  cr.customMoves && cr.customMoves.length > 0
                    ? cr.customMoves
                    : cr.craftRecipe?.customMoves && cr.craftRecipe.customMoves.length > 0
                    ? cr.craftRecipe.customMoves
                    : getDefaultMovesForBody(cr.craftRecipe?.body ?? 'frog');
                const runningMove = activeMoveState
                  ? crMoves.find(m => m.id === activeMoveState.moveId) ?? null
                  : null;
                let moveTransform = '';
                if (!calm && runningMove && activeMoveState) {
                  const cycleMs = Math.max(420, 1500 / runningMove.speed);
                  const phase01 = ((moveNow - activeMoveState.startedAt) % cycleMs) / cycleMs;
                  const f = evaluateCustomMoveFrame(runningMove, phase01);
                  moveTransform = `translate(${f.translateX}px, ${f.translateY}px) rotate(${f.rotateDeg}deg) scale(${(
                    (actor.flip ? -1 : 1) * f.scaleX
                  ).toFixed(3)}, ${f.scaleY.toFixed(3)})`;
                } else {
                  moveTransform = `scaleX(${actor.flip ? -1 : 1})`;
                }
                return (
                  <div
                    key={actor.uid}
                    role="button"
                    tabIndex={0}
                    data-testid={`stage-actor-${actor.uid}`}
                    aria-label={`Move ${cr.name}`}
                    onPointerDown={e => {
                      e.stopPropagation();
                      setSelectedActorUid(actor.uid);
                      setSelectedPropId(null);
                      setDraggingUid(actor.uid);
                    }}
                    onDoubleClick={() =>
                      setActors(prev =>
                        prev.map(a => (a.uid === actor.uid ? { ...a, flip: !a.flip } : a))
                      )
                    }
                    style={{
                      left: `${(actor.x / 760) * 100}%`,
                      top: `${(actor.y / 430) * 100}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    className={`absolute z-[15] h-28 w-28 sm:h-32 sm:w-32 cursor-grab active:cursor-grabbing ${
                      isSelected ? 'ring-2 ring-[#3f9b5f] rounded-2xl' : ''
                    }`}
                  >
                    {actor.speech && (
                      <div
                        data-testid={`actor-speech-bubble-${actor.uid}`}
                        className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 whitespace-nowrap max-w-[200px] truncate rounded-xl border-2 border-[#2b2a33] bg-[#fffaf0] px-2.5 py-1 text-xs font-bold text-[#2b2a33] shadow-[2px_3px_0_rgba(43,42,51,0.3)]"
                      >
                        {actor.speech}
                      </div>
                    )}
                    <img
                      src={cr.cutout_url}
                      alt={cr.name}
                      draggable={false}
                      style={{ transform: moveTransform }}
                      className="h-full w-full object-contain drop-shadow-[3px_5px_0_rgba(43,42,51,0.45)]"
                    />
                  </div>
                );
              })}

              {recording && (
                <div className="absolute top-6 left-9 z-[30] rounded-lg bg-[#e2574c] px-3 py-1 text-xs font-bold text-[#fffaf0]">
                  Recording show ({frames.length} steps)
                </div>
              )}
            </DioramaStageCanvas>
          </div>

          {/* Mobile Touch-Lite Sheet Launcher */}
          {isMobileMode && (
            <div data-testid="stage-mobile-quickbar" className="grid grid-cols-4 gap-1.5">
              {(
                [
                  ['backdrop', 'Backdrop'],
                  ['props', 'Props'],
                  ['tools', 'Glues'],
                  ['cast', 'Puppets'],
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  data-testid={`stage-mobile-open-${tab}`}
                  onClick={() => {
                    audio.playPaperTap(calm);
                    setBenchTab(tab);
                    setMobileBenchOpen(true);
                  }}
                  className="rounded-xl border-2 border-[#b47d19] bg-[#f4b63f] px-1.5 py-2.5 text-xs font-bold text-[#2b2a33] shadow-[inset_0_2px_0_rgba(255,255,255,0.4),1px_3px_0_rgba(122,82,16,0.38)] active:scale-95 transition-transform text-center truncate"
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {/* Record / Play + Quick Craft Tool Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setReplaying(false);
                  setRecording(r => !r);
                }}
                className={`dw-btn ${recording ? 'dw-btn-berry' : ''}`}
              >
                <Pic name={recording ? 'stop' : 'record'} size={18} />
                <span>{recording ? 'Stop recording' : 'Record show'}</span>
              </button>
              <button
                type="button"
                disabled={frames.length === 0}
                onClick={() => {
                  setRecording(false);
                  setReplaying(r => !r);
                }}
                className={`dw-btn ${replaying ? 'dw-btn-sun' : 'dw-btn-leaf'}`}
              >
                <Pic name={replaying ? 'stop' : 'play'} size={18} />
                <span>{replaying ? 'Playing...' : 'Play show'}</span>
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-1">
              {DIORAMA_TOOLS.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveTool(t.id);
                    setActiveGlue(null);
                    setStageNotice(`${t.label}: ${t.hint}`);
                  }}
                  className={`dw-btn min-h-[34px] py-1 px-2 text-xs ${
                    activeTool === t.id && activeGlue === null ? 'dw-btn-berry' : ''
                  }`}
                >
                  {t.short}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] px-3 py-2 text-xs font-semibold text-[#2b2a33]">
            {stageNotice}
          </div>

          <StoryVideoRecorderBar
            showTitle={showName}
            diorama={diorama}
            actors={actors}
            creations={creations}
            wavePhase={wavePhase}
            allowMicrophone={allowMicrophone}
            ownerProfileId={activeProfileId}
            calm={calm}
            onMovieRecorded={onMovieRecorded}
            onNotice={setStageNotice}
            onOpenScreeningRoom={onOpenScreeningRoom}
          />

          {/* Selected Puppet Speech Bubble Composer */}
          {selectedActor && (
            <div
              data-testid="puppet-speech-editor"
              className="rounded-xl border-2 border-[#3f9b5f] bg-[#f1fae8] p-3 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#2b2a33]">
                  Puppet Speech Bubble ({creations.find(c => c.id === selectedActor.creationId)?.name ?? 'Puppet'})
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActors(prev =>
                        prev.map(a => (a.uid === selectedActor.uid ? { ...a, flip: !a.flip } : a))
                      )
                    }
                    className="dw-btn min-h-[28px] py-0.5 px-2 text-[11px]"
                  >
                    Flip
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActors(prev => prev.filter(a => a.uid !== selectedActor.uid));
                      setSelectedActorUid(null);
                    }}
                    className="rounded-lg border border-[#e2574c]/40 bg-[#fffaf0] px-2 py-0.5 text-[11px] font-bold text-[#c83f35]"
                  >
                    Remove Puppet
                  </button>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  data-testid="puppet-speech-input"
                  aria-label="Puppet speech bubble line"
                  maxLength={48}
                  value={selectedActor.speech ?? ''}
                  placeholder="Type what this puppet says..."
                  onChange={e => {
                    const val = e.target.value;
                    setActors(prev =>
                      prev.map(a => (a.uid === selectedActor.uid ? { ...a, speech: val } : a))
                    );
                  }}
                  className="flex-1 min-w-[180px] rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-1.5 text-xs font-bold text-[#2b2a33]"
                />
                {selectedActor.speech && (
                  <button
                    type="button"
                    onClick={() =>
                      setActors(prev =>
                        prev.map(a => (a.uid === selectedActor.uid ? { ...a, speech: '' } : a))
                      )
                    }
                    className="dw-btn min-h-[32px] py-1 px-2.5 text-xs"
                  >
                    Clear
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1">
                {QUICK_SPEECH_LINES.map(line => (
                  <button
                    key={line}
                    type="button"
                    onClick={() => {
                      audio.playPaperTap(calm);
                      setActors(prev =>
                        prev.map(a => (a.uid === selectedActor.uid ? { ...a, speech: line } : a))
                      );
                    }}
                    className="rounded-lg border border-[#2b2a33]/18 bg-[#fffaf0] px-2 py-0.5 text-[11px] font-bold text-[#2b2a33] hover:bg-[#ffe9c4]"
                  >
                    {line}
                  </button>
                ))}
              </div>
              {(() => {
                const selectedCr = creations.find(c => c.id === selectedActor.creationId);
                if (!selectedCr) return null;
                const puppetMoves =
                  selectedCr.customMoves && selectedCr.customMoves.length > 0
                    ? selectedCr.customMoves
                    : selectedCr.craftRecipe?.customMoves && selectedCr.craftRecipe.customMoves.length > 0
                    ? selectedCr.craftRecipe.customMoves
                    : getDefaultMovesForBody(selectedCr.craftRecipe?.body ?? 'frog');
                const currentMoveId = actorMoves[selectedActor.uid]?.moveId ?? null;
                return (
                  <div
                    data-testid="stage-actor-moves"
                    className="pt-2 border-t border-[#3f9b5f]/25 flex flex-wrap items-center gap-1.5"
                  >
                    <span className="text-[11px] font-bold text-[#2b2a33] mr-1">
                      Custom Moves:
                    </span>
                    {puppetMoves.map(mv => {
                      const active = currentMoveId === mv.id;
                      return (
                        <button
                          key={mv.id}
                          type="button"
                          onClick={() => {
                            if (active) {
                              setActorMoves(prev => {
                                const next = { ...prev };
                                delete next[selectedActor.uid];
                                return next;
                              });
                            } else {
                              playCustomMoveSound(mv.sound, calm);
                              setActorMoves(prev => ({
                                ...prev,
                                [selectedActor.uid]: { moveId: mv.id, startedAt: performance.now() },
                              }));
                            }
                          }}
                          className={`dw-btn min-h-[30px] py-0.5 px-2.5 text-[11px] whitespace-nowrap ${
                            active ? 'dw-btn-sky' : 'dw-btn-sun'
                          }`}
                        >
                          {active ? `Stop ${mv.name}` : mv.name}
                        </button>
                      );
                    })}
                  </div>
                );
              })()}
            </div>
          )}

          {/* Tactile Foley Soundboard + Live Studio Soundtrack */}
          <div
            data-testid="foley-soundboard"
            className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#2b2a33]">
                Stage Foley Soundboard &amp; Show Music
              </span>
              {savedMusicScenes.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    aria-label="Choose show soundtrack"
                    data-testid="stage-soundtrack-select"
                    value={selectedSoundtrack?.id ?? ''}
                    onChange={e => setSoundtrackId(e.target.value)}
                    className="rounded-lg border border-[#2b2a33]/25 bg-white px-2 py-1 text-xs font-bold text-[#2b2a33] max-w-[170px]"
                  >
                    {savedMusicScenes.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.name}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    data-testid="stage-soundtrack-toggle"
                    onClick={() => {
                      setSoundtrackPlaying(p => !p);
                      setStageNotice(
                        soundtrackPlaying
                          ? 'Stopped show soundtrack.'
                          : `Playing soundtrack "${selectedSoundtrack?.name ?? 'Studio Tune'}".`
                      );
                    }}
                    className={`dw-btn min-h-[32px] py-0.5 px-2.5 text-xs ${
                      soundtrackPlaying ? 'dw-btn-berry' : 'dw-btn-leaf'
                    }`}
                  >
                    <Pic name={soundtrackPlaying ? 'stop' : 'music'} size={14} />
                    <span>{soundtrackPlaying ? 'Stop Music' : 'Play Music'}</span>
                  </button>
                </div>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {FOLEY_SOUNDS.map(fx => (
                <button
                  key={fx.id}
                  type="button"
                  data-testid={`foley-${fx.id}`}
                  onClick={() => {
                    playFoleySound(fx.id, calm);
                    setStageNotice(`Foley: ${fx.label} (${fx.shortHint})`);
                  }}
                  style={{ backgroundColor: fx.accent }}
                  className="rounded-lg border-2 border-[#2b2a33]/18 px-2 py-1.5 text-left active:scale-95 transition-transform"
                >
                  <div className="text-[11px] font-bold text-[#2b2a33] truncate">{fx.label}</div>
                </button>
              ))}
            </div>

            {/* Custom Uploaded Audio Clips Soundbar */}
            <div
              data-testid="stage-custom-audio-strip"
              className="mt-2.5 pt-2.5 border-t border-[#2b2a33]/12 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-[#5d5560]">
                  Uploaded Audio Clips ({customAudioClips.length})
                </span>
                <div className="flex items-center gap-1.5">
                  <label className="dw-btn min-h-[30px] py-0.5 px-2.5 text-[11px] cursor-pointer whitespace-nowrap">
                    <span>+ Upload Audio</span>
                    <input
                      type="file"
                      accept="audio/*,.mp3,.wav,.m4a,.ogg,.webm"
                      className="sr-only"
                      onChange={handleQuickAudioUpload}
                    />
                  </label>
                  {onOpenImportHub && (
                    <button
                      type="button"
                      onClick={onOpenImportHub}
                      className="dw-btn min-h-[30px] py-0.5 px-2.5 text-[11px] whitespace-nowrap"
                    >
                      Import Hub
                    </button>
                  )}
                </div>
              </div>
              {customAudioClips.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {customAudioClips.map(clip => {
                    const isPlaying = playingClipId === clip.id;
                    return (
                      <button
                        key={clip.id}
                        type="button"
                        onClick={() => handleToggleCustomAudioClip(clip)}
                        className={`rounded-lg border-2 px-2.5 py-1 text-[11px] font-bold flex items-center gap-1.5 max-w-[200px] ${
                          isPlaying
                            ? 'border-[#e2574c] bg-[#f8d7d4] text-[#2b2a33]'
                            : 'border-[#3d8fd6]/40 bg-[#fffaf0] text-[#2b2a33] hover:bg-[#edf5fc]'
                        }`}
                      >
                        <Pic name={isPlaying ? 'stop' : 'play'} size={12} />
                        <span className="truncate">{clip.label}</span>
                        <span className="text-[10px] text-[#5d5560] tabular-nums shrink-0">
                          {formatByteSize(clip.byteSize)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="m-0 text-[11px] text-[#5d5560]">
                  Upload MP3, WAV, M4A, or OGG sound effects or music tracks to trigger during puppet shows.
                </p>
              )}
            </div>
          </div>

          <VoiceoverRecorderBar
            mediaId={voiceoverMediaId}
            label="Stage Voiceover Track"
            allowMicrophone={allowMicrophone}
            ownerProfileId={activeProfileId}
            linkedEntityId={initialScene?.id}
            compact
            onChangeMediaId={setVoiceoverMediaId}
            onRecorded={onVoiceoverRecorded}
          />

          {selectedProp && (
            <div className="rounded-xl border-2 border-[#f4b63f] bg-[#fff9e8] p-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#2b2a33]">
                Prop: {selectedProp.label} ({selectedProp.glue === 'none' ? 'free physics' : selectedProp.glue.replace('_', ' ')})
              </span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    updateProp(selectedProp.id, { scale: Math.min(1.5, Number((selectedProp.scale + 0.15).toFixed(2))) })
                  }
                  className="dw-btn min-h-[30px] py-0.5 px-2 text-xs"
                >
                  Bigger
                </button>
                <button
                  type="button"
                  onClick={() => updateProp(selectedProp.id, { flip: !selectedProp.flip })}
                  className="dw-btn min-h-[30px] py-0.5 px-2 text-xs"
                >
                  Flip
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const res = applyToolToProp(selectedProp, 'fuzz_brush', Date.now());
                    updateProp(selectedProp.id, res.prop);
                    setDebris(prev => [...prev.slice(-28), ...res.debris]);
                    setStageNotice(res.message);
                  }}
                  className="dw-btn dw-btn-leaf min-h-[30px] py-0.5 px-2 text-xs"
                >
                  Fluff Fuzz
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDiorama(prev => ({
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
            </div>
          )}
        </section>

        {/* RIGHT: Inline Backdrop Editor, Felt Props, Cast, and Glues (Bottom Sheet in Mobile Mode) */}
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
              data-testid={isMobileMode ? 'stage-mobile-sheet' : 'stage-desktop-bench'}
              onClick={e => e.stopPropagation()}
              className={
                isMobileMode
                  ? 'mx-auto w-full max-w-[520px] max-h-[72vh] overflow-y-auto rounded-t-3xl border-t-3 border-x-2 border-[#2b2a33]/25 bg-[#f7f1e1] px-4 pt-3 pb-24 shadow-[0_-8px_24px_rgba(58,36,14,0.3)] space-y-4'
                  : 'dw-dotted-sheet p-4 space-y-4'
              }
            >
              {isMobileMode && (
                <div className="flex items-center justify-between gap-2 pb-1">
                  <span className="text-sm font-bold text-[#2b2a33]">Stage Props &amp; Cast Tray</span>
                  <button
                    type="button"
                    data-testid="stage-mobile-sheet-close"
                    onClick={() => setMobileBenchOpen(false)}
                    className="dw-btn min-h-[34px] py-1 px-3 text-xs"
                  >
                    Done
                  </button>
                </div>
              )}
              <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#eadfc9] p-1">
            {(
              [
                ['backdrop', 'Backdrop'],
                ['props', 'Felt Props'],
                ['tools', 'Glues'],
                ['cast', 'Puppets'],
              ] as const
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                data-testid={`stage-tab-${tab}`}
                onClick={() => setBenchTab(tab)}
                className={`rounded-lg py-1.5 px-1.5 text-xs font-bold transition-colors ${
                  benchTab === tab
                    ? 'bg-[#2b2a33] text-[#fffaf0]'
                    : 'text-[#2b2a33] hover:bg-[#fffaf0]/60'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {benchTab === 'backdrop' && (
            <div className="space-y-3.5">
              <div>
                <h2 className="m-0 mb-2 text-sm font-bold text-[#2b2a33]">
                  Shadowbox Backdrops ({STAGE_BACKDROPS.length}) &amp; Paper Skies
                </h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
                  {DIORAMA_SKIES.map(bg => (
                    <button
                      key={bg.id}
                      type="button"
                      data-testid={`stage-sky-${bg.id}`}
                      onClick={() => {
                        audio.playPaperTap(calm);
                        setDiorama(prev => ({ ...prev, skyId: bg.id }));
                        setStageNotice(`Switched backdrop to ${bg.label}.`);
                      }}
                      className={`rounded-xl overflow-hidden border-2 p-1 text-left bg-[#fffaf0] ${
                        diorama.skyId === bg.id ? 'border-[#3f9b5f] ring-2 ring-[#3f9b5f]/30' : 'border-[#2b2a33]/15'
                      }`}
                    >
                      {bg.kind === 'photo' && bg.imageUrl ? (
                        <img src={bg.imageUrl} alt={bg.label} className="h-11 w-full object-cover rounded-lg" />
                      ) : (
                        <div className="h-11 w-full rounded-lg border border-[#2b2a33]/15" style={{ background: bg.gradient }} />
                      )}
                      <div className="text-[11px] font-bold text-[#2b2a33] mt-1 truncate px-0.5">{bg.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Seasonal Shadowbox Packs */}
              <div>
                <h3 className="m-0 mb-1.5 text-xs font-bold text-[#5d5560]">
                  Seasonal &amp; World Packs ({SEASONAL_SHADOWBOX_PACKS.length})
                </h3>
                <div className="grid grid-cols-2 gap-1.5">
                  {SEASONAL_SHADOWBOX_PACKS.map(pack => (
                    <button
                      key={pack.id}
                      type="button"
                      data-testid={`stage-seasonal-${pack.id}`}
                      onClick={() => {
                        audio.playPaperTap(calm);
                        setDiorama({
                          ...pack.dioramaTemplate,
                          layers: pack.dioramaTemplate.layers.map(l => ({ ...l })),
                          props: pack.dioramaTemplate.props.map(p => ({ ...p })),
                          pinholes: pack.dioramaTemplate.pinholes.map(h => ({ ...h })),
                        });
                        setStageNotice(`Loaded ${pack.title} seasonal shadowbox onto the theatre stage.`);
                      }}
                      className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-2 text-left hover:bg-[#ffe9c4]"
                    >
                      <div className="text-xs font-bold text-[#2b2a33] truncate">{pack.title}</div>
                      <div className="text-[10px] text-[#5d5560]">{pack.seasonLabel}</div>
                    </button>
                  ))}
                </div>
              </div>

              {savedDioramas.length > 0 && (
                <div>
                  <h3 className="m-0 mb-1.5 text-xs font-bold text-[#5d5560]">Your Saved Dioramas</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {savedDioramas.map(s => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => {
                          if (s.data) {
                            setDiorama(s.data as unknown as DioramaSceneData);
                            setStageNotice(`Loaded your custom diorama "${s.name}" onto the stage.`);
                          }
                        }}
                        className="dw-btn dw-btn-sun min-h-[34px] py-1 px-2.5 text-xs"
                      >
                        {s.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quick Inline Mountain / Felt Hill / Rippling Water Layering */}
              <div>
                <h3 className="m-0 mb-1.5 text-sm font-bold text-[#2b2a33]">
                  Layer Mountains, Felt Hills &amp; Water Live
                </h3>
                <div className="grid grid-cols-2 gap-1.5">
                  {DIORAMA_TERRAIN_CATALOG.slice(0, 6).map(t => (
                    <button
                      key={t.kind}
                      type="button"
                      data-testid={`stage-add-terrain-${t.kind}`}
                      onClick={() => addTerrain(t.kind)}
                      className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-2 text-left hover:bg-[#ffe9c4] flex items-center gap-2"
                    >
                      <span
                        className="h-5 w-5 rounded border border-[#2b2a33]/25 shrink-0"
                        style={{ backgroundColor: t.defaultColor }}
                      />
                      <span className="text-xs font-bold text-[#2b2a33] truncate">{t.label}</span>
                    </button>
                  ))}
                </div>
                {diorama.layers.length > 0 && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {diorama.layers.map(l => (
                      <button
                        key={l.id}
                        type="button"
                        title="Remove layer"
                        onClick={() =>
                          setDiorama(prev => ({
                            ...prev,
                            layers: prev.layers.filter(item => item.id !== l.id),
                          }))
                        }
                        className="rounded-lg border border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-0.5 text-[11px] font-bold text-[#2b2a33] hover:bg-[#ffd9d2]"
                      >
                        {l.label} x
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Lighting Mood + Backlight & Breeze */}
              <div className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3 space-y-2.5">
                <div className="grid grid-cols-4 gap-1">
                  {DIORAMA_LIGHTING.map(l => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setDiorama(prev => ({ ...prev, lighting: l.id }))}
                      className={`rounded-lg border py-1 px-1.5 text-[11px] font-bold ${
                        diorama.lighting === l.id
                          ? 'border-[#f4b63f] bg-[#ffe9c4]'
                          : 'border-[#2b2a33]/15 bg-white'
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-[#2b2a33]/10">
                  <span className="text-[11px] font-bold text-[#5d5560] mr-1">Weather:</span>
                  {DIORAMA_WEATHER_MODES.map(w => (
                    <button
                      key={w.id}
                      type="button"
                      data-testid={`stage-weather-${w.id}`}
                      onClick={() => {
                        audio.playPaperTap(calm);
                        setDiorama(prev => ({ ...prev, weather: w.id }));
                        if (w.id !== 'clear') onWeatherChanged?.();
                        setStageNotice(`Stage weather set to ${w.label}.`);
                      }}
                      className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold ${
                        (diorama.weather ?? 'clear') === w.id
                          ? 'bg-[#2b2a33] text-[#fffaf0] border-[#2b2a33]'
                          : 'bg-white text-[#2b2a33] border-[#2b2a33]/15'
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-[11px] font-bold text-[#2b2a33] flex flex-col gap-1">
                    <span>Backlight Glow ({diorama.backlightGlow}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={diorama.backlightGlow}
                      onChange={e =>
                        setDiorama(prev => ({ ...prev, backlightGlow: Number(e.target.value) }))
                      }
                    />
                  </label>
                  <label className="text-[11px] font-bold text-[#2b2a33] flex flex-col gap-1">
                    <span>Stage Breeze ({diorama.breeze}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={diorama.breeze}
                      onChange={e =>
                        setDiorama(prev => ({ ...prev, breeze: Number(e.target.value) }))
                      }
                    />
                  </label>
                </div>
              </div>
            </div>
          )}

          {benchTab === 'props' && (
            <div className="space-y-3">
              {customAssets.length > 0 && (
                <div>
                  <h2 className="m-0 mb-1.5 text-xs font-bold text-[#3f9b5f]">
                    Your Custom Stickers &amp; Photo Cutouts ({customAssets.length})
                  </h2>
                  <div className="grid grid-cols-3 gap-2">
                    {customAssets.slice(0, 9).map(asset => (
                      <button
                        key={asset.id}
                        type="button"
                        data-testid={`stage-add-custom-${asset.id}`}
                        onClick={() => addCustomAssetProp(asset)}
                        className="rounded-xl border-2 border-[#3f9b5f]/40 bg-[#f1fae8] p-1.5 text-center hover:bg-[#d6f0c2]"
                      >
                        <img
                          src={asset.dataUrl}
                          alt={asset.name}
                          className="h-11 w-11 mx-auto object-contain"
                        />
                        <div className="mt-1 text-[10px] font-bold text-[#2b2a33] truncate">
                          {asset.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <h2 className="m-0 mb-2 text-sm font-bold text-[#2b2a33]">
                  Felt, Cardboard &amp; Origami Props ({DIORAMA_PROP_CATALOG.length})
                </h2>
                <div className="grid grid-cols-3 gap-2 max-h-[380px] overflow-y-auto pr-1">
                  {DIORAMA_PROP_CATALOG.map(item => (
                    <button
                      key={item.kind}
                      type="button"
                      data-testid={`stage-add-prop-${item.kind}`}
                      onClick={() => addFeltProp(item.kind)}
                      className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-1.5 text-center hover:bg-[#ffe9c4]"
                    >
                      <img
                        src={propTemplatePreviewUri(item.kind)}
                        alt={item.label}
                        className="h-12 w-12 mx-auto object-contain"
                      />
                      <div className="mt-1 text-[11px] font-bold text-[#2b2a33] leading-tight truncate">
                        {item.label}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {benchTab === 'tools' && (
            <div className="space-y-3">
              <h2 className="m-0 text-sm font-bold text-[#2b2a33]">
                Glues &amp; Fasteners (Tap a Prop to Apply)
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {DIORAMA_GLUES.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => {
                      setActiveGlue(prev => (prev === g.id ? null : g.id));
                      audio.playPaperTap(calm);
                      if (selectedProp) {
                        const res = applyGlueToProp(selectedProp, g.id);
                        updateProp(selectedProp.id, res.prop);
                        setStageNotice(res.message);
                      } else {
                        setStageNotice(`${g.label} ready. Tap any felt prop on stage to apply.`);
                      }
                    }}
                    className={`rounded-xl border-2 p-2 text-left ${
                      activeGlue === g.id
                        ? 'border-[#3f9b5f] bg-[#d6f0c2]'
                        : 'border-[#2b2a33]/15 bg-[#fffaf0]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span
                        className="h-3.5 w-3.5 rounded-full border border-[#2b2a33]/30 shrink-0"
                        style={{ backgroundColor: g.swatch }}
                      />
                      <span className="text-xs font-bold text-[#2b2a33]">{g.label}</span>
                    </div>
                    <p className="m-0 mt-1 text-[10px] text-[#5d5560] leading-snug">{g.hint}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {benchTab === 'cast' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h2 className="m-0 text-sm font-bold text-[#2b2a33]">Add Puppet Cast</h2>
                {onAddCustomAsset && (
                  <button
                    type="button"
                    data-testid="stage-open-photo-cutout"
                    onClick={() => setPhotoCutoutOpen(true)}
                    className="dw-btn dw-btn-sun min-h-[34px] py-1 px-2.5 text-xs"
                  >
                    <Pic name="scissors" size={14} />
                    <span>Photo to Cutout</span>
                  </button>
                )}
              </div>
              <p className="m-0 text-[11px] text-[#5d5560]">
                Tap any puppet on stage to give it a paper speech bubble!
              </p>
              <div className="grid grid-cols-2 gap-2 max-h-[380px] overflow-y-auto pr-1">
                {castPool.map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => addActor(c.id)}
                    className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-2 flex items-center gap-2 text-left hover:bg-[#d6f0c2]"
                  >
                    <img src={c.cutout_url} alt={c.name} className="h-11 w-11 object-contain shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#2b2a33] truncate">{c.name}</div>
                      <div className="text-[10px] text-[#5d5560]">Tap to add to stage</div>
                    </div>
                  </button>
                ))}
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
        ownerProfileId={activeProfileId}
        calm={calm}
        onClose={() => setPhotoCutoutOpen(false)}
        onSaveCutoutAsset={asset => {
          onAddCustomAsset?.(asset);
          addCustomAssetProp(asset);
          setPhotoCutoutOpen(false);
        }}
      />
    </main>
  );
}
