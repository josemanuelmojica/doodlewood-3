import React, { useEffect, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { audio, classifySoundShape, SCALES, semitoneToFreq } from '../core/music';
import { Pic } from '../data/icons';
import { SOUND_PAINT_STARTERS } from '../data/starters';
import { makeHexId } from '../storage';
import type { SoundInstrument, SoundShape } from '../types';

interface SoundPaintScreenProps {
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
}

const INSTRUMENTS: { id: SoundInstrument; label: string; colour: string }[] = [
  { id: 'marimba', label: 'Leaf Marimba', colour: '#3f9b5f' },
  { id: 'flute', label: 'Sky Flute', colour: '#3d8fd6' },
  { id: 'chime', label: 'Sun Chime', colour: '#f4b63f' },
  { id: 'pluck', label: 'Berry Pluck', colour: '#e2574c' },
];

const CANVAS_W = 760;
const CANVAS_H = 420;

export function SoundPaintScreen({ calm, onToggleCalm, onHome }: SoundPaintScreenProps) {
  const [shapes, setShapes] = useState<SoundShape[]>(() => SOUND_PAINT_STARTERS[0].shapes);
  const [instrument, setInstrument] = useState<SoundInstrument>('marimba');
  const [playing, setPlaying] = useState(false);
  const [playX, setPlayX] = useState(0);
  const [singingId, setSingingId] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const liveDotsRef = useRef<{ x: number; y: number }[]>([]);
  const triggeredRef = useRef<Set<string>>(new Set());

  const currentInst = INSTRUMENTS.find(i => i.id === instrument) ?? INSTRUMENTS[0];

  function playShapeSound(shape: SoundShape) {
    const pentatonic = SCALES.pentatonic;
    const norm = Math.max(0, Math.min(0.99, shape.cy / CANVAS_H));
    const idx = Math.min(pentatonic.length - 1, Math.floor(norm * pentatonic.length));
    const octaveBoost = shape.kind === 'circle' ? 12 : shape.kind === 'triangle' ? 7 : 0;
    const freq = semitoneToFreq(pentatonic[idx] + octaveBoost);
    audio.playTone(freq, shape.instrument, shape.kind === 'line' ? 0.34 : 0.24);
    setSingingId(shape.id);
    window.setTimeout(() => setSingingId(cur => (cur === shape.id ? null : cur)), 240);
  }

  // Sweep playback (steps cleanly left to right)
  useEffect(() => {
    if (!playing) {
      setPlayX(0);
      triggeredRef.current.clear();
      return;
    }
    let x = 0;
    const id = window.setInterval(() => {
      x += 14;
      if (x > CANVAS_W) {
        x = 0;
        triggeredRef.current.clear();
      }
      setPlayX(x);
      for (const sh of shapes) {
        if (!triggeredRef.current.has(sh.id) && x >= sh.minX && x <= sh.maxX + 20) {
          triggeredRef.current.add(sh.id);
          playShapeSound(sh);
        }
      }
    }, 65);
    return () => window.clearInterval(id);
  }, [playing, shapes]);

  // Paint canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Horizontal soft pitch bands
    const bands = ['#ffe2a8', '#fff3b8', '#d6f0c2', '#cfe3f8', '#efe3ff'];
    bands.forEach((b, idx) => {
      ctx.fillStyle = b;
      ctx.globalAlpha = 0.22;
      ctx.fillRect(0, (idx * CANVAS_H) / 5, CANVAS_W, CANVAS_H / 5);
    });
    ctx.globalAlpha = 1;

    // Draw saved sound shapes
    for (const sh of shapes) {
      const isSinging = singingId === sh.id && !calm;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = sh.colour;
      ctx.lineWidth = isSinging ? 15 : 10;

      if (sh.dots.length > 0) {
        ctx.beginPath();
        ctx.moveTo(sh.dots[0].x, sh.dots[0].y);
        for (let i = 1; i < sh.dots.length; i++) {
          ctx.lineTo(sh.dots[i].x, sh.dots[i].y);
        }
        if (sh.kind === 'circle' || sh.kind === 'triangle') {
          ctx.closePath();
          ctx.fillStyle = sh.colour + '33';
          ctx.fill();
        }
        ctx.stroke();
      }

      // Friendly Kandinsky eyes on circles & chime dot on triangles
      if (sh.kind === 'circle') {
        ctx.fillStyle = '#2b2a33';
        ctx.beginPath();
        ctx.arc(sh.cx - 9, sh.cy - 4, 3.5, 0, Math.PI * 2);
        ctx.arc(sh.cx + 9, sh.cy - 4, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#2b2a33';
        ctx.lineWidth = 3;
        ctx.beginPath();
        if (isSinging) {
          ctx.arc(sh.cx, sh.cy + 8, 6, 0, Math.PI * 2);
        } else {
          ctx.arc(sh.cx, sh.cy + 4, 7, 0.15 * Math.PI, 0.85 * Math.PI);
        }
        ctx.stroke();
      } else if (sh.kind === 'triangle') {
        ctx.fillStyle = '#fffaf0';
        ctx.strokeStyle = '#2b2a33';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(sh.cx, sh.cy + 6, isSinging ? 8 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    // Live stroke
    if (liveDotsRef.current.length > 1) {
      ctx.save();
      ctx.strokeStyle = currentInst.colour;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(liveDotsRef.current[0].x, liveDotsRef.current[0].y);
      for (let i = 1; i < liveDotsRef.current.length; i++) {
        ctx.lineTo(liveDotsRef.current[i].x, liveDotsRef.current[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Sweep line
    if (playing) {
      ctx.save();
      ctx.strokeStyle = '#2b2a33';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(playX, 0);
      ctx.lineTo(playX, CANVAS_H);
      ctx.stroke();
      ctx.restore();
    }
  });

  function ptFromEvent(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }

  function handleDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    liveDotsRef.current = [ptFromEvent(e)];
  }

  function handleMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const pt = ptFromEvent(e);
    const prev = liveDotsRef.current[liveDotsRef.current.length - 1];
    if (Math.hypot(pt.x - prev.x, pt.y - prev.y) >= 4) {
      liveDotsRef.current.push(pt);
    }
  }

  function handleUp() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    const dots = [...liveDotsRef.current];
    liveDotsRef.current = [];
    if (dots.length < 2) return;

    const kind = classifySoundShape(dots);
    let minX = Infinity, maxX = -Infinity, sumX = 0, sumY = 0;
    for (const d of dots) {
      if (d.x < minX) minX = d.x;
      if (d.x > maxX) maxX = d.x;
      sumX += d.x;
      sumY += d.y;
    }
    const shape: SoundShape = {
      id: makeHexId(),
      instrument,
      colour: currentInst.colour,
      kind,
      dots,
      cx: sumX / dots.length,
      cy: sumY / dots.length,
      minX,
      maxX,
    };
    setShapes(prev => [...prev, shape]);
    playShapeSound(shape);
  }

  return (
    <main className="dw-desk-shell" data-testid="soundpaint-screen">
      <TopBar
        title="Sound Paint"
        icon="soundpaint"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <button
            type="button"
            data-testid="soundpaint-play"
            onClick={() => setPlaying(p => !p)}
            className={`dw-btn ${playing ? 'dw-btn-berry' : 'dw-btn-leaf'}`}
          >
            <Pic name={playing ? 'stop' : 'play'} size={18} />
            <span>{playing ? 'Stop music' : 'Play painting'}</span>
          </button>
        }
      />

      <div className="dw-dotted-sheet p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <p className="m-0 text-sm text-[#5d5560]">
            Draw high for squeaky notes, low for deep notes. Circles wake up with singing faces, triangles chime!
          </p>
          <div className="flex flex-wrap gap-2">
            {SOUND_PAINT_STARTERS.map(st => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setShapes(st.shapes);
                }}
                className="dw-btn min-h-[36px] py-1 px-3 text-xs"
              >
                {st.title}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPlaying(false);
                setShapes([]);
              }}
              className="dw-btn min-h-[36px] py-1 px-3 text-xs"
            >
              Clear page
            </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0]">
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
            className="block w-full h-auto touch-none cursor-crosshair"
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {INSTRUMENTS.map(inst => (
            <button
              key={inst.id}
              type="button"
              aria-pressed={instrument === inst.id}
              onClick={() => setInstrument(inst.id)}
              style={{
                backgroundColor: instrument === inst.id ? inst.colour : '#fffaf0',
                color: instrument === inst.id && inst.id !== 'chime' ? '#fffaf0' : '#2b2a33',
              }}
              className="dw-btn"
            >
              <span
                className={`h-4 w-4 rounded-full border-2 ${
                  instrument === inst.id ? 'border-[#fffaf0]' : 'border-[#2b2a33]/30'
                }`}
                style={{ backgroundColor: inst.colour }}
              />
              <span>{inst.label}</span>
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
