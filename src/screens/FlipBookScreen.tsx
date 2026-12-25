import React, { useEffect, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { audio } from '../core/music';
import { emptySketch, expandMirrorDots, PAGE, PAINT_POTS, undoStroke, withStroke } from '../core/strokes';
import { PAPER_STAMPS } from '../data/cutouts';
import { Pic } from '../data/icons';
import { STARTER_SCENES } from '../data/starters';
import { makeHexId } from '../storage';
import type { CustomAsset, FlipBookData, PlacedStamp, Scene, Sketch, Stroke } from '../types';

interface FlipBookScreenProps {
  initialScene?: Scene | null;
  customAssets?: CustomAsset[];
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onSaveScene: (name: string, type: 'flip', data: Record<string, unknown>) => void;
}

const MAX_PAGES = 24;

export function FlipBookScreen({
  initialScene,
  customAssets = [],
  calm,
  onToggleCalm,
  onHome,
  onSaveScene,
}: FlipBookScreenProps) {
  const initialFlip =
    initialScene && initialScene.type === 'flip'
      ? (initialScene.data as unknown as FlipBookData)
      : null;

  const [pages, setPages] = useState<Sketch[]>(() =>
    initialFlip && initialFlip.pages.length >= 2
      ? initialFlip.pages
      : [emptySketch(), emptySketch(), emptySketch(), emptySketch()]
  );
  const [pageIdx, setPageIdx] = useState(0);
  const [fps, setFps] = useState<4 | 8 | 12>(initialFlip?.fps ?? 8);
  const [playing, setPlaying] = useState(false);
  const [onionSkin, setOnionSkin] = useState(true);
  const [colour, setColour] = useState<string>(PAINT_POTS[2].colour);
  const [activeStampId, setActiveStampId] = useState<string | null>(null);
  const [bookName, setBookName] = useState(initialScene?.name ?? 'My Flip Book');
  const [savedNotice, setSavedNotice] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const liveStrokeRef = useRef<Stroke | null>(null);
  const stampImgsRef = useRef<Record<string, HTMLImageElement>>({});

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

  // Playback loop (stepped at 4 / 8 / 12 fps)
  useEffect(() => {
    if (!playing) return;
    const ms = Math.round(1000 / fps);
    const id = window.setInterval(() => {
      setPageIdx(prev => (prev + 1) % pages.length);
    }, ms);
    return () => window.clearInterval(id);
  }, [playing, fps, pages.length]);

  const drawSketchToCtx = (ctx: CanvasRenderingContext2D, sk: Sketch, alpha: number) => {
    ctx.save();
    ctx.globalAlpha = alpha;
    for (const st of sk.stamps ?? []) {
      const img = stampImgsRef.current[st.stampId];
      if (img && img.complete) {
        ctx.save();
        ctx.translate(st.x, st.y);
        ctx.rotate((st.rotation * Math.PI) / 180);
        const s = 92 * st.scale;
        ctx.drawImage(img, -s / 2, -s / 2, s, s);
        ctx.restore();
      }
    }
    for (const stroke of sk.strokes) {
      const copies = expandMirrorDots(stroke.dots, stroke.fold, PAGE.w, PAGE.h);
      for (const dots of copies) {
        if (dots.length === 0) continue;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = stroke.size;
        ctx.strokeStyle = stroke.rub ? '#fffaf0' : stroke.colour;
        ctx.beginPath();
        ctx.moveTo(dots[0].x, dots[0].y);
        for (let i = 1; i < dots.length; i++) {
          ctx.lineTo(dots[i].x, dots[i].y);
        }
        ctx.stroke();
      }
    }
    ctx.restore();
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, PAGE.w, PAGE.h);

    // Subtle paper notebook margin
    ctx.strokeStyle = 'rgba(226, 87, 76, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(74, 0);
    ctx.lineTo(74, PAGE.h);
    ctx.stroke();

    // Onion skin of previous page when paused
    if (!playing && onionSkin && pageIdx > 0) {
      drawSketchToCtx(ctx, pages[pageIdx - 1], 0.24);
    }

    const current = pages[pageIdx] ?? emptySketch();
    drawSketchToCtx(ctx, current, 1);
    if (liveStrokeRef.current) {
      drawSketchToCtx(ctx, { v: 1, strokes: [liveStrokeRef.current] }, 1);
    }
  });

  function getPt(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * PAGE.w,
      y: ((e.clientY - rect.top) / rect.height) * PAGE.h,
      p: 0.7,
    };
  }

  function handleDown(e: React.PointerEvent<HTMLCanvasElement>) {
    if (playing) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = getPt(e);
    if (activeStampId) {
      audio.playPaperTap(calm);
      const stamp: PlacedStamp = {
        id: makeHexId(),
        stampId: activeStampId,
        x: pt.x,
        y: pt.y,
        scale: 1,
        rotation: Math.round((Math.random() - 0.5) * 14),
      };
      setPages(prev =>
        prev.map((p, i) => (i === pageIdx ? { ...p, stamps: [...(p.stamps ?? []), stamp] } : p))
      );
      return;
    }
    drawingRef.current = true;
    liveStrokeRef.current = {
      colour,
      size: 16,
      rub: false,
      fold: 1,
      dots: [pt],
    };
  }

  function handleMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current || !liveStrokeRef.current) return;
    const pt = getPt(e);
    const last = liveStrokeRef.current.dots[liveStrokeRef.current.dots.length - 1];
    if (Math.hypot(pt.x - last.x, pt.y - last.y) >= 3) {
      liveStrokeRef.current.dots.push(pt);
      // Trigger paint
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        drawSketchToCtx(ctx, { v: 1, strokes: [liveStrokeRef.current] }, 1);
      }
    }
  }

  function handleUp() {
    if (!drawingRef.current || !liveStrokeRef.current) return;
    const done = liveStrokeRef.current;
    liveStrokeRef.current = null;
    drawingRef.current = false;
    setPages(prev => prev.map((p, i) => (i === pageIdx ? withStroke(p, done) : p)));
  }

  function addPage(duplicate = false) {
    if (pages.length >= MAX_PAGES) return;
    audio.playPaperTap(calm);
    const nextPage: Sketch = duplicate
      ? {
          v: 1 as const,
          strokes: pages[pageIdx].strokes.map(s => ({ ...s, dots: [...s.dots] })),
          stamps: (pages[pageIdx].stamps ?? []).map(st => ({ ...st, id: makeHexId() })),
        }
      : emptySketch();
    const next = [...pages.slice(0, pageIdx + 1), nextPage, ...pages.slice(pageIdx + 1)];
    setPages(next);
    setPageIdx(pageIdx + 1);
  }

  function loadSampleFlip(sceneId: string) {
    const found = STARTER_SCENES.find(s => s.id === sceneId && s.type === 'flip');
    if (!found) return;
    const data = found.data as unknown as FlipBookData;
    setPlaying(false);
    setPages(data.pages);
    setFps(data.fps);
    setPageIdx(0);
    setBookName(found.name);
    audio.playPaperTap(calm);
  }

  function handleSave() {
    const payload: FlipBookData = { type: 'flip', fps, pages };
    onSaveScene(bookName.trim() || 'My Flip Book', 'flip', payload as unknown as Record<string, unknown>);
    setSavedNotice(true);
    audio.playTone(587.33, 'chime', 0.25);
    window.setTimeout(() => setSavedNotice(false), 2000);
  }

  return (
    <main className="dw-desk-shell" data-testid="flipbook-screen">
      <TopBar
        title="Flip Book"
        icon="flip"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <div className="flex items-center gap-2">
            <input
              type="text"
              aria-label="Flip book name"
              value={bookName}
              maxLength={24}
              onChange={e => setBookName(e.target.value)}
              className="rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33] w-44"
            />
            <button type="button" onClick={handleSave} className="dw-btn dw-btn-leaf">
              <Pic name="save" size={18} />
              <span>{savedNotice ? 'Saved!' : 'Save'}</span>
            </button>
          </div>
        }
      />

      {/* Starter Flip Book Loader Bar */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7f1e1]/90 px-4 py-2.5 border-2 border-[#2b2a33]/14">
        <span className="text-sm font-semibold text-[#5d5560]">
          Starter flip books you can remix:
        </span>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => loadSampleFlip('b20000000001')} className="dw-btn min-h-[36px] py-1 px-3 text-sm">
            Bouncing Berry (8 pages)
          </button>
          <button type="button" onClick={() => loadSampleFlip('b20000000002')} className="dw-btn min-h-[36px] py-1 px-3 text-sm">
            Growing Sprout (6 pages)
          </button>
          <button
            type="button"
            onClick={() => {
              setPlaying(false);
              setPages([emptySketch(), emptySketch(), emptySketch(), emptySketch()]);
              setPageIdx(0);
              setBookName('New Flip Book');
            }}
            className="dw-btn min-h-[36px] py-1 px-3 text-sm"
          >
            New blank book
          </button>
        </div>
      </div>

      <div className="dw-dotted-sheet p-4 sm:p-5">
        <div className="overflow-hidden rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0]">
          <canvas
            ref={canvasRef}
            width={PAGE.w}
            height={PAGE.h}
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
            className="block w-full max-h-[520px] object-contain touch-none cursor-crosshair"
          />
        </div>

        {/* Playback & Tool Strip */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="flip-play"
              onClick={() => setPlaying(p => !p)}
              className={`dw-btn ${playing ? 'dw-btn-berry' : 'dw-btn-leaf'}`}
            >
              <Pic name={playing ? 'stop' : 'play'} size={18} />
              <span>{playing ? 'Stop' : 'Play'}</span>
            </button>

            <div className="flex items-center gap-1 rounded-xl bg-[#fffaf0] p-1 border border-[#2b2a33]/15" role="group" aria-label="Flip speed">
              {([4, 8, 12] as const).map(speed => (
                <button
                  key={speed}
                  type="button"
                  onClick={() => setFps(speed)}
                  className={`px-2.5 py-1.5 rounded-lg text-sm font-bold border-0 ${
                    fps === speed ? 'bg-[#2b2a33] text-[#fffaf0]' : 'bg-transparent text-[#2b2a33]'
                  }`}
                >
                  {speed} fps
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-pressed={onionSkin}
              onClick={() => setOnionSkin(v => !v)}
              className={`dw-btn text-sm ${onionSkin ? 'dw-btn-sun' : ''}`}
            >
              Ghost page {onionSkin ? 'on' : 'off'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {PAINT_POTS.slice(0, 6).map(pot => (
              <button
                key={pot.id}
                type="button"
                aria-label={pot.name}
                onClick={() => {
                  setColour(pot.colour);
                  setActiveStampId(null);
                }}
                style={{ backgroundColor: pot.colour }}
                className={`h-9 w-9 rounded-full border-2 ${
                  !activeStampId && colour === pot.colour
                    ? 'border-[#2b2a33] ring-2 ring-[#3d8fd6]'
                    : 'border-[#2b2a33]/30'
                }`}
              />
            ))}
            <button
              type="button"
              onClick={() =>
                setPages(prev =>
                  prev.map((p, i) => {
                    if (i !== pageIdx) return p;
                    if (p.strokes.length > 0) return undoStroke(p);
                    if ((p.stamps?.length ?? 0) > 0) {
                      return { ...p, stamps: (p.stamps ?? []).slice(0, -1) };
                    }
                    return p;
                  })
                )
              }
              className="dw-btn min-h-[38px] px-3 text-sm"
            >
              <Pic name="undo" size={16} />
              <span>Undo</span>
            </button>
          </div>
        </div>

        {/* Stamp Custom Stickers & Cutouts onto Flip Book Frames */}
        <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl bg-[#fffaf0] px-3 py-2 border border-[#2b2a33]/15">
          <span className="text-xs font-bold text-[#5d5560]">
            {activeStampId ? 'Tap page to stamp:' : 'Stamp stickers:'}
          </span>
          {customAssets.slice(0, 8).map(asset => (
            <button
              key={asset.id}
              type="button"
              title={asset.name}
              aria-label={`Stamp ${asset.name}`}
              onClick={() => setActiveStampId(cur => (cur === asset.id ? null : asset.id))}
              className={`h-9 w-9 rounded-lg border p-1 flex items-center justify-center ${
                activeStampId === asset.id
                  ? 'border-[#8a5fbf] bg-[#efe3ff]'
                  : 'border-[#2b2a33]/15 bg-[#f7f1e1]'
              }`}
            >
              <img src={asset.dataUrl} alt={asset.name} className="h-7 w-7 object-contain" />
            </button>
          ))}
          {PAPER_STAMPS.slice(0, 6).map(st => (
            <button
              key={st.id}
              type="button"
              title={st.label}
              aria-label={`Stamp ${st.label}`}
              onClick={() => setActiveStampId(cur => (cur === st.id ? null : st.id))}
              className={`h-9 w-9 rounded-lg border p-1 flex items-center justify-center ${
                activeStampId === st.id
                  ? 'border-[#8a5fbf] bg-[#efe3ff]'
                  : 'border-[#2b2a33]/15 bg-[#f7f1e1]'
              }`}
            >
              <img src={st.dataUri} alt={st.label} className="h-7 w-7 object-contain" />
            </button>
          ))}
          {activeStampId && (
            <button
              type="button"
              onClick={() => setActiveStampId(null)}
              className="text-xs font-bold underline bg-transparent border-0 text-[#2b2a33] ml-auto"
            >
              Back to draw
            </button>
          )}
        </div>

        {/* Page Strip */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {pages.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setPlaying(false);
                setPageIdx(idx);
              }}
              className={`shrink-0 h-11 min-w-[44px] rounded-lg border-2 font-bold text-sm ${
                idx === pageIdx
                  ? 'bg-[#3d8fd6] text-[#fffaf0] border-[#296ca8]'
                  : 'bg-[#fffaf0] text-[#2b2a33] border-[#2b2a33]/20 hover:bg-[#ffe9c4]'
              }`}
            >
              {idx + 1}
            </button>
          ))}
          {pages.length < MAX_PAGES && (
            <>
              <button type="button" onClick={() => addPage(false)} className="dw-btn min-h-[44px] px-3 text-sm shrink-0">
                <Pic name="plus" size={16} />
                <span>Page</span>
              </button>
              <button type="button" onClick={() => addPage(true)} className="dw-btn min-h-[44px] px-3 text-sm shrink-0">
                Copy page
              </button>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
