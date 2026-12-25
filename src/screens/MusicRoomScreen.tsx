import React, { useEffect, useState } from 'react';
import { MusicLessonsPanel } from '../components/MusicLessonsPanel';
import { TopBar } from '../components/TopBar';
import {
  audio,
  invertScore,
  reverseScore,
  SCALES,
  semitoneToFreq,
  transposeScore,
} from '../core/music';
import { Pic } from '../data/icons';
import { STARTER_SCENES, TRADITIONAL_TUNES } from '../data/starters';
import { initHooks } from '../storage';
import type {
  BeatPattern,
  CellState,
  MusicLesson,
  Scene,
  Score,
  SheetSceneData,
  SongSceneData,
} from '../types';

interface MusicRoomScreenProps {
  initialTab?: 'beats' | 'sheet' | 'lessons';
  initialScene?: Scene | null;
  importedBeat?: { pattern: BeatPattern; title: string } | null;
  importedScore?: { score: Score; title: string } | null;
  completedLessonIds?: string[];
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onSaveScene: (name: string, type: 'song' | 'sheet', data: Record<string, unknown>) => void;
  onCompleteLesson?: (lessonId: string) => void;
  onPrintLesson?: (lesson: MusicLesson) => void;
  onPrintScore?: (score: Score, title: string) => void;
  onAnnounce?: (text: string) => void;
}

const DEFAULT_BEAT: BeatPattern = (STARTER_SCENES.find(s => s.id === 'b20000000003')!.data as unknown as SongSceneData)
  .pattern;

const NOTE_ROWS = ['High C', 'A', 'G', 'E', 'Low C'];
const DRUM_ROWS = ['Kick', 'Wood', 'Shaker'];

export function MusicRoomScreen({
  initialTab = 'beats',
  initialScene,
  importedBeat,
  importedScore,
  completedLessonIds = [],
  calm,
  onToggleCalm,
  onHome,
  onSaveScene,
  onCompleteLesson,
  onPrintLesson,
  onPrintScore,
  onAnnounce,
}: MusicRoomScreenProps) {
  const [tab, setTab] = useState<'beats' | 'sheet' | 'lessons'>(
    importedScore ? 'sheet' : importedBeat ? 'beats' : initialTab
  );

  // Beat Garden state
  const [pattern, setPattern] = useState<BeatPattern>(() => {
    if (importedBeat) return importedBeat.pattern;
    if (initialScene && initialScene.type === 'song') {
      return (initialScene.data as unknown as SongSceneData).pattern;
    }
    return DEFAULT_BEAT;
  });
  const [beatName, setBeatName] = useState(
    importedBeat?.title ?? (initialScene?.type === 'song' ? initialScene.name : 'My Beat Song')
  );
  const [beatPlaying, setBeatPlaying] = useState(false);
  const [beatStep, setBeatStep] = useState(-1);

  // Song Book state
  const [score, setScore] = useState<Score>(() => {
    if (importedScore) return importedScore.score;
    if (initialScene && initialScene.type === 'sheet') {
      return (initialScene.data as unknown as SheetSceneData).score;
    }
    return TRADITIONAL_TUNES[0].score;
  });
  const [sheetName, setSheetName] = useState(
    importedScore?.title ?? (initialScene?.type === 'sheet' ? initialScene.name : TRADITIONAL_TUNES[0].title)
  );
  const [sheetPlaying, setSheetPlaying] = useState(false);
  const [sheetIdx, setSheetIdx] = useState(-1);
  const [roundOn, setRoundOn] = useState(false);
  const [trumpetView, setTrumpetView] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Beat Garden Sequencer Loop
  useEffect(() => {
    if (!beatPlaying) {
      setBeatStep(-1);
      return;
    }
    let s = 0;
    const ms = Math.round((60 / pattern.tempo / 2) * 1000);
    const scale = SCALES[pattern.scale];
    const run = () => {
      setBeatStep(s);
      if (!calm) {
        initHooks({ beatHops: (window.__dw?.beatHops ?? 0) + 1 });
      }
      pattern.notes.forEach((row, rIdx) => {
        const cell = row[s] ?? 0;
        if (cell === 1 || (cell === 3 && Math.random() > 0.4)) {
          audio.playTone(semitoneToFreq(scale[rIdx]), pattern.voice, 0.22);
        } else if (cell === 2) {
          audio.playTone(semitoneToFreq(scale[rIdx]), pattern.voice, 0.14);
          window.setTimeout(() => audio.playTone(semitoneToFreq(scale[rIdx]), pattern.voice, 0.14), ms / 2);
        }
      });
      if ((pattern.drums[0]?.[s] ?? 0) > 0) audio.playDrum('kick');
      if ((pattern.drums[1]?.[s] ?? 0) > 0) audio.playDrum('wood');
      if ((pattern.drums[2]?.[s] ?? 0) > 0) audio.playDrum('shaker');
      s = (s + 1) % pattern.steps;
    };
    run();
    const id = window.setInterval(run, ms);
    return () => window.clearInterval(id);
  }, [beatPlaying, pattern, calm]);

  // Song Book Playback Loop
  useEffect(() => {
    if (!sheetPlaying) {
      setSheetIdx(-1);
      return;
    }
    let idx = 0;
    let timer = 0;
    const stepMs = Math.round((60 / score.tempo / 2) * 1000);

    const playNext = () => {
      if (idx >= score.notes.length) {
        setSheetPlaying(false);
        setSheetIdx(-1);
        return;
      }
      const note = score.notes[idx];
      setSheetIdx(idx);
      if (!calm) {
        initHooks({ beatHops: (window.__dw?.beatHops ?? 0) + 1 });
      }
      if (note.p !== null) {
        audio.playTone(semitoneToFreq(note.p), 'marimba', (note.d * stepMs) / 1000, 0.17);
      }
      if (roundOn && idx >= 4) {
        const echo = score.notes[idx - 4];
        if (echo && echo.p !== null) {
          audio.playTone(semitoneToFreq(echo.p + 12), 'flute', (echo.d * stepMs) / 1000, 0.1);
        }
      }
      idx++;
      timer = window.setTimeout(playNext, note.d * stepMs);
    };

    playNext();
    return () => window.clearTimeout(timer);
  }, [sheetPlaying, score, roundOn, calm]);

  function cycleBeatCell(kind: 'notes' | 'drums', rowIdx: number, colIdx: number) {
    setPattern(prev => {
      const grid = prev[kind].map((r, ri) =>
        ri === rowIdx
          ? r.map((c, ci) => (ci === colIdx ? (((c + 1) % 4) as CellState) : c))
          : r
      );
      return { ...prev, [kind]: grid };
    });
    if (kind === 'notes') {
      audio.playTone(semitoneToFreq(SCALES[pattern.scale][rowIdx]), pattern.voice, 0.16);
    } else {
      audio.playDrum(rowIdx === 0 ? 'kick' : rowIdx === 1 ? 'wood' : 'shaker');
    }
  }

  function setStepCount(steps: 4 | 8 | 16) {
    setPattern(prev => {
      const resize = (row: CellState[]) =>
        Array.from({ length: steps }, (_, i) => row[i % row.length] ?? 0) as CellState[];
      return {
        ...prev,
        steps,
        notes: prev.notes.map(resize),
        drums: prev.drums.map(resize),
      };
    });
  }

  function handleSaveCurrent() {
    if (tab === 'beats') {
      onSaveScene(beatName.trim() || 'My Beat Song', 'song', { type: 'song', pattern });
    } else {
      onSaveScene(sheetName.trim() || 'My Tune', 'sheet', { type: 'sheet', score });
    }
    setSavedNotice(true);
    audio.playTone(587.33, 'chime', 0.22);
    window.setTimeout(() => setSavedNotice(false), 1800);
  }

  function cellGlyph(c: CellState) {
    if (c === 1) return '●';
    if (c === 2) return '••';
    if (c === 3) return '?';
    return '';
  }

  const displayShift = trumpetView ? 2 : 0;

  return (
    <main className="dw-desk-shell" data-testid="music-room-screen">
      <TopBar
        title="Music Room"
        icon="music"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <button type="button" onClick={handleSaveCurrent} className="dw-btn dw-btn-leaf">
            <Pic name="save" size={18} />
            <span>{savedNotice ? 'Saved!' : 'Save'}</span>
          </button>
        }
      />

      {/* Room Switcher */}
      <div className="no-print mb-5 flex flex-wrap items-center gap-2.5" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'beats'}
          data-testid="music-tab-beats"
          onClick={() => {
            setSheetPlaying(false);
            setTab('beats');
          }}
          className={`dw-btn ${tab === 'beats' ? 'dw-btn-sun' : ''}`}
        >
          <Pic name="music" size={20} />
          <span>Beat Garden</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'sheet'}
          data-testid="music-tab-sheet"
          onClick={() => {
            setBeatPlaying(false);
            setTab('sheet');
          }}
          className={`dw-btn ${tab === 'sheet' ? 'dw-btn-sky' : ''}`}
        >
          <Pic name="songbook" size={20} />
          <span>Song Book</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'lessons'}
          data-testid="music-tab-lessons"
          onClick={() => {
            setBeatPlaying(false);
            setSheetPlaying(false);
            setTab('lessons');
          }}
          className={`dw-btn ${tab === 'lessons' ? 'dw-btn-leaf' : ''}`}
        >
          <Pic name="songbook" size={20} />
          <span>Music Lessons (8)</span>
        </button>
      </div>

      {tab === 'lessons' ? (
        <MusicLessonsPanel
          completedLessonIds={completedLessonIds}
          calm={calm}
          onCompleteLesson={lessonId => onCompleteLesson?.(lessonId)}
          onOpenInSongBook={(nextScore, title) => {
            setScore(nextScore);
            setSheetName(title);
            setTab('sheet');
          }}
          onPrintLesson={lesson => onPrintLesson?.(lesson)}
          onAnnounce={onAnnounce}
        />
      ) : tab === 'beats' ? (
        <section className="dw-dotted-sheet p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-testid="beats-play"
                onClick={() => setBeatPlaying(p => !p)}
                className={`dw-btn ${beatPlaying ? 'dw-btn-berry' : 'dw-btn-leaf'}`}
              >
                <Pic name={beatPlaying ? 'stop' : 'play'} size={18} />
                <span>{beatPlaying ? 'Stop' : 'Play'}</span>
              </button>

              <input
                type="text"
                aria-label="Beat song title"
                value={beatName}
                maxLength={24}
                onChange={e => setBeatName(e.target.value)}
                className="rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33] w-44"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {([4, 8, 16] as const).map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStepCount(st)}
                  className={`dw-btn min-h-[38px] px-3 text-sm ${pattern.steps === st ? 'dw-btn-sun' : ''}`}
                >
                  {st} steps
                </button>
              ))}
              <select
                aria-label="Sound voice"
                value={pattern.voice}
                onChange={e =>
                  setPattern(prev => ({ ...prev, voice: e.target.value as BeatPattern['voice'] }))
                }
                className="rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold"
              >
                <option value="marimba">Marimba</option>
                <option value="kalimba">Kalimba</option>
                <option value="flute">Flute</option>
                <option value="pluck">Pluck</option>
              </select>
            </div>
          </div>

          <p className="m-0 mb-3 text-xs text-[#5d5560]">
            Tap squares to cycle: Note (●), Double (••), Maybe (?), or Rest.
          </p>

          <div className="space-y-2 overflow-x-auto pb-1">
            {pattern.notes.map((row, rIdx) => (
              <div key={rIdx} className="flex items-center gap-2">
                <span className="w-16 shrink-0 text-xs font-bold text-[#5d5560]">
                  {NOTE_ROWS[rIdx]}
                </span>
                <div className="flex flex-1 gap-1.5 min-w-[320px]">
                  {row.slice(0, pattern.steps).map((cell, cIdx) => (
                    <button
                      key={cIdx}
                      type="button"
                      aria-label={`${NOTE_ROWS[rIdx]} step ${cIdx + 1}`}
                      onClick={() => cycleBeatCell('notes', rIdx, cIdx)}
                      className={`h-10 flex-1 rounded-lg border-2 font-bold text-sm ${
                        cell > 0
                          ? 'bg-[#3f9b5f] text-[#fffaf0] border-[#2c7646]'
                          : 'bg-[#fffaf0] text-[#2b2a33] border-[#2b2a33]/18'
                      } ${beatStep === cIdx ? 'ring-2 ring-[#f4b63f]' : ''} ${
                        beatStep === cIdx && cell > 0 && !calm ? 'dw-hop-step' : ''
                      }`}
                    >
                      {cellGlyph(cell)}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="my-2 border-t border-[#2b2a33]/15" />

            {pattern.drums.map((row, rIdx) => (
              <div key={rIdx} className="flex items-center gap-2">
                <span className="w-16 shrink-0 text-xs font-bold text-[#5d5560]">
                  {DRUM_ROWS[rIdx]}
                </span>
                <div className="flex flex-1 gap-1.5 min-w-[320px]">
                  {row.slice(0, pattern.steps).map((cell, cIdx) => (
                    <button
                      key={cIdx}
                      type="button"
                      aria-label={`${DRUM_ROWS[rIdx]} step ${cIdx + 1}`}
                      onClick={() => cycleBeatCell('drums', rIdx, cIdx)}
                      className={`h-9 flex-1 rounded-lg border-2 font-bold text-sm ${
                        cell > 0
                          ? 'bg-[#f07c38] text-[#fffaf0] border-[#c25b1e]'
                          : 'bg-[#fffaf0] text-[#2b2a33] border-[#2b2a33]/18'
                      } ${beatStep === cIdx ? 'ring-2 ring-[#3d8fd6]' : ''}`}
                    >
                      {cellGlyph(cell)}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : (
        <section className="dw-dotted-sheet p-5">
          <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="sheet-play"
                onClick={() => setSheetPlaying(p => !p)}
                className={`dw-btn ${sheetPlaying ? 'dw-btn-berry' : 'dw-btn-leaf'}`}
              >
                <Pic name={sheetPlaying ? 'stop' : 'play'} size={18} />
                <span>{sheetPlaying ? 'Stop' : 'Play tune'}</span>
              </button>
              <input
                type="text"
                aria-label="Tune title"
                value={sheetName}
                maxLength={24}
                onChange={e => setSheetName(e.target.value)}
                className="rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33] w-44"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button type="button" onClick={() => setScore(s => transposeScore(s, 2))} className="dw-btn min-h-[38px] text-sm">
                Higher
              </button>
              <button type="button" onClick={() => setScore(s => transposeScore(s, -2))} className="dw-btn min-h-[38px] text-sm">
                Lower
              </button>
              <button type="button" onClick={() => setScore(s => reverseScore(s))} className="dw-btn min-h-[38px] text-sm">
                Backwards
              </button>
              <button type="button" onClick={() => setScore(s => invertScore(s))} className="dw-btn min-h-[38px] text-sm">
                Upside-down
              </button>
              <button
                type="button"
                aria-pressed={roundOn}
                onClick={() => setRoundOn(v => !v)}
                className={`dw-btn min-h-[38px] text-sm ${roundOn ? 'dw-btn-plum' : ''}`}
              >
                Round friend
              </button>
              <button
                type="button"
                aria-pressed={trumpetView}
                onClick={() => setTrumpetView(v => !v)}
                className={`dw-btn min-h-[38px] text-sm ${trumpetView ? 'dw-btn-sun' : ''}`}
              >
                {trumpetView ? 'Bb Trumpet' : 'Concert C'}
              </button>
              <button
                type="button"
                data-testid="songbook-open-print-studio"
                onClick={() => {
                  if (onPrintScore) {
                    onPrintScore(score, sheetName);
                  } else {
                    window.print();
                  }
                }}
                className="dw-btn dw-btn-sun min-h-[38px] text-sm"
              >
                <Pic name="print" size={16} />
                <span>Print Music Sheet</span>
              </button>
            </div>
          </div>

          {/* Starter Folk Tunes Bar */}
          <div className="no-print mb-4 flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-[#5d5560]">Starter tunes:</span>
            {TRADITIONAL_TUNES.map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setSheetPlaying(false);
                  setScore(t.score);
                  setSheetName(t.title);
                }}
                className="dw-btn min-h-[34px] py-1 px-2.5 text-xs"
              >
                {t.title}
              </button>
            ))}
          </div>

          {/* Interactive SVG Treble Staff */}
          <div className="overflow-x-auto rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-4">
            <h2 className="m-0 mb-2 text-lg font-bold text-[#2b2a33]">{sheetName}</h2>
            <svg viewBox="0 0 820 190" className="w-full min-w-[640px] h-auto" role="img" aria-label="Musical staff">
              {[50, 70, 90, 110, 130].map(y => (
                <line key={y} x1="24" y1={y} x2="796" y2={y} stroke="#2b2a33" strokeOpacity="0.35" strokeWidth="2" />
              ))}
              <text x="34" y="122" fontSize="64" fill="#2b2a33" fontFamily="Georgia, serif">
                𝄞
              </text>

              {score.notes.slice(0, 16).map((note, idx) => {
                const x = 110 + idx * 42;
                const active = sheetIdx === idx;
                if (note.p === null) {
                  return (
                    <rect key={idx} x={x - 7} y={84} width={14} height={8} rx={2} fill="#5d5560" />
                  );
                }
                const visualP = note.p + displayShift;
                const y = 148 - visualP * 6.5;
                const hopY = active && !calm ? -8 : 0;
                return (
                  <g
                    key={idx}
                    transform={`translate(0 ${hopY})`}
                    onClick={() => {
                      audio.playTone(semitoneToFreq(note.p!), 'marimba', 0.22);
                    }}
                    className="cursor-pointer"
                  >
                    {y >= 142 && (
                      <line x1={x - 14} y1={150} x2={x + 14} y2={150} stroke="#2b2a33" strokeWidth="2" />
                    )}
                    <line x1={x + 8} y1={y} x2={x + 8} y2={y - 38} stroke="#2b2a33" strokeWidth="2.5" />
                    <g transform={`rotate(-18 ${x} ${y})`}>
                      <ellipse
                        cx={x}
                        cy={y}
                        rx="9"
                        ry="6.5"
                        fill={active ? '#e2574c' : note.d >= 4 ? '#fffaf0' : '#2b2a33'}
                        stroke="#2b2a33"
                        strokeWidth="2.4"
                      />
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Add Note Buttons */}
          <div className="no-print mt-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-[#5d5560] mr-1">Add note:</span>
              {[
                ['C', 0],
                ['D', 2],
                ['E', 4],
                ['F', 5],
                ['G', 7],
                ['A', 9],
                ['B', 11],
                ['High C', 12],
              ].map(([label, pitch]) => (
                <button
                  key={label as string}
                  type="button"
                  onClick={() => {
                    const p = pitch as number;
                    audio.playTone(semitoneToFreq(p), 'marimba', 0.18);
                    setScore(prev => ({
                      ...prev,
                      notes: [...prev.notes.slice(0, 15), { p, d: 2 }],
                    }));
                  }}
                  className="dw-btn min-h-[36px] px-2.5 py-1 text-xs"
                >
                  {label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setScore(prev => ({ ...prev, notes: prev.notes.slice(0, -1) }))}
              className="dw-btn min-h-[36px] px-3 py-1 text-xs"
            >
              <Pic name="undo" size={14} />
              <span>Remove last</span>
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
