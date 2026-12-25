import React, { useEffect, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { boilFrameIndex, boilStroke } from '../core/boil';
import { audio } from '../core/music';
import { guessSkeleton } from '../core/platformer';
import {
  BRUSH_SIZES,
  emptySketch,
  expandMirrorDots,
  PAGE,
  PAINT_POTS,
  undoStroke,
  withStroke,
} from '../core/strokes';
import { PAPER_STAMPS } from '../data/cutouts';
import { Pic } from '../data/icons';
import { DRAWING_STENCILS } from '../data/starters';
import { initHooks, makeHexId } from '../storage';
import type { Creation, CustomAsset, Dot, Fold, Mode, PlacedStamp, Sketch, Stroke } from '../types';

interface SketchPadScreenProps {
  initialStencilId?: string;
  customAssets?: CustomAsset[];
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onCreateCreation: (creation: Creation) => void;
}

export function SketchPadScreen({
  initialStencilId,
  customAssets = [],
  calm,
  onToggleCalm,
  onHome,
  onCreateCreation,
}: SketchPadScreenProps) {
  const initialStencil = DRAWING_STENCILS.find(s => s.id === initialStencilId) ?? null;

  const [sketch, setSketch] = useState<Sketch>(() => emptySketch());
  const [colour, setColour] = useState<string>(PAINT_POTS[0].colour);
  const [brushSize, setBrushSize] = useState<number>(BRUSH_SIZES[1].size);
  const [eraser, setEraser] = useState(false);
  const [fold, setFold] = useState<Fold>(initialStencil ? initialStencil.recommendedFold : 1);
  const [boilOn, setBoilOn] = useState(true);
  const [boilFrame, setBoilFrame] = useState<0 | 1 | 2>(0);
  const [activeStencilId, setActiveStencilId] = useState<string | null>(initialStencil?.id ?? null);
  const [activeStampId, setActiveStampId] = useState<string | null>(null);
  const [drawer, setDrawer] = useState<'none' | 'stencils' | 'stamps'>('none');
  const [wakeModalOpen, setWakeModalOpen] = useState(false);
  const [wakeMode, setWakeMode] = useState<Mode>('critter');
  const [wakeName, setWakeName] = useState('');
  const [clearProgress, setClearProgress] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const liveStrokeRef = useRef<Stroke | null>(null);
  const stampImgsRef = useRef<Record<string, HTMLImageElement>>({});
  const clearTimerRef = useRef<number | null>(null);

  const activeStencil = DRAWING_STENCILS.find(s => s.id === activeStencilId) ?? null;

  // Preload cut-paper stamp SVGs and user custom stickers into Image elements for crisp canvas rendering
  useEffect(() => {
    for (const st of PAPER_STAMPS) {
      if (!stampImgsRef.current[st.id]) {
        const img = new Image();
        img.src = st.dataUri;
        stampImgsRef.current[st.id] = img;
      }
    }
    for (const asset of customAssets) {
      if (!stampImgsRef.current[asset.id]) {
        const img = new Image();
        img.src = asset.dataUrl;
        stampImgsRef.current[asset.id] = img;
      }
    }
  }, [customAssets]);

  // Stepped 3-fps Line Boil clock (pauses immediately when Calm is ON, boil is OFF, or drawing)
  useEffect(() => {
    const paused = calm || !boilOn;
    if (paused) {
      setBoilFrame(0);
      initHooks({ boilFrame: 0 });
      return;
    }
    const start = performance.now();
    const id = window.setInterval(() => {
      if (drawingRef.current) {
        setBoilFrame(0);
        initHooks({ boilFrame: 0 });
        return;
      }
      const next = boilFrameIndex(performance.now() - start, false);
      setBoilFrame(next);
      initHooks({ boilFrame: next });
    }, 110);
    return () => window.clearInterval(id);
  }, [calm, boilOn]);

  // Draw canvas whenever sketch, boilFrame, stencil, or fold changes
  const renderCanvas = (overrideFrame?: 0 | 1 | 2, includeGuides = true) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const frame = overrideFrame ?? (calm || !boilOn || drawingRef.current ? 0 : boilFrame);

    ctx.clearRect(0, 0, PAGE.w, PAGE.h);

    if (includeGuides) {
      // Dotted cream drawing sheet
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(0, 0, PAGE.w, PAGE.h);
      ctx.fillStyle = 'rgba(43, 42, 51, 0.08)';
      for (let gx = 24; gx < PAGE.w; gx += 28) {
        for (let gy = 24; gy < PAGE.h; gy += 28) {
          ctx.beginPath();
          ctx.arc(gx, gy, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Mirror fold dotted guides
      if (fold >= 2) {
        ctx.save();
        ctx.strokeStyle = 'rgba(61, 143, 214, 0.42)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(PAGE.w / 2, 0);
        ctx.lineTo(PAGE.w / 2, PAGE.h);
        if (fold === 4) {
          ctx.moveTo(0, PAGE.h / 2);
          ctx.lineTo(PAGE.w, PAGE.h / 2);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Faint traceable stencil guide
      if (activeStencil) {
        ctx.save();
        ctx.strokeStyle = 'rgba(169, 131, 90, 0.45)';
        ctx.lineWidth = 5;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.setLineDash([12, 12]);
        for (const path of activeStencil.paths) {
          const copies = expandMirrorDots(
            path.map(p => ({ x: p.x, y: p.y, p: 0.5 })),
            activeStencil.recommendedFold,
            PAGE.w,
            PAGE.h
          );
          for (const copy of copies) {
            ctx.beginPath();
            copy.forEach((pt, idx) => {
              if (idx === 0) ctx.moveTo(pt.x, pt.y);
              else ctx.lineTo(pt.x, pt.y);
            });
            ctx.stroke();
          }
        }
        ctx.restore();
      }
    }

    // Placed cut-paper stamps
    for (const st of sketch.stamps ?? []) {
      const img = stampImgsRef.current[st.id] ?? stampImgsRef.current[st.stampId];
      if (img && img.complete) {
        ctx.save();
        ctx.translate(st.x, st.y);
        ctx.rotate((st.rotation * Math.PI) / 180);
        const s = 96 * st.scale;
        ctx.drawImage(img, -s / 2, -s / 2, s, s);
        ctx.restore();
      }
    }

    // Strokes
    const allStrokes = liveStrokeRef.current ? [...sketch.strokes, liveStrokeRef.current] : sketch.strokes;
    allStrokes.forEach((stroke, sIdx) => {
      const copies = expandMirrorDots(stroke.dots, stroke.fold, PAGE.w, PAGE.h);
      copies.forEach((dots, cIdx) => {
        if (dots.length === 0) return;
        const pts = boilStroke(dots, frame, sIdx * 17 + cIdx * 7 + 1, PAGE.w);
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = stroke.size;
        ctx.strokeStyle = stroke.rub ? (includeGuides ? '#fffaf0' : 'rgba(0,0,0,1)') : stroke.colour;
        if (stroke.rub && !includeGuides) {
          ctx.globalCompositeOperation = 'destination-out';
        }
        ctx.beginPath();
        if (pts.length === 1) {
          ctx.moveTo(pts[0].x, pts[0].y);
          ctx.lineTo(pts[0].x + 0.1, pts[0].y + 0.1);
        } else {
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length; i++) {
            ctx.lineTo(pts[i].x, pts[i].y);
          }
        }
        ctx.stroke();
        ctx.restore();
      });
    });
  };

  useEffect(() => {
    renderCanvas();
  });

  function pointerToPage(e: React.PointerEvent<HTMLCanvasElement>): Dot {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * PAGE.w,
      y: ((e.clientY - rect.top) / rect.height) * PAGE.h,
      p: e.pressure && e.pressure > 0 ? e.pressure : 0.65,
    };
  }

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = pointerToPage(e);

    // If a paper stamp is selected, stamp it right onto the page
    if (activeStampId) {
      audio.playPaperTap(calm);
      const newStamp: PlacedStamp = {
        id: makeHexId(),
        stampId: activeStampId,
        x: pt.x,
        y: pt.y,
        scale: 1.05,
        rotation: Math.round((Math.random() - 0.5) * 16),
      };
      setSketch(prev => ({
        ...prev,
        stamps: [...(prev.stamps ?? []), newStamp],
      }));
      return;
    }

    drawingRef.current = true;
    liveStrokeRef.current = {
      colour,
      size: eraser ? brushSize * 1.8 : brushSize,
      rub: eraser,
      fold,
      dots: [pt],
    };
    renderCanvas(0, true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || !liveStrokeRef.current) return;
    const pt = pointerToPage(e);
    const dots = liveStrokeRef.current.dots;
    const last = dots[dots.length - 1];
    if (Math.hypot(pt.x - last.x, pt.y - last.y) >= 3) {
      dots.push(pt);
      renderCanvas(0, true);
    }
  }

  function handlePointerUp() {
    if (!drawingRef.current || !liveStrokeRef.current) return;
    const finished = liveStrokeRef.current;
    liveStrokeRef.current = null;
    drawingRef.current = false;
    setSketch(prev => withStroke(prev, finished));
  }

  // 700ms safety hold-to-clear (mouse, touch, or keyboard Space/Enter)
  function startClearHold() {
    if (clearTimerRef.current) return;
    const start = performance.now();
    clearTimerRef.current = window.setInterval(() => {
      const pct = Math.min(100, Math.round(((performance.now() - start) / 700) * 100));
      setClearProgress(pct);
      if (pct >= 100) {
        cancelClearHold();
        setSketch(emptySketch());
        audio.playPaperTap(calm);
      }
    }, 35);
  }

  function cancelClearHold() {
    if (clearTimerRef.current) {
      window.clearInterval(clearTimerRef.current);
      clearTimerRef.current = null;
    }
    setClearProgress(0);
  }

  function handleUndo() {
    audio.playPaperTap(calm);
    if (sketch.strokes.length > 0) {
      setSketch(prev => undoStroke(prev));
    } else if ((sketch.stamps?.length ?? 0) > 0) {
      setSketch(prev => ({ ...prev, stamps: (prev.stamps ?? []).slice(0, -1) }));
    }
  }

  function handleWakeUpSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = wakeName.trim().slice(0, 24) || 'Paper Friend';
    // Force clean frame-0 export without background guides
    renderCanvas(0, false);
    const dataUrl = canvasRef.current ? canvasRef.current.toDataURL('image/png') : '';
    renderCanvas();

    const id = makeHexId();
    const creation: Creation = {
      id,
      kind: wakeMode,
      name: trimmed,
      status: 'ready',
      thumb_url: dataUrl,
      cutout_url: dataUrl,
      size: [300, 300],
      accent: wakeMode === 'world' ? '#fff3b8' : wakeMode === 'pal' ? '#cfe3f8' : '#d6f0c2',
      ...(wakeMode === 'critter'
        ? {
            rig: {
              eyes: [
                { x: 120, y: 125, r: 12 },
                { x: 180, y: 125, r: 12 },
              ],
              ground: { x: 150, y: 260 },
              center: { x: 150, y: 150 },
            },
          }
        : {}),
      ...(wakeMode === 'pal'
        ? {
            joints: guessSkeleton(300, 340),
            joint_source: 'guess' as const,
          }
        : {}),
      ...(wakeMode === 'world'
        ? {
            level: {
              width: 720,
              height: 420,
              spawn: { x: 46, y: 280 },
              reachable: true,
              warnings: [],
              platforms: [
                { x: 24, y: 344, w: 220, h: 26, kind: 'solid' },
                { x: 280, y: 286, w: 120, h: 24, kind: 'bounce' },
                { x: 446, y: 196, w: 210, h: 26, kind: 'solid' },
                { x: 580, y: 132, w: 54, h: 64, kind: 'goal' },
              ],
            },
          }
        : {}),
    };

    audio.playTone(523.25, 'chime', 0.3);
    onCreateCreation(creation);
  }

  return (
    <main className="dw-desk-shell" data-testid="sketch-pad-screen">
      <TopBar
        title="Sketch Pad"
        icon="sketch"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <button
            type="button"
            data-testid="wake-up-btn"
            onClick={() => {
              setWakeName(activeStencil ? activeStencil.title.slice(0, 20) : '');
              setWakeModalOpen(true);
            }}
            className="dw-btn dw-btn-leaf"
          >
            <Pic name="critter" size={20} />
            <span>Wake up!</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-5 items-start">
        {/* Main Spiral-Bound Dotted Drawing Sheet */}
        <section className="dw-dotted-sheet overflow-hidden">
          <div className="dw-spiral-strip" aria-hidden="true" />
          <div className="p-3 sm:p-4 pt-2">
          {activeStencil && (
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#ffe9c4]/70 px-3 py-2 border border-[#2b2a33]/12">
              <span className="text-sm text-[#2b2a33]">
                <strong>Stencil guide:</strong> {activeStencil.title} · {activeStencil.hint}
              </span>
              <button
                type="button"
                onClick={() => setActiveStencilId(null)}
                className="text-xs font-bold underline bg-transparent border-0 text-[#2b2a33]"
              >
                Hide guide
              </button>
            </div>
          )}

          {activeStampId && (
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#efe3ff] px-3 py-2 border border-[#2b2a33]/12">
              <span className="text-sm text-[#2b2a33]">
                <strong>Stamp ready:</strong> Tap anywhere on the paper to stick it down.
              </span>
              <button
                type="button"
                onClick={() => setActiveStampId(null)}
                className="text-xs font-bold underline bg-transparent border-0 text-[#2b2a33]"
              >
                Back to brush
              </button>
            </div>
          )}

          <div className="relative overflow-hidden rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0]">
            <canvas
              ref={canvasRef}
              width={PAGE.w}
              height={PAGE.h}
              data-testid="sketch-canvas"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="block w-full max-h-[540px] object-contain touch-none cursor-crosshair"
            />
          </div>

          {/* Wooden Paint Pots Tray */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl bg-[#e7cba0]/75 px-3 py-2.5 border-2 border-[#a9835a]/60">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Paint pots">
              {PAINT_POTS.map(pot => {
                const selected = !eraser && !activeStampId && colour === pot.colour;
                return (
                  <button
                    key={pot.id}
                    type="button"
                    aria-label={pot.name}
                    aria-pressed={selected}
                    onClick={() => {
                      setColour(pot.colour);
                      setEraser(false);
                      setActiveStampId(null);
                      audio.playPaperTap(calm);
                    }}
                    style={{ backgroundColor: pot.colour }}
                    className={`h-10 w-10 rounded-full border-2 shadow-[0_3px_0_rgba(58,36,14,0.3)] transition-transform ${
                      selected
                        ? 'scale-110 border-[#2b2a33] ring-3 ring-[#3d8fd6]'
                        : 'border-[#2b2a33]/35 hover:scale-105'
                    }`}
                  />
                );
              })}
              <button
                type="button"
                aria-pressed={eraser}
                onClick={() => {
                  setEraser(v => !v);
                  setActiveStampId(null);
                }}
                className={`dw-btn min-h-[40px] px-2.5 text-sm ${eraser ? 'dw-btn-berry' : ''}`}
              >
                <Pic name="eraser" size={18} />
                <span>Rub out</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button type="button" onClick={handleUndo} className="dw-btn min-h-[40px] px-2.5 text-sm">
                <Pic name="undo" size={16} />
                <span>Undo</span>
              </button>
              <button
                type="button"
                onPointerDown={startClearHold}
                onPointerUp={cancelClearHold}
                onPointerLeave={cancelClearHold}
                onKeyDown={e => {
                  if (e.key === ' ' || e.key === 'Enter') startClearHold();
                }}
                onKeyUp={cancelClearHold}
                className="dw-btn min-h-[40px] px-2.5 text-sm relative overflow-hidden"
                aria-label="Hold to clear page"
              >
                {clearProgress > 0 && (
                  <span
                    className="absolute inset-y-0 left-0 bg-[#e2574c]/30 pointer-events-none"
                    style={{ width: `${clearProgress}%` }}
                  />
                )}
                <Pic name="trash" size={16} />
                <span>{clearProgress > 0 ? 'Hold...' : 'Hold clear'}</span>
              </button>
            </div>
          </div>
          </div>
        </section>

        {/* Right Craft Tray: Brush Sizes, Mirror Fold, Boil, Stencils & Paper Stamps */}
        <aside className="dw-dotted-sheet p-4 space-y-4">
          {/* Brush Sizes */}
          <div>
            <h2 className="m-0 mb-2 text-base font-bold text-[#2b2a33]">Brush size</h2>
            <div className="grid grid-cols-3 gap-2">
              {BRUSH_SIZES.map(b => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={brushSize === b.size}
                  onClick={() => {
                    setBrushSize(b.size);
                    setActiveStampId(null);
                  }}
                  className={`dw-btn min-h-[42px] px-2 text-sm ${
                    brushSize === b.size ? 'dw-btn-sky' : ''
                  }`}
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mirror Fold */}
          <div>
            <h2 className="m-0 mb-2 text-base font-bold text-[#2b2a33]">Paper fold mirror</h2>
            <div className="grid grid-cols-3 gap-2">
              {([1, 2, 4] as const).map(f => (
                <button
                  key={f}
                  type="button"
                  aria-pressed={fold === f}
                  onClick={() => setFold(f)}
                  className={`dw-btn min-h-[42px] px-2 text-sm ${
                    fold === f ? 'dw-btn-sun' : ''
                  }`}
                >
                  {f === 1 ? 'Off' : `${f}x fold`}
                </button>
              ))}
            </div>
          </div>

          {/* Line Boil */}
          <div className="flex items-center justify-between gap-2 rounded-xl bg-[#fffaf0] p-3 border border-[#2b2a33]/15">
            <div>
              <div className="dw-head text-sm font-bold text-[#2b2a33]">Wiggle lines</div>
              <div className="text-xs text-[#5d5560]">
                {calm ? 'Still while Calm is on' : boilOn ? '3-fps paper boil' : 'Still lines'}
              </div>
            </div>
            <button
              type="button"
              data-testid="boil"
              aria-pressed={boilOn && !calm}
              onClick={() => setBoilOn(v => !v)}
              className={`dw-btn min-h-[38px] px-3 text-sm ${boilOn && !calm ? 'dw-btn-leaf' : ''}`}
            >
              <Pic name="boil" size={18} />
              <span>{boilOn && !calm ? 'On' : 'Off'}</span>
            </button>
          </div>

          {/* Stencils & Paper Stamps Drawers */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setDrawer(d => (d === 'stencils' ? 'none' : 'stencils'))}
              className={`dw-btn min-h-[44px] px-2 text-sm ${drawer === 'stencils' ? 'dw-btn-sun' : ''}`}
            >
              <Pic name="stencil" size={18} />
              <span>Stencils</span>
            </button>
            <button
              type="button"
              onClick={() => setDrawer(d => (d === 'stamps' ? 'none' : 'stamps'))}
              className={`dw-btn min-h-[44px] px-2 text-sm ${drawer === 'stamps' ? 'dw-btn-plum' : ''}`}
            >
              <Pic name="stamp" size={18} />
              <span>Stamps</span>
            </button>
          </div>

          {drawer === 'stencils' && (
            <div className="rounded-xl bg-[#fffaf0] p-2.5 border border-[#2b2a33]/15 max-h-64 overflow-y-auto space-y-1.5">
              {DRAWING_STENCILS.map(st => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setActiveStencilId(st.id);
                    setFold(st.recommendedFold);
                    setActiveStampId(null);
                  }}
                  className={`w-full text-left rounded-lg px-2.5 py-2 text-sm border ${
                    activeStencilId === st.id
                      ? 'bg-[#ffe9c4] border-[#2b2a33]/35 font-bold'
                      : 'bg-transparent border-transparent hover:bg-[#f7f1e1]'
                  }`}
                >
                  <div>{st.title}</div>
                  <div className="text-xs text-[#5d5560] font-sans font-normal">{st.hint}</div>
                </button>
              ))}
            </div>
          )}

          {drawer === 'stamps' && (
            <div className="rounded-xl bg-[#fffaf0] p-2.5 border border-[#2b2a33]/15 max-h-72 overflow-y-auto space-y-2.5">
              {customAssets.length > 0 && (
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wide text-[#5d5560] mb-1.5">
                    My Stickers &amp; Cutouts
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {customAssets.slice(0, 12).map(asset => (
                      <button
                        key={asset.id}
                        type="button"
                        data-testid={`sketch-custom-stamp-${asset.id}`}
                        title={asset.name}
                        aria-label={`Stamp ${asset.name}`}
                        onClick={() => setActiveStampId(cur => (cur === asset.id ? null : asset.id))}
                        className={`flex flex-col items-center justify-center rounded-lg p-1.5 border ${
                          activeStampId === asset.id
                            ? 'bg-[#efe3ff] border-[#8a5fbf]'
                            : 'bg-[#f7f1e1] border-[#2b2a33]/12 hover:bg-[#ffe9c4]'
                        }`}
                      >
                        <img src={asset.dataUrl} alt={asset.name} className="h-10 w-10 object-contain" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wide text-[#5d5560] mb-1.5">
                  Paper Cut-Out Stamps
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {PAPER_STAMPS.map(st => (
                    <button
                      key={st.id}
                      type="button"
                      title={st.label}
                      aria-label={`Stamp ${st.label}`}
                      onClick={() => setActiveStampId(cur => (cur === st.id ? null : st.id))}
                      className={`flex flex-col items-center justify-center rounded-lg p-1.5 border ${
                        activeStampId === st.id
                          ? 'bg-[#efe3ff] border-[#8a5fbf]'
                          : 'bg-[#f7f1e1] border-[#2b2a33]/12 hover:bg-[#ffe9c4]'
                      }`}
                    >
                      <img src={st.dataUri} alt={st.label} className="h-10 w-10 object-contain" />
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Wake Up Modal */}
      {wakeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2a33]/45 p-4">
          <form
            onSubmit={handleWakeUpSubmit}
            className="dw-dotted-sheet w-full max-w-md p-6"
          >
            <h2 className="m-0 text-2xl font-bold text-[#2b2a33]">Wake up your drawing!</h2>
            <p className="m-0 mt-1 text-sm text-[#5d5560]">
              Choose how your cut-paper drawing should come alive.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2.5">
              {(
                [
                  ['critter', 'Critter', 'critter'],
                  ['pal', 'Jointed Pal', 'pal'],
                  ['world', 'World', 'world'],
                ] as const
              ).map(([m, label, ico]) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setWakeMode(m)}
                  className={`dw-btn flex-col py-3 h-auto ${wakeMode === m ? 'dw-btn-leaf' : ''}`}
                >
                  <Pic name={ico} size={28} />
                  <span className="text-sm">{label}</span>
                </button>
              ))}
            </div>

            <label className="block mt-4">
              <span className="dw-head block text-sm font-bold text-[#2b2a33] mb-1">
                Give it a name
              </span>
              <input
                type="text"
                maxLength={24}
                value={wakeName}
                onChange={e => setWakeName(e.target.value)}
                placeholder="Sunny Bug"
                className="w-full rounded-xl border-2 border-[#2b2a33]/25 bg-[#fffaf0] px-3.5 py-2.5 text-base text-[#2b2a33]"
                autoFocus
              />
            </label>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setWakeModalOpen(false)}
                className="dw-btn"
              >
                Keep drawing
              </button>
              <button
                type="submit"
                data-testid="confirm-wake-up"
                className="dw-btn dw-btn-leaf"
              >
                Wake up!
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  );
}
