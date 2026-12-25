import React, { useMemo, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { audio } from '../core/music';
import { mixPigments } from '../core/paper';
import { PAINT_POTS } from '../core/strokes';
import { Pic } from '../data/icons';
import { COLOUR_LESSONS, LOOKING_ARTWORKS, TRADITIONAL_TUNES } from '../data/starters';
import type { Score } from '../types';

interface LookingShelfScreenProps {
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onOpenTuneInSongBook: (score: Score, title: string) => void;
}

const MIN_TEXT = 16;
const MAX_TEXT = 24;

export function LookingShelfScreen({
  calm,
  onToggleCalm,
  onHome,
  onOpenTuneInSongBook,
}: LookingShelfScreenProps) {
  const [textSize, setTextSize] = useState(18);
  const [plainLetters, setPlainLetters] = useState(false);
  const [selectedArtworkId, setSelectedArtworkId] = useState<string>(LOOKING_ARTWORKS[0].id);
  const [returnLessonId, setReturnLessonId] = useState<string | null>(null);
  const [tab, setTab] = useState<'works' | 'lessons' | 'mixer' | 'tunes'>('works');

  // Colour Mixer state
  const [leftHex, setLeftHex] = useState('#3d8fd6');
  const [rightHex, setRightHex] = useState('#f4b63f');
  const [ratio, setRatio] = useState(50);

  const selectedArtwork =
    LOOKING_ARTWORKS.find(a => a.id === selectedArtworkId) ?? LOOKING_ARTWORKS[0];

  const mixed = useMemo(
    () => mixPigments(leftHex, rightHex, ratio / 100),
    [leftHex, rightHex, ratio]
  );

  function openArtworkFromLesson(artworkId: string, lessonId: string) {
    audio.playPaperTap(calm);
    setSelectedArtworkId(artworkId);
    setReturnLessonId(lessonId);
    setTab('works');
  }

  return (
    <main
      className={`dw-desk-shell look-root ${plainLetters ? 'dw-plain-letters' : ''}`}
      style={{ fontSize: `${textSize}px` }}
      data-testid="looking-shelf-screen"
    >
      <TopBar
        title="Looking Shelf"
        icon="look"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <div className="flex items-center gap-1.5" aria-label="Reading controls">
            <button
              type="button"
              data-testid="text-smaller"
              disabled={textSize <= MIN_TEXT}
              onClick={() => setTextSize(s => Math.max(MIN_TEXT, s - 2))}
              className="dw-btn min-h-[40px] px-3 text-sm"
              aria-label="Smaller text"
            >
              A-
            </button>
            <button
              type="button"
              data-testid="text-larger"
              disabled={textSize >= MAX_TEXT}
              onClick={() => setTextSize(s => Math.min(MAX_TEXT, s + 2))}
              className="dw-btn min-h-[40px] px-3 text-sm"
              aria-label="Larger text"
            >
              A+
            </button>
            <button
              type="button"
              data-testid="plain-letters"
              aria-pressed={plainLetters}
              onClick={() => setPlainLetters(v => !v)}
              className={`dw-btn min-h-[40px] px-3 text-sm ${plainLetters ? 'dw-btn-sky' : ''}`}
            >
              Plain letters
            </button>
          </div>
        }
      />

      {/* Section Tabs */}
      <div className="mb-5 flex flex-wrap items-center gap-2" role="tablist">
        {(
          [
            ['works', 'Paper Artworks', 'look'],
            ['lessons', 'Colour Lessons', 'sun'],
            ['mixer', 'Colour Mixer', 'mix'],
            ['tunes', 'Folk Tunes', 'songbook'],
          ] as const
        ).map(([id, label, icon]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => {
              setTab(id);
              if (id !== 'works') setReturnLessonId(null);
            }}
            className={`dw-btn ${tab === id ? 'dw-btn-sun' : ''}`}
          >
            <Pic name={icon} size={18} />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {tab === 'works' && (
        <section className="dw-dotted-sheet p-5 sm:p-6">
          {returnLessonId && (
            <div className="mb-4">
              <button
                type="button"
                onClick={() => {
                  setTab('lessons');
                  setReturnLessonId(null);
                }}
                className="dw-btn min-h-[38px] text-sm"
              >
                <Pic name="back" size={16} />
                <span>Back to colour lesson</span>
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-6 items-start">
            <div className="rounded-2xl overflow-hidden border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-2">
              <img
                src={selectedArtwork.imageUrl}
                alt={selectedArtwork.title}
                className="w-full h-auto max-h-[420px] object-cover rounded-xl"
              />
            </div>

            <div>
              <p className="m-0 text-sm text-[#5d5560]">
                {selectedArtwork.maker} · {selectedArtwork.year}
              </p>
              <h2 className="m-0 mt-1 text-2xl font-bold text-[#2b2a33]">
                {selectedArtwork.title}
              </h2>
              <p className="mt-3 leading-relaxed text-[#2b2a33]">
                {selectedArtwork.story}
              </p>
              <div className="mt-4 rounded-xl bg-[#ffe9c4]/75 p-4 border border-[#2b2a33]/14">
                <strong className="dw-head block text-sm text-[#2b2a33]">Try on your own paper:</strong>
                <p className="m-0 mt-1 text-sm text-[#2b2a33]">{selectedArtwork.tryThis}</p>
              </div>

              <div className="mt-5">
                <h3 className="m-0 mb-2 text-sm font-bold text-[#5d5560]">
                  Tap a paper colour to send it to the Colour Mixer:
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {selectedArtwork.swatches.map(sw => (
                    <button
                      key={sw.name}
                      type="button"
                      onClick={() => {
                        setLeftHex(sw.hex);
                        setTab('mixer');
                        audio.playPaperTap(calm);
                      }}
                      className="dw-paper-card flex items-center gap-2.5 p-2 text-left"
                    >
                      <span
                        className="h-9 w-9 shrink-0 rounded-lg border border-[#2b2a33]/25"
                        style={{ backgroundColor: sw.hex }}
                      />
                      <span className="text-sm font-bold text-[#2b2a33] truncate">{sw.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Thumbnail Switcher */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {LOOKING_ARTWORKS.map(art => (
              <button
                key={art.id}
                type="button"
                onClick={() => setSelectedArtworkId(art.id)}
                className={`rounded-xl overflow-hidden border-2 p-1.5 text-left bg-[#fffaf0] ${
                  art.id === selectedArtwork.id ? 'border-[#3f9b5f]' : 'border-[#2b2a33]/15'
                }`}
              >
                <img src={art.imageUrl} alt={art.title} className="h-20 w-full object-cover rounded-lg" />
                <div className="mt-1.5 text-xs font-bold text-[#2b2a33] truncate">{art.title}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {tab === 'lessons' && (
        <section className="dw-dotted-sheet p-5 sm:p-6">
          <h2 className="m-0 mb-1 text-xl font-bold text-[#2b2a33]">Six gentle colour lessons</h2>
          <p className="m-0 mb-5 text-sm text-[#5d5560]">
            Look closely at how paper colours talk to each other.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {COLOUR_LESSONS.map(lesson => (
              <article key={lesson.id} className="dw-paper-card p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className="h-7 w-7 rounded-md border border-[#2b2a33]/25" style={{ backgroundColor: lesson.leftHex }} />
                    <span className="text-xs font-bold text-[#5d5560]">+</span>
                    <span className="h-7 w-7 rounded-md border border-[#2b2a33]/25" style={{ backgroundColor: lesson.rightHex }} />
                    <span className="text-xs text-[#5d5560] ml-1">
                      {lesson.leftName} · {lesson.rightName}
                    </span>
                  </div>
                  <h3 className="m-0 text-lg font-bold text-[#2b2a33]">{lesson.title}</h3>
                  <p className="m-0 mt-1.5 text-sm text-[#2b2a33] leading-relaxed">{lesson.summary}</p>
                  <p className="m-0 mt-2 text-xs text-[#5d5560]">{lesson.tip}</p>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => openArtworkFromLesson(lesson.artworkId, lesson.id)}
                    className="dw-btn min-h-[38px] text-xs"
                  >
                    See artwork
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLeftHex(lesson.leftHex);
                      setRightHex(lesson.rightHex);
                      setRatio(50);
                      setTab('mixer');
                    }}
                    className="dw-btn dw-btn-leaf min-h-[38px] text-xs"
                  >
                    Mix these two
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === 'mixer' && (
        <section className="dw-dotted-sheet p-5 sm:p-6" data-testid="colour-mixer">
          <h2 className="m-0 text-xl font-bold text-[#2b2a33]">Paper Colour Mixer</h2>
          <p className="m-0 mt-1 mb-5 text-sm text-[#5d5560]">
            Pick two paint pots and slide between them to discover a brand-new cut-paper shade.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
            {/* Left Pot */}
            <div className="rounded-xl bg-[#fffaf0] p-4 border border-[#2b2a33]/15">
              <div className="dw-head text-sm font-bold mb-2">First pigment</div>
              <div className="flex flex-wrap gap-2">
                {PAINT_POTS.slice(0, 8).map(p => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`Left colour ${p.name}`}
                    onClick={() => setLeftHex(p.colour)}
                    style={{ backgroundColor: p.colour }}
                    className={`h-10 w-10 rounded-full border-2 ${
                      leftHex === p.colour ? 'border-[#2b2a33] ring-2 ring-[#3d8fd6]' : 'border-[#2b2a33]/30'
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Mixed Swatch */}
            <div className="flex flex-col items-center text-center">
              <div
                data-testid="mixed-swatch"
                className="h-32 w-32 rounded-2xl border-4 border-[#2b2a33]/25 shadow-[3px_4px_0_rgba(74,48,22,0.35)]"
                style={{ backgroundColor: mixed.hex }}
              />
              <h3 className="m-0 mt-3 text-xl font-bold text-[#2b2a33]">{mixed.name}</h3>
              <p className="m-0 mt-1 text-sm text-[#5d5560]">{mixed.mood}</p>
              <label className="mt-3 w-full max-w-[220px] text-xs font-bold text-[#5d5560]">
                Blend: {100 - ratio}% / {ratio}%
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={ratio}
                  onChange={e => setRatio(Number(e.target.value))}
                  className="w-full mt-1"
                />
              </label>
            </div>

            {/* Right Pot */}
            <div className="rounded-xl bg-[#fffaf0] p-4 border border-[#2b2a33]/15">
              <div className="dw-head text-sm font-bold mb-2">Second pigment</div>
              <div className="flex flex-wrap gap-2">
                {PAINT_POTS.slice(0, 8).map(p => (
                  <button
                    key={p.id}
                    type="button"
                    aria-label={`Right colour ${p.name}`}
                    onClick={() => setRightHex(p.colour)}
                    style={{ backgroundColor: p.colour }}
                    className={`h-10 w-10 rounded-full border-2 ${
                      rightHex === p.colour ? 'border-[#2b2a33] ring-2 ring-[#3d8fd6]' : 'border-[#2b2a33]/30'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {tab === 'tunes' && (
        <section className="dw-dotted-sheet p-5 sm:p-6">
          <h2 className="m-0 text-xl font-bold text-[#2b2a33]">Tunes for the Song Book</h2>
          <p className="m-0 mt-1 mb-5 text-sm text-[#5d5560]">
            Open any traditional melody right onto the Song Book staff to play, flip, or print.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {TRADITIONAL_TUNES.map(tune => (
              <article key={tune.id} className="dw-paper-card p-4 flex flex-col justify-between">
                <div>
                  <p className="m-0 text-xs text-[#5d5560]">{tune.origin}</p>
                  <h3 className="m-0 mt-0.5 text-lg font-bold text-[#2b2a33]">{tune.title}</h3>
                  <p className="m-0 mt-2 text-sm text-[#2b2a33]">{tune.story}</p>
                </div>
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => onOpenTuneInSongBook(tune.score, tune.title)}
                    className="dw-btn dw-btn-leaf min-h-[40px] text-sm"
                  >
                    <Pic name="songbook" size={18} />
                    <span>Open in Song Book</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
