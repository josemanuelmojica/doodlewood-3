import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CraftMovesPanel, playCustomMoveSound } from '../components/CraftMovesPanel';
import { PhotoCutoutModal } from '../components/PhotoCutoutModal';
import { PluckedPartsTray } from '../components/PluckedPartsTray';
import { TopBar } from '../components/TopBar';
import {
  ASSET_PACK_STANDARD,
  CRAFT_ACCESSORIES,
  CRAFT_BODIES,
  CRAFT_CATALOG_SIZE,
  CRAFT_EYES,
  CRAFT_HEADGEAR,
  CRAFT_MOUTHS,
  CRAFT_PALETTES,
  CRAFT_PART_SLOTS,
  craftRecipeToDataUri,
  createEmptyPhysicsState,
  evaluateCustomMoveFrame,
  evaluateScissorCut,
  getBodyRig,
  getDefaultMovesForBody,
  getPartHitRegions,
  GITHUB_CRAFT_RESOURCES,
  recipeFromSeed,
  renderCraftSvg,
  renderPartThumbnailUri,
  stepCraftPhysics,
  TOTAL_COMBINATORIAL_VARIANTS,
} from '../core/craftEngine';
import { audio } from '../core/music';
import { guessSkeleton } from '../core/platformer';
import { CRAFT_MATERIALS } from '../core/textures';
import { Pic } from '../data/icons';
import { useUndoHistory } from '../hooks/useUndoHistory';
import { makeHexId } from '../storage';
import type {
  CraftMaterialId,
  CraftPartSlot,
  CraftPartTransform,
  CraftRecipe,
  Creation,
  CustomAsset,
  CustomCharacterMove,
  MaterialPhysicsState,
} from '../types';

interface CraftBoxScreenProps {
  initialRecipe?: CraftRecipe | null;
  editingCreation?: Creation | null;
  customAssets: CustomAsset[];
  allowCamera?: boolean;
  activeProfileId?: string;
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onSaveCreation: (creation: Creation) => void;
  onUpdateCreation?: (updated: Creation) => void;
  onPlayCreation?: (id: string) => void;
  onOpenStoryStage?: (creation: Creation) => void;
  onAddCustomAsset: (asset: CustomAsset) => void;
  onOpenExport: (recipe: CraftRecipe) => void;
  onOpenPrintStudio?: (recipe: CraftRecipe) => void;
  onOpenImportHub?: () => void;
  onScissorCut?: () => void;
  onCutoutImported?: () => void;
  onAnnounce?: (text: string) => void;
}

type MatMode = 'pluck' | 'scissors' | 'moves';

function normalizeInitialRecipe(initial?: CraftRecipe | null): CraftRecipe {
  const base = initial ?? {
    ...recipeFromSeed(42),
    body: 'frog' as const,
    eyes: 'googly' as const,
    headgear: 'crown' as const,
    accessory: 'cape' as const,
    material: 'felt' as const,
  };
  return {
    ...base,
    customMoves:
      base.customMoves && base.customMoves.length > 0
        ? base.customMoves
        : getDefaultMovesForBody(base.body),
  };
}

export function CraftBoxScreen({
  initialRecipe,
  editingCreation,
  customAssets,
  allowCamera = true,
  activeProfileId,
  calm,
  onToggleCalm,
  onHome,
  onSaveCreation,
  onUpdateCreation,
  onPlayCreation,
  onOpenStoryStage,
  onAddCustomAsset,
  onOpenExport,
  onOpenPrintStudio,
  onOpenImportHub,
  onScissorCut,
  onCutoutImported,
  onAnnounce,
}: CraftBoxScreenProps) {
  const {
    state: recipe,
    setWithHistory: setRecipe,
    setSilent: setRecipeSilent,
    reset: resetRecipeHistory,
    undo,
    redo,
    canUndo,
    canRedo,
  } = useUndoHistory<CraftRecipe>(() => normalizeInitialRecipe(initialRecipe), {
    maxDepth: 35,
  });

  const [physics, setPhysics] = useState<MaterialPhysicsState>(() => createEmptyPhysicsState());
  const [matMode, setMatMode] = useState<MatMode>('pluck');
  const [activeTab, setActiveTab] = useState<'build' | 'moves' | 'scissors' | 'upload'>('build');
  const [selectedSlot, setSelectedSlot] = useState<CraftPartSlot | null>('headgear');
  const [hoveredSlot, setHoveredSlot] = useState<CraftPartSlot | null>(null);
  const [dragPart, setDragPart] = useState<{
    slot: CraftPartSlot;
    startSvgX: number;
    startSvgY: number;
    origDx: number;
    origDy: number;
    moved: boolean;
    pluckReady: boolean;
  } | null>(null);

  const [dragCut, setDragCut] = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(
    null
  );
  const [selectedMoveId, setSelectedMoveId] = useState<string>(
    () => normalizeInitialRecipe(initialRecipe).customMoves?.[0]?.id ?? 'mv-1'
  );
  const [playingMoveId, setPlayingMoveId] = useState<string | null>(null);
  const [movePhase, setMovePhase] = useState(0);

  const [catalogSearch, setCatalogSearch] = useState('');
  const [catalogPage, setCatalogPage] = useState(0);
  const [uploadMaterial, setUploadMaterial] = useState<CraftMaterialId>('mulberry');
  const [uploadCategory, setUploadCategory] = useState<CustomAsset['category']>('prop');
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [photoCutoutOpen, setPhotoCutoutOpen] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);

  // Sync if an adventure, shelf edit, or natural-language command injects a fresh recipe
  useEffect(() => {
    if (initialRecipe) {
      const normalized = normalizeInitialRecipe(initialRecipe);
      resetRecipeHistory(normalized);
      setPhysics(createEmptyPhysicsState());
      setSelectedMoveId(normalized.customMoves?.[0]?.id ?? 'mv-1');
      setPlayingMoveId(null);
    }
  }, [initialRecipe, resetRecipeHistory]);

  // Live Custom Move preview clock on the cutting mat
  const moves = useMemo(
    () =>
      recipe.customMoves && recipe.customMoves.length > 0
        ? recipe.customMoves
        : getDefaultMovesForBody(recipe.body),
    [recipe.customMoves, recipe.body]
  );

  const playingMove = useMemo(
    () => moves.find(m => m.id === playingMoveId) ?? null,
    [moves, playingMoveId]
  );

  useEffect(() => {
    if (!playingMove || calm) {
      setMovePhase(0);
      return;
    }
    const stepMs = 40;
    const id = window.setInterval(() => {
      setMovePhase(prev => (prev + 0.032 * playingMove.speed) % 1);
    }, stepMs);
    return () => window.clearInterval(id);
  }, [playingMove, calm]);

  // Animate tabletop gravity & rolling physics for popped googly beads and glitter crumbs
  useEffect(() => {
    const hasActiveMotion =
      physics.looseBeads.some(b => !b.resting) ||
      physics.debris.some(d => d.y < 292 - d.size || Math.abs(d.vy) > 0.3);
    if (!hasActiveMotion) return;

    if (calm) {
      setPhysics(prev => {
        let s = prev;
        for (let i = 0; i < 60; i++) s = stepCraftPhysics(s);
        return s;
      });
      return;
    }

    const id = window.setInterval(() => {
      setPhysics(prev => stepCraftPhysics(prev));
    }, 32);
    return () => window.clearInterval(id);
  }, [physics.looseBeads, physics.debris, calm]);

  const currentMaterialSpec = useMemo(
    () => CRAFT_MATERIALS.find(m => m.id === recipe.material) ?? CRAFT_MATERIALS[0],
    [recipe.material]
  );

  const svgMarkup = useMemo(() => renderCraftSvg(recipe, physics), [recipe, physics]);
  const hitRegions = useMemo(() => getPartHitRegions(recipe), [recipe]);

  const liveMoveTransform = useMemo(() => {
    if (!playingMove || calm) {
      return { translateX: 0, translateY: 0, rotateDeg: 0, scaleX: 1, scaleY: 1 };
    }
    return evaluateCustomMoveFrame(playingMove, movePhase);
  }, [playingMove, movePhase, calm]);

  const catalogSlice = useMemo(() => {
    const trimmed = catalogSearch.trim();
    const numeric = parseInt(trimmed.replace(/[^0-9]/g, ''), 10);
    if (trimmed && !Number.isNaN(numeric) && numeric >= 1 && numeric <= CRAFT_CATALOG_SIZE) {
      return [recipeFromSeed(numeric)];
    }
    const items: CraftRecipe[] = [];
    const base = catalogPage * 12 + 1;
    for (let i = 0; i < 12; i++) {
      const seed = ((base + i - 1) % CRAFT_CATALOG_SIZE) + 1;
      const r = recipeFromSeed(seed);
      if (
        !trimmed ||
        r.name.toLowerCase().includes(trimmed.toLowerCase()) ||
        r.body.includes(trimmed.toLowerCase()) ||
        r.material.includes(trimmed.toLowerCase())
      ) {
        items.push(r);
      }
    }
    return items.length > 0 ? items : [recipeFromSeed(1)];
  }, [catalogPage, catalogSearch]);

  function toSvgCoords(clientX: number, clientY: number): { x: number; y: number } {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return { x: 150, y: 150 };
    return {
      x: Math.max(0, Math.min(300, ((clientX - rect.left) / rect.width) * 300)),
      y: Math.max(0, Math.min(320, ((clientY - rect.top) / rect.height) * 320)),
    };
  }

  function hitTestPart(x: number, y: number): CraftPartSlot | null {
    // Check smallest/frontmost facial & wearable parts first
    const priority: CraftPartSlot[] = [
      'headgear',
      'eyes',
      'mouth',
      'cheeks',
      'accessory',
      'leftArm',
      'rightArm',
      'leftFoot',
      'rightFoot',
    ];
    for (const slot of priority) {
      const region = hitRegions.find(r => r.slot === slot && r.attached);
      if (!region) continue;
      const nx = (x - region.cx) / Math.max(12, region.rx);
      const ny = (y - region.cy) / Math.max(12, region.ry);
      if (nx * nx + ny * ny <= 1.15) return slot;
    }
    return null;
  }

  function applyCut(line: { x1: number; y1: number; x2: number; y2: number }) {
    const next = evaluateScissorCut(recipe, physics, line, Date.now());
    setPhysics(next);
    onScissorCut?.();
    if (!calm) {
      audio.playTone(next.looseBeads.length > physics.looseBeads.length ? 680 : 390, 'pluck', 0.14);
    }
    if (next.lastEventMessage && onAnnounce) {
      onAnnounce(next.lastEventMessage);
    }
  }

  function pluckSlot(slot: CraftPartSlot) {
    setRecipe(prev => {
      const hidden = new Set(prev.hiddenParts ?? []);
      hidden.add(slot);
      return { ...prev, hiddenParts: Array.from(hidden) };
    });
    setSelectedSlot(slot);
    if (!calm) audio.playTone(340, 'pluck', 0.13);
    const label = CRAFT_PART_SLOTS.find(s => s.id === slot)?.label ?? slot;
    onAnnounce?.(`Plucked ${label} off onto the parts tray.`);
  }

  function snapBackSlot(slot: CraftPartSlot) {
    setRecipe(prev => {
      const hidden = (prev.hiddenParts ?? []).filter(s => s !== slot);
      const next: CraftRecipe = {
        ...prev,
        hiddenParts: hidden,
        partOffsets: {
          ...(prev.partOffsets ?? {}),
          [slot]: { dx: 0, dy: 0, scale: prev.partOffsets?.[slot]?.scale ?? 1, rotation: 0 },
        },
      };
      if (slot === 'headgear' && next.headgear === 'none') {
        next.headgear = 'crown';
      }
      if (slot === 'accessory' && next.accessory === 'none') {
        next.accessory = 'cape';
      }
      return next;
    });
    setSelectedSlot(slot);
    if (!calm) audio.playTone(540, 'marimba', 0.14);
  }

  function swapSlotStyle(slot: CraftPartSlot, delta: 1 | -1) {
    setRecipe(prev => {
      const hidden = (prev.hiddenParts ?? []).filter(s => s !== slot);
      if (slot === 'headgear') {
        const opts = CRAFT_HEADGEAR.filter(h => h.id !== 'none');
        const idx = Math.max(0, opts.findIndex(h => h.id === prev.headgear));
        const next = opts[(idx + delta + opts.length) % opts.length];
        return { ...prev, headgear: next.id, hiddenParts: hidden };
      }
      if (slot === 'eyes') {
        const idx = Math.max(0, CRAFT_EYES.findIndex(e => e.id === prev.eyes));
        const next = CRAFT_EYES[(idx + delta + CRAFT_EYES.length) % CRAFT_EYES.length];
        return { ...prev, eyes: next.id, hiddenParts: hidden };
      }
      if (slot === 'mouth') {
        const idx = Math.max(0, CRAFT_MOUTHS.findIndex(m => m.id === prev.mouth));
        const next = CRAFT_MOUTHS[(idx + delta + CRAFT_MOUTHS.length) % CRAFT_MOUTHS.length];
        return { ...prev, mouth: next.id, hiddenParts: hidden };
      }
      if (slot === 'accessory') {
        const opts = CRAFT_ACCESSORIES.filter(a => a.id !== 'none');
        const idx = Math.max(0, opts.findIndex(a => a.id === prev.accessory));
        const next = opts[(idx + delta + opts.length) % opts.length];
        return { ...prev, accessory: next.id, hiddenParts: hidden };
      }
      return prev;
    });
    setPhysics(prev => ({
      ...prev,
      poppedEyes: slot === 'eyes' ? { left: false, right: false } : prev.poppedEyes,
      detachedHeadgear: slot === 'headgear' ? false : prev.detachedHeadgear,
    }));
    audio.playPaperTap(calm);
  }

  function nudgePart(slot: CraftPartSlot, patch: Partial<CraftPartTransform>) {
    setRecipe(prev => {
      const cur = prev.partOffsets?.[slot] ?? { dx: 0, dy: 0, scale: 1, rotation: 0 };
      return {
        ...prev,
        partOffsets: {
          ...(prev.partOffsets ?? {}),
          [slot]: { ...cur, ...patch },
        },
      };
    });
  }

  function resetPartTransform(slot: CraftPartSlot) {
    setRecipe(prev => {
      const nextOffsets = { ...(prev.partOffsets ?? {}) };
      delete nextOffsets[slot];
      return { ...prev, partOffsets: nextOffsets };
    });
    audio.playPaperTap(calm);
  }

  function setPartColor(slot: 'headgear' | 'accessory' | 'cheeks', hex: string | undefined) {
    setRecipe(prev => {
      if (slot === 'headgear') return { ...prev, headgearColor: hex };
      if (slot === 'accessory') return { ...prev, accessoryColor: hex };
      return { ...prev, cheekColor: hex };
    });
    audio.playPaperTap(calm);
  }

  function pluckAllParts() {
    setRecipe(prev => ({
      ...prev,
      hiddenParts: CRAFT_PART_SLOTS.map(s => s.id),
    }));
    if (!calm) audio.playTone(290, 'pluck', 0.16);
    onAnnounce?.('Plucked all character parts onto the parts tray.');
  }

  function snapAllPartsBack() {
    setRecipe(prev => ({
      ...prev,
      hiddenParts: [],
      partOffsets: {},
      headgear: prev.headgear === 'none' ? 'crown' : prev.headgear,
      accessory: prev.accessory === 'none' ? 'cape' : prev.accessory,
    }));
    setPhysics(prev => ({
      ...createEmptyPhysicsState(),
      foldedSymmetry: prev.foldedSymmetry,
    }));
    if (!calm) audio.playTone(587.33, 'chime', 0.18);
    onAnnounce?.('Snapped every character part cleanly back in place.');
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const pt = toSvgCoords(e.clientX, e.clientY);

    if (matMode === 'scissors') {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragCut({ x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y });
      return;
    }

    if (matMode === 'pluck') {
      const hit = hitTestPart(pt.x, pt.y);
      if (hit) {
        e.currentTarget.setPointerCapture(e.pointerId);
        setSelectedSlot(hit);
        const cur = recipe.partOffsets?.[hit] ?? { dx: 0, dy: 0 };
        setDragPart({
          slot: hit,
          startSvgX: pt.x,
          startSvgY: pt.y,
          origDx: cur.dx || 0,
          origDy: cur.dy || 0,
          moved: false,
          pluckReady: false,
        });
      }
    }
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const pt = toSvgCoords(e.clientX, e.clientY);

    if (matMode === 'scissors' && dragCut) {
      setDragCut(prev => (prev ? { ...prev, x2: pt.x, y2: pt.y } : null));
      return;
    }

    if (matMode === 'pluck') {
      if (dragPart) {
        const dx = Math.round(dragPart.origDx + (pt.x - dragPart.startSvgX));
        const dy = Math.round(dragPart.origDy + (pt.y - dragPart.startSvgY));
        const moved = Math.hypot(pt.x - dragPart.startSvgX, pt.y - dragPart.startSvgY) > 4;
        const pluckReady = pt.x < 26 || pt.x > 274 || pt.y < 18 || pt.y > 294;
        setDragPart(prev => (prev ? { ...prev, moved, pluckReady } : null));
        if (moved) {
          setRecipeSilent(prev => ({
            ...prev,
            partOffsets: {
              ...(prev.partOffsets ?? {}),
              [dragPart.slot]: {
                ...(prev.partOffsets?.[dragPart.slot] ?? { dx: 0, dy: 0 }),
                dx: Math.max(-110, Math.min(110, dx)),
                dy: Math.max(-110, Math.min(110, dy)),
              },
            },
          }));
        }
      } else {
        setHoveredSlot(hitTestPart(pt.x, pt.y));
      }
    }
  }

  function handlePointerUp() {
    if (matMode === 'scissors' && dragCut) {
      applyCut(dragCut);
      setDragCut(null);
      return;
    }

    if (matMode === 'pluck' && dragPart) {
      if (dragPart.pluckReady) {
        pluckSlot(dragPart.slot);
      } else if (dragPart.moved) {
        // Commit final dragged offset into undo history cleanly
        const currentOffset = recipe.partOffsets?.[dragPart.slot];
        if (currentOffset) {
          setRecipe(prev => ({
            ...prev,
            partOffsets: {
              ...(prev.partOffsets ?? {}),
              [dragPart.slot]: currentOffset,
            },
          }));
        }
        audio.playPaperTap(calm);
      }
      setDragPart(null);
    }
  }

  function triggerQuickCut(kind: 'eye' | 'limb' | 'hat' | 'body') {
    setMatMode('scissors');
    setActiveTab('scissors');
    const rig = getBodyRig(recipe.body);
    if (kind === 'eye') {
      applyCut({
        x1: rig.eyeLeft.x - 22,
        y1: rig.eyeLeft.y - 12,
        x2: rig.eyeLeft.x + 22,
        y2: rig.eyeLeft.y + 12,
      });
    } else if (kind === 'limb') {
      applyCut({
        x1: rig.armLeft.x - 16,
        y1: rig.armLeft.y - 22,
        x2: rig.armLeft.x + 18,
        y2: rig.armLeft.y + 22,
      });
    } else if (kind === 'hat') {
      applyCut({
        x1: rig.headgear.x - 36,
        y1: rig.headgear.y - 18,
        x2: rig.headgear.x + 36,
        y2: rig.headgear.y - 14,
      });
    } else {
      applyCut({ x1: 108, y1: rig.torsoY - 14, x2: 194, y2: rig.torsoY + 12 });
    }
  }

  function repairAllParts() {
    audio.playPaperTap(calm);
    setPhysics(prev => ({
      ...createEmptyPhysicsState(),
      foldedSymmetry: prev.foldedSymmetry,
      lastEventMessage: 'Fresh glue and golden brass brads pinned everything neatly back together.',
    }));
    onAnnounce?.('Repaired all craft parts with fresh glue and brass brads.');
  }

  function updateMoves(nextMoves: CustomCharacterMove[]) {
    setRecipe(prev => ({ ...prev, customMoves: nextMoves }));
  }

  function handleAddMove() {
    const newId = `mv-${Date.now().toString(36)}`;
    const newMove: CustomCharacterMove = {
      id: newId,
      name: `Custom Move ${moves.length + 1}`,
      motion: 'hop',
      height: 36,
      tilt: 14,
      speed: 2,
      squash: 16,
      sound: 'boing',
    };
    updateMoves([...moves, newMove]);
    setSelectedMoveId(newId);
    setPlayingMoveId(newId);
    setMatMode('moves');
    playCustomMoveSound(newMove.sound, calm);
  }

  function handleTogglePlayMove(mv: CustomCharacterMove) {
    if (playingMoveId === mv.id) {
      setPlayingMoveId(null);
      return;
    }
    setSelectedMoveId(mv.id);
    setPlayingMoveId(mv.id);
    setMatMode('moves');
    playCustomMoveSound(mv.sound, calm);
  }

  function buildCreationPayload(existingId?: string): Creation {
    const uri = craftRecipeToDataUri(recipe, physics);
    const rig = getBodyRig(recipe.body);
    return {
      id: existingId ?? makeHexId(),
      kind: editingCreation?.kind ?? (recipe.brassBrads ? 'pal' : 'critter'),
      name: recipe.name.trim() || `Craft #${recipe.seed}`,
      status: 'ready',
      thumb_url: uri,
      cutout_url: uri,
      size: [300, 320],
      rig: {
        eyes: [
          { x: rig.eyeLeft.x, y: rig.eyeLeft.y, r: Math.round(14 * rig.eyeScale) },
          { x: rig.eyeRight.x, y: rig.eyeRight.y, r: Math.round(14 * rig.eyeScale) },
        ],
        ground: { x: rig.faceCenterX, y: 274 },
        center: { x: rig.faceCenterX, y: 170 },
      },
      joints: editingCreation?.joints ?? guessSkeleton(300, 320),
      joint_source: editingCreation?.joint_source ?? 'guess',
      craftRecipe: { ...recipe, customMoves: moves },
      customMoves: moves,
      accent: recipe.accentColor,
      ownerProfileId: editingCreation?.ownerProfileId ?? activeProfileId,
      starter: existingId ? editingCreation?.starter : false,
    };
  }

  function saveToShelf(mode: 'update' | 'copy', silent = false): Creation {
    if (mode === 'update' && editingCreation && onUpdateCreation) {
      const updated = buildCreationPayload(editingCreation.id);
      onUpdateCreation(updated);
      if (!silent) {
        setSavedNotice('Saved & Synced!');
        audio.playTone(587.33, 'chime', 0.22);
        onAnnounce?.(`Saved ${updated.name} across your studio.`);
        window.setTimeout(() => setSavedNotice(null), 2200);
      }
      return updated;
    }

    const creation = buildCreationPayload();
    onSaveCreation(creation);
    if (!silent) {
      setSavedNotice('Saved to Studio!');
      audio.playTone(587.33, 'chime', 0.22);
      onAnnounce?.(`Saved ${creation.name} to your shelf and studio trays.`);
      window.setTimeout(() => setSavedNotice(null), 2200);
    }
    return creation;
  }

  function persistCurrentCharacter(): Creation {
    return saveToShelf(editingCreation && onUpdateCreation ? 'update' : 'copy', true);
  }

  function handleSavePartAsAsset(slot: CraftPartSlot) {
    const slotMeta = CRAFT_PART_SLOTS.find(s => s.id === slot);
    const dataUrl = renderPartThumbnailUri(recipe, slot);
    const partLabel =
      slot === 'headgear'
        ? CRAFT_HEADGEAR.find(h => h.id === recipe.headgear)?.label ?? 'Hat'
        : slot === 'accessory'
        ? CRAFT_ACCESSORIES.find(a => a.id === recipe.accessory)?.label ?? 'Accessory'
        : slotMeta?.label ?? 'Craft Piece';
    const asset: CustomAsset = {
      id: makeHexId(),
      name: `${recipe.name.split(' ')[0]} ${partLabel}`.slice(0, 28),
      category: 'prop',
      material: recipe.material,
      dataUrl,
      createdAt: Date.now(),
    };
    onAddCustomAsset(asset);
    setSavedNotice(`Saved ${partLabel}!`);
    audio.playTone(659.25, 'chime', 0.2);
    onAnnounce?.(`Saved ${asset.name} to your studio stickers and props.`);
    window.setTimeout(() => setSavedNotice(null), 2200);
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.includes('svg') && !file.type.includes('png') && !file.type.includes('webp')) {
      setUploadMessage('Please upload a transparent SVG or PNG file.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) return;
      const asset: CustomAsset = {
        id: makeHexId(),
        name: file.name.replace(/\.[^.]+$/, '').slice(0, 28) || 'Custom Cutout',
        category: uploadCategory,
        material: uploadMaterial,
        dataUrl,
        createdAt: Date.now(),
      };
      onAddCustomAsset(asset);
      setRecipe(prev => ({ ...prev, customOverlayUrl: dataUrl }));
      setUploadMessage(`Added "${asset.name}" to your Craft Box and placed it on the mat.`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  const activeHighlightSlot = dragPart?.slot ?? hoveredSlot ?? selectedSlot;
  const highlightedRegion =
    matMode === 'pluck' && activeHighlightSlot
      ? hitRegions.find(r => r.slot === activeHighlightSlot && r.attached) ?? null
      : null;

  return (
    <main className="dw-desk-shell" data-testid="craftbox-screen">
      <TopBar
        title={editingCreation ? `Edit ${editingCreation.name}` : 'Craft Box'}
        icon="scissors"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            {onPlayCreation && (
              <button
                type="button"
                data-testid="craftbox-back-to-play"
                onClick={() => {
                  const saved = persistCurrentCharacter();
                  onPlayCreation(saved.id);
                }}
                className="dw-btn whitespace-nowrap"
              >
                <Pic name="play" size={18} />
                <span>Save &amp; Play Stage</span>
              </button>
            )}
            {onOpenStoryStage && (
              <button
                type="button"
                data-testid="craftbox-to-story-stage"
                onClick={() => {
                  const saved = persistCurrentCharacter();
                  onOpenStoryStage(saved);
                }}
                className="dw-btn whitespace-nowrap"
              >
                <Pic name="stage" size={18} />
                <span>Story Stage</span>
              </button>
            )}
            <button
              type="button"
              data-testid="open-photo-cutout"
              onClick={() => {
                audio.playPaperTap(calm);
                setPhotoCutoutOpen(true);
              }}
              className="dw-btn dw-btn-sky whitespace-nowrap"
            >
              <Pic name="look" size={18} />
              <span>Photo to Cutout</span>
            </button>
            {onOpenPrintStudio && (
              <button
                type="button"
                data-testid="craftbox-open-print"
                onClick={() => {
                  persistCurrentCharacter();
                  onOpenPrintStudio({ ...recipe, customMoves: moves });
                }}
                className="dw-btn whitespace-nowrap"
              >
                <Pic name="print" size={18} />
                <span>Print Sheet</span>
              </button>
            )}
            {onOpenImportHub && (
              <button
                type="button"
                data-testid="craftbox-open-import"
                onClick={onOpenImportHub}
                className="dw-btn whitespace-nowrap"
              >
                <span>Import Files</span>
              </button>
            )}
            <button
              type="button"
              data-testid="craftbox-open-export"
              onClick={() => {
                persistCurrentCharacter();
                onOpenExport({ ...recipe, customMoves: moves });
              }}
              className="dw-btn dw-btn-sun whitespace-nowrap"
            >
              <Pic name="export" size={18} />
              <span>Animate &amp; Export</span>
            </button>
            {editingCreation && onUpdateCreation ? (
              <>
                <button
                  type="button"
                  data-testid="craftbox-update"
                  onClick={() => saveToShelf('update')}
                  className="dw-btn dw-btn-leaf whitespace-nowrap"
                >
                  <Pic name="save" size={18} />
                  <span>{savedNotice ?? 'Save Changes'}</span>
                </button>
                <button
                  type="button"
                  data-testid="craftbox-save"
                  onClick={() => saveToShelf('copy')}
                  className="dw-btn whitespace-nowrap"
                >
                  <span>Save Copy</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                data-testid="craftbox-save"
                onClick={() => saveToShelf('copy')}
                className="dw-btn dw-btn-leaf whitespace-nowrap"
              >
                <Pic name="save" size={18} />
                <span>{savedNotice ?? 'Save to Studio'}</span>
              </button>
            )}
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT ZONE: Tactile Cutting Mat + Direct Pluck & Move + Plucked Parts Tray */}
        <section className="lg:col-span-7 dw-dotted-sheet p-5">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="m-0 text-xl font-bold text-[#2b2a33]">{recipe.name}</h2>
              <p className="m-0 text-xs text-[#5d5560] tabular-nums">
                Catalog #{String(recipe.seed).padStart(4, '0')} of{' '}
                {CRAFT_CATALOG_SIZE.toLocaleString()} · {currentMaterialSpec.label} ·{' '}
                {TOTAL_COMBINATORIAL_VARIANTS.toLocaleString()} craft combinations
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                aria-label="Undo craft edit"
                disabled={!canUndo}
                onClick={undo}
                className="dw-btn min-h-[38px] py-1 px-2.5 text-xs disabled:opacity-40"
              >
                Undo
              </button>
              <button
                type="button"
                aria-label="Redo craft edit"
                disabled={!canRedo}
                onClick={redo}
                className="dw-btn min-h-[38px] py-1 px-2.5 text-xs disabled:opacity-40"
              >
                Redo
              </button>
              <button
                type="button"
                data-testid="craftbox-randomize"
                onClick={() => {
                  const nextSeed = Math.floor(Math.random() * CRAFT_CATALOG_SIZE) + 1;
                  const fresh = recipeFromSeed(nextSeed);
                  setRecipe(fresh);
                  setPhysics(createEmptyPhysicsState());
                  setSelectedMoveId(fresh.customMoves?.[0]?.id ?? 'mv-1');
                  setPlayingMoveId(null);
                  audio.playPaperTap(calm);
                }}
                className="dw-btn min-h-[38px] py-1 px-3 text-xs whitespace-nowrap"
              >
                <Pic name="dice" size={16} />
                <span>Surprise Me</span>
              </button>
            </div>
          </div>

          {/* 3 Tactile Mat Modes: Pluck & Move / Craft Scissors / Test Moves */}
          <div
            className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-[#eadac0] p-1 border-2 border-[#2b2a33]/15"
            role="group"
            aria-label="Cutting mat mode"
          >
            {(
              [
                ['pluck', 'Pluck Parts', 'Pluck & Move Parts'],
                ['scissors', 'Scissors', 'Craft Scissors'],
                ['moves', 'Test Moves', 'Test Custom Moves'],
              ] as const
            ).map(([mode, shortLabel, fullLabel]) => (
              <button
                key={mode}
                type="button"
                data-testid={mode === 'scissors' ? 'scissors-toggle' : `mat-mode-${mode}`}
                aria-pressed={matMode === mode}
                onClick={() => {
                  setMatMode(mode);
                  if (mode === 'scissors') {
                    setPlayingMoveId(null);
                    setActiveTab('scissors');
                  } else if (mode === 'moves') {
                    setActiveTab('moves');
                    const mv = moves.find(m => m.id === selectedMoveId) ?? moves[0];
                    if (mv) {
                      setPlayingMoveId(mv.id);
                      playCustomMoveSound(mv.sound, calm);
                    }
                  } else {
                    setPlayingMoveId(null);
                  }
                  audio.playPaperTap(calm);
                }}
                className={`rounded-lg py-2 px-1.5 sm:px-2.5 text-[11px] sm:text-xs font-bold border-0 whitespace-nowrap truncate ${
                  matMode === mode
                    ? mode === 'scissors'
                      ? 'bg-[#c9473d] text-[#fffaf0]'
                      : 'bg-[#2b2a33] text-[#fffaf0]'
                    : 'bg-transparent text-[#2b2a33] hover:bg-[#fffaf0]'
                }`}
              >
                <span className="sm:hidden">{shortLabel}</span>
                <span className="hidden sm:inline">{fullLabel}</span>
              </button>
            ))}
          </div>

          {/* Interactive Cutting Mat Canvas */}
          <div
            ref={stageRef}
            data-testid="craft-mat"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={() => {
              if (!dragPart) setHoveredSlot(null);
            }}
            className={`relative mx-auto aspect-[15/16] max-w-[440px] rounded-2xl border-4 border-[#6c8f77] bg-[#e9f0e5] overflow-hidden select-none touch-none shadow-[inset_0_2px_10px_rgba(43,42,51,0.12)] ${
              matMode === 'scissors'
                ? 'cursor-crosshair'
                : matMode === 'pluck'
                ? dragPart
                  ? 'cursor-grabbing'
                  : hoveredSlot
                  ? 'cursor-grab'
                  : 'cursor-default'
                : 'cursor-pointer'
            }`}
            style={{
              backgroundImage:
                'linear-gradient(rgba(62,102,75,0.14) 1px, transparent 1px), linear-gradient(90deg, rgba(62,102,75,0.14) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            {/* Fold center crease when symmetrical cutting is active */}
            {physics.foldedSymmetry && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-1/2 w-0.5 border-l-2 border-dashed border-[#e2574c]/70 z-10"
              />
            )}

            {/* Pluck-off edge warning banner when dragging a piece past the border */}
            {dragPart?.pluckReady && (
              <div className="pointer-events-none absolute top-2.5 inset-x-4 z-30 rounded-lg bg-[#c9473d] text-[#fffaf0] px-3 py-1 text-center text-xs font-bold shadow">
                Release to pluck piece off onto the tray!
              </div>
            )}

            {/* Live Cut-Paper SVG (with live custom move animation when testing moves) */}
            <div
              className="h-full w-full pointer-events-none transition-transform duration-75"
              style={{
                transform:
                  playingMove && !calm
                    ? `translate(${liveMoveTransform.translateX}px, ${liveMoveTransform.translateY}px) rotate(${liveMoveTransform.rotateDeg}deg) scale(${liveMoveTransform.scaleX}, ${liveMoveTransform.scaleY})`
                    : undefined,
                transformOrigin: '50% 82%',
              }}
            >
              <img
                src={craftRecipeToDataUri(recipe, physics)}
                alt={recipe.name}
                draggable={false}
                className="h-full w-full object-contain pointer-events-none select-none"
              />
            </div>

            {/* Interactive Cut-Paper Highlight Box for Pluck & Move Mode */}
            {highlightedRegion && (
              <svg
                viewBox="0 0 300 320"
                className="pointer-events-none absolute inset-0 h-full w-full z-20"
                aria-hidden="true"
              >
                <rect
                  x={highlightedRegion.cx - highlightedRegion.rx}
                  y={highlightedRegion.cy - highlightedRegion.ry}
                  width={highlightedRegion.rx * 2}
                  height={highlightedRegion.ry * 2}
                  rx="10"
                  fill={dragPart?.pluckReady ? 'rgba(201,71,61,0.14)' : 'rgba(61,143,214,0.10)'}
                  stroke={dragPart?.pluckReady ? '#c9473d' : '#2d74b8'}
                  strokeWidth="2.4"
                  strokeDasharray="6 4"
                />
                <g transform={`translate(${Math.max(46, Math.min(254, highlightedRegion.cx))} ${Math.max(16, highlightedRegion.cy - highlightedRegion.ry - 6)})`}>
                  <rect x="-42" y="-12" width="84" height="17" rx="5" fill="#2b2a33" opacity="0.88" />
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fill="#fffaf0"
                    fontSize="9"
                    fontWeight="700"
                    fontFamily="sans-serif"
                  >
                    {highlightedRegion.label}
                  </text>
                </g>
              </svg>
            )}

            {/* Live Scissor Drag Line */}
            {dragCut && (
              <svg
                viewBox="0 0 300 320"
                className="pointer-events-none absolute inset-0 h-full w-full z-20"
              >
                <line
                  x1={dragCut.x1}
                  y1={dragCut.y1}
                  x2={dragCut.x2}
                  y2={dragCut.y2}
                  stroke="#e2574c"
                  strokeWidth="3.5"
                  strokeDasharray="7 5"
                  strokeLinecap="round"
                />
                <circle cx={dragCut.x1} cy={dragCut.y1} r="4.5" fill="#e2574c" />
                <circle cx={dragCut.x2} cy={dragCut.y2} r="4.5" fill="#e2574c" />
              </svg>
            )}
          </div>

          {/* Plucked Parts Tray & Selected Piece Inspector */}
          <PluckedPartsTray
            recipe={recipe}
            selectedSlot={selectedSlot}
            onSelectSlot={slot => {
              setSelectedSlot(slot);
              if (matMode === 'scissors') setMatMode('pluck');
            }}
            onPluckSlot={pluckSlot}
            onSnapBackSlot={snapBackSlot}
            onSwapSlotStyle={swapSlotStyle}
            onNudgePart={nudgePart}
            onResetPartTransform={resetPartTransform}
            onSetPartColor={setPartColor}
            onPluckAll={pluckAllParts}
            onSnapAllBack={snapAllPartsBack}
            onSavePartAsAsset={handleSavePartAsAsset}
          />

          {/* Live Craft Physics Readout & Quick Accessible Snip Controls */}
          <div className="mt-4 rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="m-0 text-sm font-bold text-[#2b2a33]" data-testid="craft-physics-log">
                {physics.lastEventMessage ??
                  `${currentMaterialSpec.label}: ${currentMaterialSpec.cutRule}`}
              </p>
              {(physics.cuts.length > 0 ||
                physics.poppedEyes.left ||
                physics.poppedEyes.right ||
                physics.detachedLimbs.left ||
                physics.detachedLimbs.right ||
                physics.detachedHeadgear) && (
                <button
                  type="button"
                  data-testid="repair-craft"
                  onClick={repairAllParts}
                  className="dw-btn dw-btn-leaf min-h-[36px] py-1 px-3 text-xs"
                >
                  Glue &amp; Re-Pin All
                </button>
              )}
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                data-testid="quick-snip-eye"
                onClick={() => triggerQuickCut('eye')}
                className="dw-btn min-h-[36px] py-1 px-2.5 text-xs"
              >
                Snip Left Eye
              </button>
              <button
                type="button"
                onClick={() => triggerQuickCut('limb')}
                className="dw-btn min-h-[36px] py-1 px-2.5 text-xs"
              >
                Snip Paper Arm
              </button>
              <button
                type="button"
                onClick={() => triggerQuickCut('hat')}
                className="dw-btn min-h-[36px] py-1 px-2.5 text-xs"
              >
                Snip Hat / Yarn
              </button>
              <button
                type="button"
                onClick={() => triggerQuickCut('body')}
                className="dw-btn min-h-[36px] py-1 px-2.5 text-xs"
              >
                Snip {currentMaterialSpec.label.split(' ')[0]} Body
              </button>
            </div>
          </div>

          {/* Browsable 6,400-Variant Seeded Craft Catalog */}
          <div className="mt-5 pt-4 border-t-2 border-dashed border-[#2b2a33]/15">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="m-0 text-base font-bold text-[#2b2a33]">
                  Browse the 6,400-Variant Craft Box
                </h3>
                <p className="m-0 text-xs text-[#5d5560]">
                  Enter any number from 1 to 6400 or flip pages to pull a ready-made paper character.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  aria-label="Jump to catalog number or search"
                  placeholder="Seed 1-6400 or word"
                  value={catalogSearch}
                  onChange={e => setCatalogSearch(e.target.value)}
                  className="w-40 rounded-lg border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-2.5 py-1.5 text-xs font-bold text-[#2b2a33]"
                />
                <button
                  type="button"
                  onClick={() => setCatalogPage(p => (p > 0 ? p - 1 : 532))}
                  className="dw-btn min-h-[36px] py-1 px-2.5 text-xs"
                >
                  Prev
                </button>
                <button
                  type="button"
                  onClick={() => setCatalogPage(p => (p + 1) % 533)}
                  className="dw-btn min-h-[36px] py-1 px-2.5 text-xs"
                >
                  Next 12
                </button>
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {catalogSlice.map(item => (
                <button
                  key={item.seed}
                  type="button"
                  onClick={() => {
                    setRecipe(item);
                    setPhysics(createEmptyPhysicsState());
                    setSelectedMoveId(item.customMoves?.[0]?.id ?? 'mv-1');
                    setPlayingMoveId(null);
                    audio.playPaperTap(calm);
                  }}
                  className={`rounded-xl border-2 p-1.5 text-left bg-[#fffaf0] transition-transform hover:-translate-y-0.5 ${
                    recipe.seed === item.seed ? 'border-[#3f9b5f]' : 'border-[#2b2a33]/16'
                  }`}
                >
                  <img
                    src={craftRecipeToDataUri(item)}
                    alt={item.name}
                    className="h-16 w-full object-contain"
                  />
                  <div className="mt-1 truncate text-[11px] font-bold text-[#2b2a33] tabular-nums">
                    #{item.seed} {item.name}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT ZONE: Parts & Paper, Custom Moves, Scissors Logic, & Upload */}
        <aside className="lg:col-span-5 dw-dotted-sheet p-4 space-y-4">
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#eadac0] p-1 border-2 border-[#2b2a33]/15">
            {(
              [
                ['build', 'Parts'],
                ['moves', 'Moves'],
                ['scissors', 'Scissors'],
                ['upload', 'Upload'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                data-testid={`craft-tab-${key}`}
                onClick={() => setActiveTab(key)}
                className={`rounded-lg py-2 px-1.5 text-xs font-bold border-0 whitespace-nowrap ${
                  activeTab === key
                    ? 'bg-[#2b2a33] text-[#fffaf0]'
                    : 'bg-transparent text-[#2b2a33] hover:bg-[#fffaf0]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'build' && (
            <div className="space-y-4 max-h-[680px] overflow-y-auto pr-1">
              <div>
                <label htmlFor="craft-char-name" className="block text-xs font-bold text-[#5d5560] mb-1">
                  Character Name
                </label>
                <input
                  id="craft-char-name"
                  type="text"
                  value={recipe.name}
                  maxLength={28}
                  onChange={e => setRecipe(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33]"
                />
              </div>

              <div>
                <div className="text-xs font-bold text-[#5d5560] mb-1.5">Paper Silhouette (12)</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {CRAFT_BODIES.map(b => (
                    <button
                      key={b.id}
                      type="button"
                      data-testid={`body-${b.id}`}
                      onClick={() =>
                        setRecipe(prev => ({
                          ...prev,
                          body: b.id,
                          partOffsets: {},
                        }))
                      }
                      className={`rounded-lg border-2 py-1.5 px-2 text-[11px] sm:text-xs font-bold text-left whitespace-nowrap truncate ${
                        recipe.body === b.id
                          ? 'border-[#3f9b5f] bg-[#d6f0c2] text-[#2b2a33]'
                          : 'border-[#2b2a33]/15 bg-[#fffaf0] text-[#2b2a33]'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#5d5560] mb-1.5">Craft Material Texture (12)</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {CRAFT_MATERIALS.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setRecipe(prev => ({ ...prev, material: m.id }))}
                      className={`flex items-center gap-2 rounded-lg border-2 py-1.5 px-2 text-xs font-bold text-left ${
                        recipe.material === m.id
                          ? 'border-[#3f9b5f] bg-[#d6f0c2] text-[#2b2a33]'
                          : 'border-[#2b2a33]/15 bg-[#fffaf0] text-[#2b2a33]'
                      }`}
                    >
                      <span
                        className="h-4 w-4 rounded-sm border border-[#2b2a33]/30 shrink-0"
                        style={{ backgroundColor: m.swatch }}
                      />
                      <span className="truncate">{m.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#5d5560] mb-1.5">Paper Colour Swatches (12)</div>
                <div className="grid grid-cols-6 gap-2">
                  {CRAFT_PALETTES.map(p => (
                    <button
                      key={p.id}
                      type="button"
                      title={p.label}
                      aria-label={`Palette ${p.label}`}
                      onClick={() =>
                        setRecipe(prev => ({
                          ...prev,
                          primaryColor: p.primary,
                          accentColor: p.accent,
                        }))
                      }
                      style={{ backgroundColor: p.primary }}
                      className={`h-9 rounded-lg border-2 flex items-end justify-end p-1 ${
                        recipe.primaryColor === p.primary
                          ? 'border-[#2b2a33] scale-105'
                          : 'border-[#2b2a33]/25'
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-[#2b2a33]/30"
                        style={{ backgroundColor: p.accent }}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#5d5560] mb-1.5">
                  Eyes (10, including Googly &amp; Buttons)
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {CRAFT_EYES.map(ey => (
                    <button
                      key={ey.id}
                      type="button"
                      onClick={() => {
                        setRecipe(prev => ({
                          ...prev,
                          eyes: ey.id,
                          hiddenParts: (prev.hiddenParts ?? []).filter(s => s !== 'eyes'),
                        }));
                        setPhysics(prev => ({ ...prev, poppedEyes: { left: false, right: false } }));
                      }}
                      className={`rounded-lg border-2 py-1.5 px-2 text-xs font-bold text-left ${
                        recipe.eyes === ey.id && !(recipe.hiddenParts ?? []).includes('eyes')
                          ? 'border-[#3d8fd6] bg-[#cfe3f8] text-[#2b2a33]'
                          : 'border-[#2b2a33]/15 bg-[#fffaf0] text-[#2b2a33]'
                      }`}
                    >
                      {ey.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="craft-mouth-select" className="block text-xs font-bold text-[#5d5560] mb-1">
                    Mouth
                  </label>
                  <select
                    id="craft-mouth-select"
                    value={recipe.mouth}
                    onChange={e =>
                      setRecipe(prev => ({
                        ...prev,
                        mouth: e.target.value as CraftRecipe['mouth'],
                        hiddenParts: (prev.hiddenParts ?? []).filter(s => s !== 'mouth'),
                      }))
                    }
                    className="w-full rounded-lg border-2 border-[#2b2a33]/20 bg-[#fffaf0] p-2 text-xs font-bold text-[#2b2a33]"
                  >
                    {CRAFT_MOUTHS.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="craft-hat-select" className="block text-xs font-bold text-[#5d5560] mb-1">
                    Hat / Headgear
                  </label>
                  <select
                    id="craft-hat-select"
                    value={recipe.headgear}
                    onChange={e => {
                      setRecipe(prev => ({
                        ...prev,
                        headgear: e.target.value as CraftRecipe['headgear'],
                        hiddenParts: (prev.hiddenParts ?? []).filter(s => s !== 'headgear'),
                      }));
                      setPhysics(prev => ({ ...prev, detachedHeadgear: false }));
                      setSelectedSlot('headgear');
                    }}
                    className="w-full rounded-lg border-2 border-[#2b2a33]/20 bg-[#fffaf0] p-2 text-xs font-bold text-[#2b2a33]"
                  >
                    {CRAFT_HEADGEAR.map(h => (
                      <option key={h.id} value={h.id}>
                        {h.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <div className="text-xs font-bold text-[#5d5560] mb-1">Craft Accessory</div>
                <div className="grid grid-cols-2 gap-1.5">
                  {CRAFT_ACCESSORIES.map(a => (
                    <button
                      key={a.id}
                      type="button"
                      data-testid={`accessory-${a.id}`}
                      onClick={() => {
                        setRecipe(prev => ({
                          ...prev,
                          accessory: a.id,
                          hiddenParts: (prev.hiddenParts ?? []).filter(s => s !== 'accessory'),
                        }));
                        setSelectedSlot('accessory');
                      }}
                      className={`rounded-lg border-2 py-1.5 px-2 text-xs font-bold text-left ${
                        recipe.accessory === a.id && !(recipe.hiddenParts ?? []).includes('accessory')
                          ? 'border-[#8a5fbf] bg-[#efe3ff] text-[#2b2a33]'
                          : 'border-[#2b2a33]/15 bg-[#fffaf0] text-[#2b2a33]'
                      }`}
                    >
                      {a.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                <label className="flex items-center gap-2 text-xs font-bold text-[#2b2a33] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recipe.stitched}
                    onChange={e => setRecipe(prev => ({ ...prev, stitched: e.target.checked }))}
                  />
                  Stitched border
                </label>
                <label className="flex items-center gap-2 text-xs font-bold text-[#2b2a33] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={recipe.brassBrads}
                    onChange={e => setRecipe(prev => ({ ...prev, brassBrads: e.target.checked }))}
                  />
                  Brass brad joints
                </label>
              </div>
            </div>
          )}

          {activeTab === 'moves' && (
            <CraftMovesPanel
              moves={moves}
              selectedMoveId={selectedMoveId}
              playingMoveId={playingMoveId}
              calm={calm}
              onSelectMove={id => setSelectedMoveId(id)}
              onTogglePlayMove={handleTogglePlayMove}
              onUpdateMove={(id, patch) => {
                updateMoves(moves.map(m => (m.id === id ? { ...m, ...patch } : m)));
              }}
              onAddMove={handleAddMove}
              onDeleteMove={id => {
                const next = moves.filter(m => m.id !== id);
                if (next.length > 0) {
                  updateMoves(next);
                  if (selectedMoveId === id) setSelectedMoveId(next[0].id);
                  if (playingMoveId === id) setPlayingMoveId(null);
                }
              }}
              onResetDefaults={() => {
                const defaults = getDefaultMovesForBody(recipe.body);
                updateMoves(defaults);
                setSelectedMoveId(defaults[0].id);
                setPlayingMoveId(null);
              }}
            />
          )}

          {activeTab === 'scissors' && (
            <div className="space-y-4">
              <div className="rounded-xl border-2 border-[#2b2a33]/18 bg-[#ffe9c4]/70 p-3.5">
                <h3 className="m-0 text-sm font-bold text-[#2b2a33]">
                  How Material Scissor Physics Works
                </h3>
                <p className="m-0 mt-1 text-xs text-[#5d5560] leading-relaxed">
                  Switch the cutting mat to Craft Scissors and drag across your character, or use the quick snip buttons. Every material reacts like a real craft supply on your desk.
                </p>
              </div>

              <label className="flex items-center justify-between rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3 cursor-pointer">
                <div>
                  <div className="text-sm font-bold text-[#2b2a33]">Fold Paper Before Cutting</div>
                  <div className="text-xs text-[#5d5560]">
                    Mirrors every scissor cut symmetrically across the center crease.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={physics.foldedSymmetry}
                  onChange={e =>
                    setPhysics(prev => ({ ...prev, foldedSymmetry: e.target.checked }))
                  }
                />
              </label>

              <div className="space-y-2 text-xs text-[#2b2a33]">
                <div className="rounded-lg bg-[#fffaf0] border border-[#2b2a33]/15 p-2.5">
                  <strong>Googly Eyes:</strong> Cutting across the clear plastic dome cracks it open and pops the loose black bead rolling across the cutting mat.
                </div>
                <div className="rounded-lg bg-[#fffaf0] border border-[#2b2a33]/15 p-2.5">
                  <strong>Stitched Buttons:</strong> Snipping the thread pops the button loose onto the table.
                </div>
                <div className="rounded-lg bg-[#fffaf0] border border-[#2b2a33]/15 p-2.5">
                  <strong>Corrugated Cardboard:</strong> Cutting exposes ridged brown inner flutes along the cut line.
                </div>
                <div className="rounded-lg bg-[#fffaf0] border border-[#2b2a33]/15 p-2.5">
                  <strong>Glitter &amp; Gold Foil:</strong> Scatters shimmering confetti trimmings across the desk.
                </div>
                <div className="rounded-lg bg-[#fffaf0] border border-[#2b2a33]/15 p-2.5">
                  <strong>Yarn &amp; Pipe Cleaners:</strong> Yarn frays into fuzzy strands; pipe cleaners reveal a shiny metal wire nub.
                </div>
                <div className="rounded-lg bg-[#fffaf0] border border-[#2b2a33]/15 p-2.5">
                  <strong>Brass Brad Limbs:</strong> Snipping a paper arm detaches it until you glue or re-pin it with a brass brad.
                </div>
              </div>
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-4 max-h-[680px] overflow-y-auto pr-1">
              <div className="rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] p-3.5 space-y-3">
                <h3 className="m-0 text-sm font-bold text-[#2b2a33]">
                  Upload Transparent SVG or PNG Part
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    aria-label="Asset category"
                    value={uploadCategory}
                    onChange={e => setUploadCategory(e.target.value as CustomAsset['category'])}
                    className="rounded-lg border-2 border-[#2b2a33]/18 bg-[#f7f1e1] p-2 text-xs font-bold"
                  >
                    <option value="prop">Prop / Sticker</option>
                    <option value="character">Character Layer</option>
                    <option value="backdrop">Backdrop</option>
                    <option value="texture">Texture Swatch</option>
                  </select>
                  <select
                    aria-label="Material physics tag"
                    value={uploadMaterial}
                    onChange={e => setUploadMaterial(e.target.value as CraftMaterialId)}
                    className="rounded-lg border-2 border-[#2b2a33]/18 bg-[#f7f1e1] p-2 text-xs font-bold"
                  >
                    {CRAFT_MATERIALS.map(m => (
                      <option key={m.id} value={m.id}>
                        {m.label}
                      </option>
                    ))}
                  </select>
                </div>
                <label className="dw-btn dw-btn-sky w-full cursor-pointer text-xs">
                  <span>Choose Transparent .SVG or .PNG</span>
                  <input
                    type="file"
                    accept=".svg,.png,.webp,image/svg+xml,image/png,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                {uploadMessage && (
                  <p className="m-0 text-xs font-bold text-[#286a3f]">{uploadMessage}</p>
                )}
                {recipe.customOverlayUrl && (
                  <button
                    type="button"
                    onClick={() => setRecipe(prev => ({ ...prev, customOverlayUrl: undefined }))}
                    className="dw-btn min-h-[34px] py-1 px-2.5 text-xs"
                  >
                    Remove Uploaded Layer
                  </button>
                )}
              </div>

              {customAssets.length > 0 && (
                <div>
                  <div className="text-xs font-bold text-[#5d5560] mb-1.5">
                    Your Uploaded Assets ({customAssets.length})
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {customAssets.map(a => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setRecipe(prev => ({ ...prev, customOverlayUrl: a.dataUrl }))}
                        className="rounded-lg border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-1.5 text-left"
                      >
                        <img src={a.dataUrl} alt={a.name} className="h-14 w-full object-contain" />
                        <div className="mt-1 truncate text-[11px] font-bold text-[#2b2a33]">
                          {a.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#f7e6c4]/75 p-3.5 space-y-2">
                <h4 className="m-0 text-xs font-bold text-[#2b2a33]">
                  Standard Asset File Instructions
                </h4>
                <ul className="m-0 pl-4 space-y-1 text-xs text-[#5d5560]">
                  {ASSET_PACK_STANDARD.map((line, i) => (
                    <li key={i}>{line}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3.5 space-y-2">
                <h4 className="m-0 text-xs font-bold text-[#2b2a33]">
                  Open-Source GitHub &amp; CC0 Craft Resources
                </h4>
                <div className="space-y-2">
                  {GITHUB_CRAFT_RESOURCES.map(res => (
                    <div
                      key={res.name}
                      className="border-b border-[#2b2a33]/10 pb-2 last:border-0 last:pb-0"
                    >
                      <div className="text-xs font-bold text-[#2b2a33]">
                        {res.name} · {res.license}
                      </div>
                      <div className="text-[11px] text-[#5d5560]">
                        {res.format}. {res.useCase}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>

      <PhotoCutoutModal
        open={photoCutoutOpen}
        allowCamera={allowCamera}
        calm={calm}
        ownerProfileId={activeProfileId}
        onClose={() => setPhotoCutoutOpen(false)}
        onSaveCutoutAsset={(asset, alsoAsCharacter) => {
          onAddCustomAsset(asset);
          onCutoutImported?.();
          setRecipe(prev => ({ ...prev, customOverlayUrl: asset.dataUrl }));
          if (alsoAsCharacter) {
            const creation: Creation = {
              id: makeHexId(),
              kind: 'critter',
              name: asset.name,
              status: 'ready',
              thumb_url: asset.dataUrl,
              cutout_url: asset.dataUrl,
              size: [300, 300],
              rig: {
                eyes: [
                  { x: 118, y: 124, r: 14 },
                  { x: 182, y: 124, r: 14 },
                ],
                ground: { x: 150, y: 274 },
                center: { x: 150, y: 165 },
              },
              joints: guessSkeleton(300, 300),
              joint_source: 'guess',
              accent: '#f7e6c4',
              ownerProfileId: activeProfileId,
            };
            onSaveCreation(creation);
            setSavedNotice('On your shelf!');
            window.setTimeout(() => setSavedNotice(null), 1800);
          }
          setUploadMessage(`Cut out "${asset.name}" onto handmade paper!`);
          onAnnounce?.(`Saved paper cutout "${asset.name}".`);
        }}
      />
    </main>
  );
}
