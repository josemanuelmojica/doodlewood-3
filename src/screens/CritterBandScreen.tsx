import React, { useEffect, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { audio, SCALES, semitoneToFreq } from '../core/music';
import { Pic } from '../data/icons';
import { BAND_PRESETS } from '../data/starters';
import { initHooks } from '../storage';
import type { BandChannel } from '../types';

interface CritterBandScreenProps {
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
}

export function CritterBandScreen({ calm, onToggleCalm, onHome }: CritterBandScreenProps) {
  const [channels, setChannels] = useState<BandChannel[]>(() =>
    BAND_PRESETS[0].channels.map(c => ({ ...c, steps: [...c.steps] }))
  );
  const [tempo, setTempo] = useState(BAND_PRESETS[0].tempo);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);

  useEffect(() => {
    if (!playing) {
      setStep(-1);
      return;
    }
    let s = 0;
    const ms = Math.round((60 / tempo / 2) * 1000);
    const runStep = () => {
      setStep(s);
      if (!calm) {
        initHooks({ beatHops: (window.__dw?.beatHops ?? 0) + 1 });
      }
      for (const ch of channels) {
        if (!ch.enabled) continue;
        const val = ch.steps[s];
        if (!val) continue;
        const note = SCALES.pentatonic[5 - Math.min(5, val)] ?? 0;
        if (ch.animal === 'frog') {
          audio.playTone(semitoneToFreq(note), 'bass', 0.24, 0.2);
        } else if (ch.animal === 'owl') {
          audio.playTone(semitoneToFreq(note + 12), 'chime', 0.28, 0.14);
        } else if (ch.animal === 'fox') {
          audio.playDrum(val === 1 ? 'kick' : val === 2 ? 'wood' : 'shaker');
        } else {
          audio.playTone(semitoneToFreq(note + 12), 'flute', 0.24, 0.14);
        }
      }
      s = (s + 1) % 8;
    };
    runStep();
    const id = window.setInterval(runStep, ms);
    return () => window.clearInterval(id);
  }, [playing, tempo, channels, calm]);

  function toggleChannel(id: string) {
    setChannels(prev => prev.map(c => (c.id === id ? { ...c, enabled: !c.enabled } : c)));
    audio.playPaperTap(calm);
  }

  function cycleTile(chId: string, idx: number) {
    setChannels(prev =>
      prev.map(c => {
        if (c.id !== chId) return c;
        const nextSteps = [...c.steps];
        nextSteps[idx] = (nextSteps[idx] + 1) % 6;
        return { ...c, steps: nextSteps };
      })
    );
    audio.playPaperTap(calm);
  }

  function loadPreset(presetId: string) {
    const found = BAND_PRESETS.find(p => p.id === presetId);
    if (!found) return;
    setChannels(found.channels.map(c => ({ ...c, steps: [...c.steps] })));
    setTempo(found.tempo);
    audio.playPaperTap(calm);
  }

  return (
    <main className="dw-desk-shell" data-testid="critter-band-screen">
      <TopBar
        title="Critter Band"
        icon="band"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <button
            type="button"
            data-testid="band-play"
            onClick={() => setPlaying(p => !p)}
            className={`dw-btn ${playing ? 'dw-btn-berry' : 'dw-btn-leaf'}`}
          >
            <Pic name={playing ? 'stop' : 'play'} size={18} />
            <span>{playing ? 'Stop band' : 'Play band'}</span>
          </button>
        }
      />

      {/* Preset Grooves & Tempo */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#f7f1e1]/90 px-4 py-2.5 border-2 border-[#2b2a33]/15">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[#5d5560]">Groove starters:</span>
          {BAND_PRESETS.map(p => (
            <button
              key={p.id}
              type="button"
              onClick={() => loadPreset(p.id)}
              className="dw-btn min-h-[36px] py-1 px-3 text-sm"
            >
              {p.title}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm font-bold text-[#2b2a33]">
          <span>Speed: {tempo}</span>
          <input
            type="range"
            min={72}
            max={144}
            value={tempo}
            onChange={e => setTempo(Number(e.target.value))}
          />
        </label>
      </div>

      {/* Animated Cut-Paper Band Stage */}
      <section className="dw-dotted-sheet overflow-hidden mb-5">
        {/* Paper Bunting Pennants */}
        <svg viewBox="0 0 900 44" className="block w-full h-9" aria-hidden="true">
          <path d="M0 8 Q450 32 900 8" fill="none" stroke="#5d5560" strokeWidth="2.5" />
          {[
            ['#e2574c', 60], ['#f4b63f', 140], ['#3f9b5f', 220], ['#3d8fd6', 300],
            ['#8a5fbf', 380], ['#f07c38', 460], ['#2e9f99', 540], ['#e2574c', 620],
            ['#f4b63f', 700], ['#3f9b5f', 780], ['#3d8fd6', 840],
          ].map(([col, x]) => (
            <polygon
              key={x as number}
              points={`${(x as number) - 22},14 ${(x as number) + 22},14 ${x},40`}
              fill={col as string}
              stroke="#2b2a33"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          ))}
        </svg>
        <div className="p-5 pt-2 pb-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {channels.map(ch => {
            const activeHit = playing && ch.enabled && step >= 0 && ch.steps[step] > 0;
            return (
              <button
                key={ch.id}
                type="button"
                aria-pressed={ch.enabled}
                onClick={() => toggleChannel(ch.id)}
                className={`dw-paper-card flex flex-col items-center p-4 transition-opacity ${
                  ch.enabled ? 'opacity-100' : 'opacity-45'
                }`}
              >
                <div
                  className={`flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-[#2b2a33]/20 ${
                    activeHit && !calm ? 'dw-hop-step' : ''
                  }`}
                  style={{ backgroundColor: ch.colour + '33' }}
                >
                  <BandAnimalSvg animal={ch.animal} colour={ch.colour} singing={activeHit && !calm} />
                </div>
                <span className="dw-head mt-2.5 text-base font-bold text-[#2b2a33]">
                  {ch.name}
                </span>
                <span className="text-xs text-[#5d5560] font-sans font-normal">
                  {ch.enabled ? 'Playing · tap to rest' : 'Resting · tap to join'}
                </span>
              </button>
            );
          })}
        </div>
        <div className="dw-wood-plank mt-4" aria-hidden="true" />
        </div>
      </section>

      {/* 8-Step Paper Tiles */}
      <section className="dw-dotted-sheet p-5 space-y-3">
        <p className="m-0 text-sm text-[#5d5560]">
          Tap any paper square to change a creature's note height or rhythm.
        </p>
        {channels.map(ch => (
          <div key={ch.id} className="grid grid-cols-[110px_1fr] items-center gap-3">
            <span className="dw-head text-sm font-bold text-[#2b2a33] truncate">{ch.name}</span>
            <div className="grid grid-cols-8 gap-2">
              {ch.steps.map((val, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`${ch.name} beat ${idx + 1}, level ${val}`}
                  onClick={() => cycleTile(ch.id, idx)}
                  style={{
                    backgroundColor: val > 0 ? ch.colour : '#fffaf0',
                    opacity: ch.enabled ? 1 : 0.45,
                  }}
                  className={`h-11 rounded-lg border-2 font-bold text-sm transition-transform ${
                    step === idx
                      ? 'border-[#2b2a33] scale-105 ring-2 ring-[#f4b63f]'
                      : 'border-[#2b2a33]/20'
                  } ${val > 0 ? 'text-[#fffaf0]' : 'text-[#b9b4c4]'}`}
                >
                  {val > 0 ? val : '·'}
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}

function BandAnimalSvg({ animal, colour, singing }: { animal: BandChannel['animal']; colour: string; singing: boolean }) {
  return (
    <svg viewBox="0 0 80 80" width={68} height={68} aria-hidden="true">
      {animal === 'frog' && (
        <>
          <ellipse cx="40" cy="48" rx="26" ry="20" fill={colour} stroke="#2b2a33" strokeWidth="3" />
          <circle cx="28" cy="27" r="9" fill={colour} stroke="#2b2a33" strokeWidth="3" />
          <circle cx="52" cy="27" r="9" fill={colour} stroke="#2b2a33" strokeWidth="3" />
          <circle cx="28" cy="27" r="3.5" fill="#2b2a33" />
          <circle cx="52" cy="27" r="3.5" fill="#2b2a33" />
          {singing ? (
            <circle cx="40" cy="50" r="7" fill="#2b2a33" />
          ) : (
            <path d="M28 50 Q40 58 52 50" fill="none" stroke="#2b2a33" strokeWidth="3" strokeLinecap="round" />
          )}
        </>
      )}
      {animal === 'owl' && (
        <>
          <polygon points="22,28 28,12 36,24" fill={colour} stroke="#2b2a33" strokeWidth="3" />
          <polygon points="58,28 52,12 44,24" fill={colour} stroke="#2b2a33" strokeWidth="3" />
          <ellipse cx="40" cy="46" rx="23" ry="25" fill={colour} stroke="#2b2a33" strokeWidth="3" />
          <circle cx="32" cy="39" r="8" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2.5" />
          <circle cx="48" cy="39" r="8" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2.5" />
          <circle cx="32" cy="39" r="3" fill="#2b2a33" />
          <circle cx="48" cy="39" r="3" fill="#2b2a33" />
          <polygon points="40,44 35,53 45,53" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2.5" />
        </>
      )}
      {animal === 'fox' && (
        <>
          <polygon points="18,32 22,12 38,24" fill={colour} stroke="#2b2a33" strokeWidth="3" />
          <polygon points="62,32 58,12 42,24" fill={colour} stroke="#2b2a33" strokeWidth="3" />
          <polygon points="40,68 15,32 65,32" fill={colour} stroke="#2b2a33" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="31" cy="40" r="3.5" fill="#2b2a33" />
          <circle cx="49" cy="40" r="3.5" fill="#2b2a33" />
          <circle cx="40" cy="56" r={singing ? 6 : 4} fill="#2b2a33" />
        </>
      )}
      {animal === 'bird' && (
        <>
          <ellipse cx="40" cy="44" rx="23" ry="20" fill={colour} stroke="#2b2a33" strokeWidth="3" />
          <polygon points="62,40 74,45 62,50" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2.5" />
          <circle cx="46" cy="38" r="4" fill="#fffaf0" />
          <circle cx="47" cy="38" r="2.2" fill="#2b2a33" />
          <path d="M22 44 Q34 36 44 48" fill="none" stroke="#fffaf0" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
