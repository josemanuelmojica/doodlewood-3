import React, { useEffect, useMemo, useRef, useState } from 'react';
import { playCustomMoveSound } from '../components/CraftMovesPanel';
import { TopBar } from '../components/TopBar';
import { evaluateCustomMoveFrame, getDefaultMovesForBody } from '../core/craftEngine';
import { audio, levelToBeatPattern } from '../core/music';
import { checkLevelReachability, createHero, guessSkeleton, stepHero } from '../core/platformer';
import { Pic } from '../data/icons';
import { initHooks } from '../storage';
import type { BeatPattern, Creation, CustomCharacterMove, Joint } from '../types';

interface PlayStageScreenProps {
  creation: Creation;
  allCreations: Creation[];
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onUpdateCreation: (updated: Creation) => void;
  onEditInCraftBox?: (creation: Creation) => void;
  onRemixWorldToMusic: (pattern: BeatPattern, title: string) => void;
}

type PalAction = 'idle' | 'walk' | 'wave' | 'jump' | 'dance';

export function PlayStageScreen({
  creation,
  allCreations,
  calm,
  onToggleCalm,
  onHome,
  onUpdateCreation,
  onEditInCraftBox,
  onRemixWorldToMusic,
}: PlayStageScreenProps) {
  if (creation.kind === 'world' && creation.level) {
    return (
      <WorldPlayStage
        creation={creation}
        heroes={allCreations.filter(c => c.kind !== 'world')}
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        onRemixWorldToMusic={onRemixWorldToMusic}
      />
    );
  }

  return (
    <CharacterPlayStage
      creation={creation}
      calm={calm}
      onToggleCalm={onToggleCalm}
      onHome={onHome}
      onUpdateCreation={onUpdateCreation}
      onEditInCraftBox={onEditInCraftBox}
    />
  );
}

function CharacterPlayStage({
  creation,
  calm,
  onToggleCalm,
  onHome,
  onUpdateCreation,
  onEditInCraftBox,
}: {
  creation: Creation;
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onUpdateCreation: (updated: Creation) => void;
  onEditInCraftBox?: (creation: Creation) => void;
}) {
  const [action, setAction] = useState<PalAction>('idle');
  const [activeCustomMoveId, setActiveCustomMoveId] = useState<string | null>(null);
  const [customMovePhase, setCustomMovePhase] = useState(0);
  const [puppetMode, setPuppetMode] = useState(false);
  const [editJoints, setEditJoints] = useState(false);
  const [joints, setJoints] = useState<Joint[]>(() => creation.joints ?? guessSkeleton(300, 340));
  const [dragJointIdx, setDragJointIdx] = useState<number | null>(null);
  const [hopPulse, setHopPulse] = useState(0);
  const [bendX, setBendX] = useState(0);
  const [eyeTarget, setEyeTarget] = useState({ x: 0.5, y: 0.5 });
  const [blinking, setBlinking] = useState(false);
  const [stepTick, setStepTick] = useState(0);
  const [pinAngle, setPinAngle] = useState(0);

  const stageRef = useRef<HTMLDivElement | null>(null);

  // Stepped 8-fps handmade motion clock (stops under Calm!)
  useEffect(() => {
    if (calm) {
      setStepTick(0);
      setBlinking(false);
      return;
    }
    const id = window.setInterval(() => {
      setStepTick(t => (t + 1) % 24);
    }, 125);
    return () => window.clearInterval(id);
  }, [calm]);

  // Auto-blinking eyes (off under Calm)
  useEffect(() => {
    if (calm) {
      setBlinking(false);
      return;
    }
    const id = window.setInterval(() => {
      setBlinking(true);
      window.setTimeout(() => setBlinking(false), 140);
    }, 3400);
    return () => window.clearInterval(id);
  }, [calm]);

  const customMoves: CustomCharacterMove[] = useMemo(() => {
    if (creation.customMoves && creation.customMoves.length > 0) return creation.customMoves;
    if (creation.craftRecipe?.customMoves && creation.craftRecipe.customMoves.length > 0) {
      return creation.craftRecipe.customMoves;
    }
    return getDefaultMovesForBody(creation.craftRecipe?.body ?? 'frog');
  }, [creation.customMoves, creation.craftRecipe]);

  const activeCustomMove = useMemo(
    () => customMoves.find(m => m.id === activeCustomMoveId) ?? null,
    [customMoves, activeCustomMoveId]
  );

  // Smooth phase clock for active custom move (stops under Calm)
  useEffect(() => {
    if (!activeCustomMove || calm || editJoints || puppetMode) {
      setCustomMovePhase(0);
      return;
    }
    const id = window.setInterval(() => {
      setCustomMovePhase(p => (p + 0.032 * activeCustomMove.speed) % 1);
    }, 40);
    return () => window.clearInterval(id);
  }, [activeCustomMove, calm, editJoints, puppetMode]);

  // Spring settle for brass-brad puppet swing
  useEffect(() => {
    if (!puppetMode || calm || Math.abs(pinAngle) < 0.4) return;
    const id = window.setInterval(() => {
      setPinAngle(a => (Math.abs(a) < 0.8 ? 0 : -a * 0.72));
    }, 110);
    return () => window.clearInterval(id);
  }, [puppetMode, calm, pinAngle]);

  function triggerHop() {
    audio.playTone(392, 'marimba', 0.2);
    setHopPulse(p => p + 1);
    initHooks({ beatHops: hopPulse + 1 });
    window.setTimeout(() => setBendX(0), 260);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    setEyeTarget({ x: nx, y: ny });

    if (dragJointIdx !== null && editJoints) {
      const next = joints.map((j, idx) =>
        idx === dragJointIdx ? { ...j, x: nx * 300, y: ny * 340 } : j
      );
      setJoints(next);
      return;
    }

    if (e.buttons === 1) {
      if (puppetMode) {
        setPinAngle((nx - 0.5) * 44);
      } else {
        setBendX((nx - 0.5) * 26);
      }
    }
  }

  function saveJoints() {
    onUpdateCreation({ ...creation, joints, joint_source: 'user' });
    setEditJoints(false);
    audio.playTone(523.25, 'chime', 0.22);
  }

  // Compute stepped handmade transform for the paper actor
  let translateX = 0;
  let translateY = 0;
  let rotateDeg = bendX * 0.5 + (puppetMode ? pinAngle : 0);
  let scaleX = 1;
  let scaleY = 1;

  if (!calm && !editJoints && !puppetMode) {
    if (activeCustomMove) {
      const frame = evaluateCustomMoveFrame(activeCustomMove, customMovePhase);
      translateX += frame.translateX;
      translateY += frame.translateY;
      rotateDeg += frame.rotateDeg;
      scaleX = frame.scaleX;
      scaleY = frame.scaleY;
    } else {
      const phase = stepTick % 8;
      if (action === 'idle') {
        scaleY = phase < 4 ? 1.02 : 0.98;
        scaleX = phase < 4 ? 0.99 : 1.01;
      } else if (action === 'walk') {
        rotateDeg += phase % 2 === 0 ? -5 : 5;
        translateY = phase % 2 === 0 ? -8 : 0;
      } else if (action === 'wave') {
        rotateDeg += phase < 4 ? -8 : 8;
      } else if (action === 'jump') {
        translateY = phase === 2 || phase === 3 ? -46 : phase === 1 || phase === 4 ? -18 : 0;
        scaleY = phase === 0 || phase === 5 ? 0.88 : 1.08;
        scaleX = phase === 0 || phase === 5 ? 1.12 : 0.94;
      } else if (action === 'dance') {
        rotateDeg += [-10, 0, 10, 0, -6, 6, -10, 8][phase];
        translateY = phase % 2 === 0 ? -14 : 2;
        scaleX = phase % 2 === 0 ? 1.06 : 0.95;
      }
    }
  }

  const eyeShiftX = (eyeTarget.x - 0.5) * 8;
  const eyeShiftY = (eyeTarget.y - 0.5) * 6;
  const showGenericTrackingEyes =
    creation.kind === 'critter' && Boolean(creation.rig) && !puppetMode && !creation.craftRecipe;

  return (
    <main className="dw-desk-shell" data-testid="play-stage-screen">
      <TopBar
        title={creation.name}
        icon={creation.kind === 'pal' ? 'pal' : 'critter'}
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            {onEditInCraftBox && (
              <button
                type="button"
                data-testid="edit-in-craftbox"
                onClick={() => {
                  audio.playPaperTap(calm);
                  onEditInCraftBox(creation);
                }}
                className="dw-btn dw-btn-leaf whitespace-nowrap"
              >
                <Pic name="scissors" size={18} />
                <span>Edit Parts &amp; Moves</span>
              </button>
            )}
            <button
              type="button"
              data-testid="open-puppet"
              aria-pressed={puppetMode}
              onClick={() => {
                setPuppetMode(v => !v);
                setEditJoints(false);
                setPinAngle(0);
                audio.playPaperTap(calm);
              }}
              className={`dw-btn whitespace-nowrap ${puppetMode ? 'dw-btn-plum' : 'dw-btn-sun'}`}
            >
              <Pic name="puppet" size={20} />
              <span>{puppetMode ? 'Done puppet' : 'Make puppet'}</span>
            </button>
          </div>
        }
      />

      <div className="dw-dotted-sheet p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <p className="m-0 text-sm text-[#5d5560]">
            {puppetMode
              ? 'Drag your paper puppet left and right to swing around its brass brad pins.'
              : editJoints
              ? 'Drag the 16 brass pins to match shoulders, elbows, knees, and feet.'
              : 'Tap your creation to hop, or drag sideways to make it wiggle.'}
          </p>
          {creation.kind === 'pal' && !puppetMode && (
            <button
              type="button"
              onClick={() => (editJoints ? saveJoints() : setEditJoints(true))}
              className={`dw-btn min-h-[38px] text-sm ${editJoints ? 'dw-btn-leaf' : ''}`}
            >
              <span>{editJoints ? 'Save joints' : 'Fix joints'}</span>
            </button>
          )}
        </div>

        {/* Interactive Cut-Paper Pop-Up Diorama Stage */}
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerUp={() => {
            setDragJointIdx(null);
            setBendX(0);
          }}
          onClick={() => {
            if (!editJoints && !puppetMode) triggerHop();
          }}
          className="relative mx-auto flex h-[390px] max-w-2xl items-center justify-center overflow-hidden rounded-2xl border-4 border-[#a9835a] select-none touch-none shadow-[inset_0_8px_18px_rgba(74,48,22,0.16)]"
          style={{
            background:
              'linear-gradient(180deg, #dfeefb 0%, #f7f1e1 62%, #d9be95 62%, #c9a274 100%)',
          }}
        >
          {/* Layered Cut-Paper Hills & Sun */}
          <svg
            viewBox="0 0 680 390"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            <circle cx="570" cy="72" r="36" fill="#f4b63f" stroke="#2b2a33" strokeOpacity="0.18" strokeWidth="3" />
            <path d="M0 245 Q170 165 360 225 T680 210 L680 300 L0 300 Z" fill="#84bf8a" />
            <path d="M0 272 Q210 210 430 258 T680 246 L680 310 L0 310 Z" fill="#3f9b5f" />
            <rect x="0" y="295" width="680" height="95" fill="#d6b488" />
            <line x1="0" y1="295" x2="680" y2="295" stroke="#8d5e32" strokeWidth="3" />
          </svg>
          {/* Paper Ground Shadow */}
          <div
            aria-hidden="true"
            className="absolute bottom-14 h-6 w-44 rounded-full bg-[#2b2a33]/15 transition-transform"
            style={{
              transform: `scale(${Math.max(0.65, 1 + translateY / 160)})`,
            }}
          />

          {/* Actor Container */}
          <div
            key={hopPulse}
            className={`relative w-[270px] h-[300px] flex items-center justify-center ${
              hopPulse > 0 && !calm ? 'dw-hop-step' : ''
            }`}
            style={{
              transform: `translate(${translateX}px, ${translateY}px) rotate(${rotateDeg}deg) scale(${scaleX}, ${scaleY})`,
              transformOrigin: puppetMode ? '50% 24%' : '50% 88%',
            }}
          >
            <img
              src={creation.cutout_url}
              alt={creation.name}
              draggable={false}
              className="max-h-full max-w-full object-contain drop-shadow-[4px_5px_0_rgba(74,48,22,0.35)]"
            />

            {/* Critter Tracking Eyes Overlay (sketched critters without Craft Box custom eyes) */}
            {showGenericTrackingEyes && creation.rig && (
              <svg
                viewBox="0 0 300 300"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {creation.rig.eyes.map((eye, idx) => (
                  <g key={idx}>
                    {blinking ? (
                      <line
                        x1={eye.x - eye.r * 0.7}
                        y1={eye.y}
                        x2={eye.x + eye.r * 0.7}
                        y2={eye.y}
                        stroke="#2b2a33"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />
                    ) : (
                      <>
                        <circle cx={eye.x} cy={eye.y} r={eye.r * 0.75} fill="#fffaf0" stroke="#2b2a33" strokeWidth="2.5" />
                        <circle
                          cx={eye.x + eyeShiftX}
                          cy={eye.y + eyeShiftY}
                          r={eye.r * 0.35}
                          fill="#2b2a33"
                        />
                      </>
                    )}
                  </g>
                ))}
              </svg>
            )}

            {/* Brass-Brad Puppet Pins Overlay */}
            {puppetMode && (
              <svg
                viewBox="0 0 300 340"
                className="pointer-events-none absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                {[
                  { x: 150, y: 92 },
                  { x: 108, y: 150 },
                  { x: 192, y: 150 },
                  { x: 126, y: 235 },
                  { x: 174, y: 235 },
                ].map((pin, idx) => (
                  <g key={idx}>
                    <circle cx={pin.x} cy={pin.y} r="9" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2.5" />
                    <line x1={pin.x - 4} y1={pin.y} x2={pin.x + 4} y2={pin.y} stroke="#2b2a33" strokeWidth="2" />
                  </g>
                ))}
              </svg>
            )}

            {/* Editable 16-Joint Skeleton Overlay */}
            {editJoints && (
              <svg viewBox="0 0 300 340" className="absolute inset-0 h-full w-full">
                {joints.map((j, idx) => (
                  <g
                    key={j.name}
                    onPointerDown={e => {
                      e.stopPropagation();
                      setDragJointIdx(idx);
                    }}
                    className="cursor-grab"
                  >
                    <circle cx={j.x} cy={j.y} r="8" fill="#e2574c" stroke="#fffaf0" strokeWidth="2.5" />
                  </g>
                ))}
              </svg>
            )}
          </div>
        </div>

        {/* Action Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
          {(
            [
              ['idle', 'Rest'],
              ['walk', 'Walk'],
              ['wave', 'Wave'],
              ['jump', 'Hop'],
              ['dance', 'Dance'],
            ] as const
          ).map(([act, label]) => (
            <button
              key={act}
              type="button"
              aria-pressed={action === act && !activeCustomMoveId}
              onClick={() => {
                setAction(act);
                setActiveCustomMoveId(null);
                setPuppetMode(false);
                triggerHop();
              }}
              className={`dw-btn ${
                action === act && !activeCustomMoveId && !puppetMode ? 'dw-btn-leaf' : ''
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Custom Signature Moves Bar */}
        {customMoves.length > 0 && (
          <div
            className="mt-3 pt-3 border-t-2 border-dashed border-[#2b2a33]/15 flex flex-wrap items-center justify-center gap-2"
            data-testid="play-custom-moves-bar"
          >
            <span className="text-xs font-bold text-[#5d5560] mr-1">Custom Moves:</span>
            {customMoves.map(mv => (
              <button
                key={mv.id}
                type="button"
                data-testid={`stage-move-${mv.id}`}
                aria-pressed={activeCustomMoveId === mv.id}
                onClick={() => {
                  setPuppetMode(false);
                  if (activeCustomMoveId === mv.id) {
                    setActiveCustomMoveId(null);
                  } else {
                    setActiveCustomMoveId(mv.id);
                    playCustomMoveSound(mv.sound, calm);
                  }
                }}
                className={`dw-btn min-h-[38px] py-1 px-3 text-sm whitespace-nowrap ${
                  activeCustomMoveId === mv.id ? 'dw-btn-sky' : 'dw-btn-sun'
                }`}
              >
                <Pic name="play" size={14} />
                <span>{mv.name}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

function WorldPlayStage({
  creation,
  heroes,
  calm,
  onToggleCalm,
  onHome,
  onRemixWorldToMusic,
}: {
  creation: Creation;
  heroes: Creation[];
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onRemixWorldToMusic: (pattern: BeatPattern, title: string) => void;
}) {
  const level = creation.level!;
  const reachability = checkLevelReachability(level);

  const [selectedHeroId, setSelectedHeroId] = useState<string>(heroes[0]?.id ?? 'dot');
  const [hero, setHero] = useState(() => createHero(level));
  const [wonBanner, setWonBanner] = useState(false);

  const inputRef = useRef({ left: false, right: false, jump: false });
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroImgRef = useRef<HTMLImageElement | null>(null);

  const selectedHero = heroes.find(h => h.id === selectedHeroId) ?? null;

  useEffect(() => {
    if (!selectedHero) {
      heroImgRef.current = null;
      return;
    }
    const img = new Image();
    img.src = selectedHero.cutout_url;
    heroImgRef.current = img;
  }, [selectedHero]);

  // Keyboard controls (Arrow keys + WASD + Space)
  useEffect(() => {
    const onKey = (down: boolean) => (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') inputRef.current.left = down;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') inputRef.current.right = down;
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        if (down) e.preventDefault();
        inputRef.current.jump = down;
      }
    };
    const kd = onKey(true);
    const ku = onKey(false);
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    return () => {
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
    };
  }, []);

  // Game loop
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let current = createHero(level);
    setHero(current);
    setWonBanner(false);

    const tick = (now: number) => {
      const dt = Math.min(0.04, (now - last) / 1000);
      last = now;
      const next = stepHero(current, inputRef.current, level, dt);
      if (next.bounced) audio.playTone(440, 'marimba', 0.16);
      if (next.won && !current.won) {
        setWonBanner(true);
        audio.playTone(523.25, 'chime', 0.25);
        window.setTimeout(() => audio.playTone(659.25, 'chime', 0.3), 130);
      }
      current = next;
      setHero(next);
      raf = window.requestAnimationFrame(tick);
    };
    raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [level]);

  // Render Marker World Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#fffaf0';
    ctx.fillRect(0, 0, level.width, level.height);

    // Dotted paper background
    ctx.fillStyle = 'rgba(43, 42, 51, 0.08)';
    for (let x = 24; x < level.width; x += 28) {
      for (let y = 24; y < level.height; y += 28) {
        ctx.beginPath();
        ctx.arc(x, y, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Platforms
    for (const p of level.platforms) {
      if (p.kind === 'goal') {
        ctx.strokeStyle = '#2b2a33';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(p.x + 12, p.y + p.h);
        ctx.lineTo(p.x + 12, p.y);
        ctx.stroke();
        ctx.fillStyle = '#3d8fd6';
        ctx.beginPath();
        ctx.moveTo(p.x + 12, p.y + 4);
        ctx.lineTo(p.x + p.w, p.y + 18);
        ctx.lineTo(p.x + 12, p.y + 34);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle =
          p.kind === 'bounce' ? '#3f9b5f' : p.kind === 'hazard' ? '#e2574c' : '#2b2a33';
        ctx.beginPath();
        ctx.roundRect(p.x, p.y, p.w, p.h, 8);
        ctx.fill();
      }
    }

    // Hero
    const img = heroImgRef.current;
    if (img && img.complete) {
      ctx.drawImage(img, hero.x - 6, hero.y - 6, 48, 52);
    } else {
      ctx.fillStyle = '#f4b63f';
      ctx.strokeStyle = '#2b2a33';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(hero.x + 18, hero.y + 22, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }, [hero, level]);

  function remixAsTune() {
    const pattern = levelToBeatPattern(level);
    audio.playTone(523.25, 'marimba', 0.2);
    onRemixWorldToMusic(pattern, `${creation.name} Tune`);
  }

  return (
    <main className="dw-desk-shell" data-testid="world-stage-screen">
      <TopBar
        title={creation.name}
        icon="world"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <button type="button" onClick={remixAsTune} className="dw-btn dw-btn-sun">
            <Pic name="music" size={18} />
            <span>Remix as tune</span>
          </button>
        }
      />

      <div className="dw-dotted-sheet p-4 sm:p-5">
        {!reachability.reachable && reachability.warnings.length > 0 && (
          <div className="mb-3 rounded-xl bg-[#ffe9c4] px-4 py-2.5 text-sm text-[#2b2a33] border border-[#2b2a33]/15">
            {reachability.warnings[0]}
          </div>
        )}

        {wonBanner && (
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#d6f0c2] px-4 py-3 border-2 border-[#3f9b5f]">
            <span className="dw-head text-lg font-bold text-[#2b2a33]">
              You made it to the blue flag!
            </span>
            <button
              type="button"
              onClick={() => {
                setHero(createHero(level));
                setWonBanner(false);
              }}
              className="dw-btn dw-btn-leaf min-h-[38px] text-sm"
            >
              Play again
            </button>
          </div>
        )}

        <div className="overflow-hidden rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0]">
          <canvas
            ref={canvasRef}
            width={level.width}
            height={level.height}
            data-testid="world-canvas"
            className="block w-full h-auto"
          />
        </div>

        {/* Touch Controls + Hero Picker */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              data-testid="pad-left"
              onPointerDown={() => (inputRef.current.left = true)}
              onPointerUp={() => (inputRef.current.left = false)}
              onPointerLeave={() => (inputRef.current.left = false)}
              className="dw-btn min-w-[78px]"
            >
              Left
            </button>
            <button
              type="button"
              data-testid="pad-right"
              onPointerDown={() => (inputRef.current.right = true)}
              onPointerUp={() => (inputRef.current.right = false)}
              onPointerLeave={() => (inputRef.current.right = false)}
              className="dw-btn min-w-[78px]"
            >
              Right
            </button>
            <button
              type="button"
              data-testid="pad-jump"
              onPointerDown={() => (inputRef.current.jump = true)}
              onPointerUp={() => (inputRef.current.jump = false)}
              onPointerLeave={() => (inputRef.current.jump = false)}
              className="dw-btn dw-btn-leaf min-w-[88px]"
            >
              Jump
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm font-semibold text-[#5d5560]">Hero:</span>
            {heroes.slice(0, 5).map(h => (
              <button
                key={h.id}
                type="button"
                onClick={() => setSelectedHeroId(h.id)}
                className={`dw-btn min-h-[38px] py-1 px-2.5 text-sm ${
                  selectedHeroId === h.id ? 'dw-btn-sky' : ''
                }`}
              >
                {h.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
}
