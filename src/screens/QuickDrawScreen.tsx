import React, { useEffect, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { audio } from '../core/music';
import { Pic } from '../data/icons';
import { QUICK_DRAW_PROMPTS } from '../data/starters';

interface QuickDrawScreenProps {
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
}

const TOTAL_SECONDS = 10;

export function QuickDrawScreen({ calm, onToggleCalm, onHome }: QuickDrawScreenProps) {
  const [promptIdx, setPromptIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [running, setRunning] = useState(false);
  const [strip, setStrip] = useState<{ prompt: string; img: string }[]>([]);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  const current = QUICK_DRAW_PROMPTS[promptIdx % QUICK_DRAW_PROMPTS.length];

  function clearCanvas() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  useEffect(() => {
    clearCanvas();
  }, [promptIdx]);

  // Stepped 10-second JS timer (automatically pauses & switches to child-paced "Next pose" in Calm!)
  useEffect(() => {
    if (calm || !running) return;
    const id = window.setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          saveAndAdvance();
          return TOTAL_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  });

  function saveAndAdvance() {
    const canvas = canvasRef.current;
    if (canvas) {
      const img = canvas.toDataURL('image/png');
      setStrip(prev => [{ prompt: current.prompt, img }, ...prev].slice(0, 6));
    }
    audio.playPaperTap(calm);
    setPromptIdx(i => (i + 1) % QUICK_DRAW_PROMPTS.length);
    setSecondsLeft(TOTAL_SECONDS);
  }

  function pt(e: React.PointerEvent<HTMLCanvasElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * e.currentTarget.width,
      y: ((e.clientY - rect.top) / rect.height) * e.currentTarget.height,
    };
  }

  function handleDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    if (!calm && !running) setRunning(true);
    drawingRef.current = true;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const p = pt(e);
    ctx.strokeStyle = current.colour;
    ctx.lineWidth = 18;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  }

  function handleMove(e: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const ctx = e.currentTarget.getContext('2d');
    if (!ctx) return;
    const p = pt(e);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  }

  function handleUp() {
    drawingRef.current = false;
  }

  return (
    <main className="dw-desk-shell" data-testid="quickdraw-screen">
      <TopBar
        title="Quick Draw"
        icon="quickdraw"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <button
            type="button"
            data-testid="next-pose"
            onClick={saveAndAdvance}
            className="dw-btn dw-btn-leaf"
          >
            <span>Next pose</span>
          </button>
        }
      />

      <section className="dw-dotted-sheet p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="m-0 text-xs font-semibold text-[#5d5560]">
              {calm ? 'Calm mode · take all the time you like' : 'Fat-marker warmup · 10 seconds per pose'}
            </p>
            <h2 className="m-0 mt-0.5 text-2xl font-bold text-[#2b2a33]">{current.prompt}</h2>
          </div>

          {!calm && (
            <div className="flex items-center gap-2">
              <div className="flex gap-1" aria-label={`${secondsLeft} seconds remaining`}>
                {Array.from({ length: TOTAL_SECONDS }, (_, i) => (
                  <span
                    key={i}
                    className={`h-5 w-3.5 rounded-sm border border-[#2b2a33]/25 ${
                      i < secondsLeft ? 'bg-[#f4b63f]' : 'bg-[#f7f1e1]'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setRunning(r => !r)}
                className="dw-btn min-h-[36px] py-1 px-3 text-xs"
              >
                {running ? 'Pause' : 'Start timer'}
              </button>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0]">
          <canvas
            ref={canvasRef}
            width={760}
            height={420}
            onPointerDown={handleDown}
            onPointerMove={handleMove}
            onPointerUp={handleUp}
            onPointerCancel={handleUp}
            className="block w-full h-auto touch-none cursor-crosshair"
          />
        </div>

        {strip.length > 0 && (
          <div className="mt-5">
            <h3 className="m-0 mb-2 text-sm font-bold text-[#5d5560]">Your warmup strip</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {strip.map((item, idx) => (
                <div key={idx} className="dw-paper-card p-2">
                  <img src={item.img} alt={item.prompt} className="w-full h-20 object-contain rounded" />
                  <p className="m-0 mt-1 text-xs text-[#5d5560] truncate">{item.prompt}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
