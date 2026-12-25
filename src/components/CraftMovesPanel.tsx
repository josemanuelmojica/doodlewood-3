import React from 'react';
import { CUSTOM_MOVE_MOTIONS, CUSTOM_MOVE_SOUNDS } from '../core/craftEngine';
import { playFoleySound } from '../core/foleyEngine';
import { audio } from '../core/music';
import { Pic } from '../data/icons';
import type { CustomCharacterMove, CustomMoveMotion, CustomMoveSound } from '../types';

export function playCustomMoveSound(sound: CustomMoveSound, calm: boolean): void {
  if (sound === 'boing') {
    playFoleySound('boing', calm);
  } else if (sound === 'chime') {
    playFoleySound('chime', calm);
  } else if (sound === 'fanfare') {
    playFoleySound('fanfare', calm);
  } else if (sound === 'footsteps') {
    playFoleySound('footsteps', calm);
  } else if (sound === 'pluck') {
    audio.playTone(calm ? 330 : 493.88, 'pluck', 0.16);
  } else {
    audio.playTone(calm ? 329.63 : 440, 'marimba', 0.2);
  }
}

interface CraftMovesPanelProps {
  moves: CustomCharacterMove[];
  selectedMoveId: string;
  playingMoveId: string | null;
  calm: boolean;
  onSelectMove: (id: string) => void;
  onTogglePlayMove: (move: CustomCharacterMove) => void;
  onUpdateMove: (id: string, patch: Partial<CustomCharacterMove>) => void;
  onAddMove: () => void;
  onDeleteMove: (id: string) => void;
  onResetDefaults: () => void;
}

export function CraftMovesPanel({
  moves,
  selectedMoveId,
  playingMoveId,
  calm,
  onSelectMove,
  onTogglePlayMove,
  onUpdateMove,
  onAddMove,
  onDeleteMove,
  onResetDefaults,
}: CraftMovesPanelProps) {
  const activeMove = moves.find(m => m.id === selectedMoveId) ?? moves[0];

  return (
    <div className="space-y-4 max-h-[680px] overflow-y-auto pr-1" data-testid="craft-moves-panel">
      <div className="rounded-xl border-2 border-[#2b2a33]/18 bg-[#ffe9c4]/70 p-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="m-0 text-sm font-bold text-[#2b2a33]">Custom Character Moves</h3>
          <p className="m-0 mt-0.5 text-xs text-[#5d5560]">
            Design signature dances, hops, and sounds that carry right onto the Play Stage.
          </p>
        </div>
        <button
          type="button"
          data-testid="add-custom-move"
          onClick={onAddMove}
          className="dw-btn dw-btn-leaf min-h-[36px] py-1 px-3 text-xs whitespace-nowrap"
        >
          <span>+ New Move</span>
        </button>
      </div>

      {/* Move Cards List */}
      <div className="space-y-2">
        {moves.map(mv => {
          const isSelected = activeMove?.id === mv.id;
          const isPlaying = playingMoveId === mv.id;
          return (
            <div
              key={mv.id}
              className={`rounded-xl border-2 p-2.5 flex items-center justify-between gap-2 ${
                isSelected
                  ? 'border-[#3f9b5f] bg-[#e9f5df]'
                  : 'border-[#2b2a33]/15 bg-[#fffaf0]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectMove(mv.id)}
                className="min-w-0 flex-1 text-left bg-transparent border-0 p-0 cursor-pointer"
              >
                <div className="text-sm font-bold text-[#2b2a33] truncate">{mv.name}</div>
                <div className="text-[11px] text-[#5d5560] tabular-nums">
                  {CUSTOM_MOVE_MOTIONS.find(m => m.id === mv.motion)?.label ?? mv.motion} · Height{' '}
                  {mv.height} · Speed {mv.speed}x
                </div>
              </button>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  data-testid={`play-move-${mv.id}`}
                  aria-pressed={isPlaying}
                  onClick={() => onTogglePlayMove(mv)}
                  className={`dw-btn min-h-[36px] py-1 px-2.5 text-xs whitespace-nowrap ${
                    isPlaying ? 'dw-btn-berry' : 'dw-btn-sun'
                  }`}
                >
                  <Pic name="play" size={14} />
                  <span>{isPlaying ? 'Stop' : 'Test'}</span>
                </button>
                {moves.length > 1 && (
                  <button
                    type="button"
                    aria-label={`Remove move ${mv.name}`}
                    onClick={() => onDeleteMove(mv.id)}
                    className="rounded-lg border-2 border-[#e2574c]/35 bg-[#ffebe8] px-2 py-1.5 text-xs font-bold text-[#a33d2e] min-h-[36px]"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Move Editor */}
      {activeMove && (
        <div className="rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-3.5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="move-name-input" className="text-xs font-bold text-[#5d5560]">
              Move Name
            </label>
            <button
              type="button"
              onClick={onResetDefaults}
              className="text-[11px] font-bold text-[#5d5560] underline bg-transparent border-0 cursor-pointer"
            >
              Reset Starter Moves
            </button>
          </div>
          <input
            id="move-name-input"
            type="text"
            data-testid="move-name-input"
            maxLength={24}
            value={activeMove.name}
            onChange={e => onUpdateMove(activeMove.id, { name: e.target.value })}
            className="w-full rounded-lg border-2 border-[#2b2a33]/20 bg-[#fdf8ed] px-3 py-2 text-sm font-bold text-[#2b2a33]"
          />

          <div>
            <div className="text-xs font-bold text-[#5d5560] mb-1.5">Motion Style</div>
            <div className="grid grid-cols-2 gap-1.5">
              {CUSTOM_MOVE_MOTIONS.map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => onUpdateMove(activeMove.id, { motion: m.id as CustomMoveMotion })}
                  className={`rounded-lg border-2 py-1.5 px-2 text-left ${
                    activeMove.motion === m.id
                      ? 'border-[#3d8fd6] bg-[#cfe3f8] text-[#2b2a33]'
                      : 'border-[#2b2a33]/15 bg-[#fdf8ed] text-[#2b2a33]'
                  }`}
                >
                  <div className="text-xs font-bold">{m.label}</div>
                  <div className="text-[10px] text-[#5d5560] truncate">{m.hint}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-bold text-[#5d5560] mb-1.5">Sound Effect</div>
            <div className="grid grid-cols-3 gap-1.5">
              {CUSTOM_MOVE_SOUNDS.map(s => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onUpdateMove(activeMove.id, { sound: s.id });
                    playCustomMoveSound(s.id, calm);
                  }}
                  className={`rounded-lg border-2 py-1.5 px-2 text-xs font-bold ${
                    activeMove.sound === s.id
                      ? 'border-[#8a5fbf] bg-[#efe3ff] text-[#2b2a33]'
                      : 'border-[#2b2a33]/15 bg-[#fdf8ed] text-[#2b2a33]'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <label className="block text-xs font-bold text-[#2b2a33]">
              <span className="flex justify-between">
                <span>Bounce Height</span>
                <span className="tabular-nums text-[#5d5560]">{activeMove.height}px</span>
              </span>
              <input
                type="range"
                min={0}
                max={60}
                step={2}
                value={activeMove.height}
                onChange={e => onUpdateMove(activeMove.id, { height: Number(e.target.value) })}
                className="w-full mt-1 accent-[#3f9b5f]"
              />
            </label>

            <label className="block text-xs font-bold text-[#2b2a33]">
              <span className="flex justify-between">
                <span>Wiggle Tilt</span>
                <span className="tabular-nums text-[#5d5560]">{activeMove.tilt} deg</span>
              </span>
              <input
                type="range"
                min={0}
                max={35}
                step={1}
                value={activeMove.tilt}
                onChange={e => onUpdateMove(activeMove.id, { tilt: Number(e.target.value) })}
                className="w-full mt-1 accent-[#3d8fd6]"
              />
            </label>

            <label className="block text-xs font-bold text-[#2b2a33]">
              <span className="flex justify-between">
                <span>Speed</span>
                <span className="tabular-nums text-[#5d5560]">{activeMove.speed}x</span>
              </span>
              <input
                type="range"
                min={1}
                max={3}
                step={0.5}
                value={activeMove.speed}
                onChange={e => onUpdateMove(activeMove.id, { speed: Number(e.target.value) })}
                className="w-full mt-1 accent-[#f07c38]"
              />
            </label>

            <label className="block text-xs font-bold text-[#2b2a33]">
              <span className="flex justify-between">
                <span>Squash &amp; Stretch</span>
                <span className="tabular-nums text-[#5d5560]">{activeMove.squash}%</span>
              </span>
              <input
                type="range"
                min={0}
                max={25}
                step={1}
                value={activeMove.squash}
                onChange={e => onUpdateMove(activeMove.id, { squash: Number(e.target.value) })}
                className="w-full mt-1 accent-[#8a5fbf]"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}
