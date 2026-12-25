import React, { useMemo, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { audio } from '../core/music';
import { Pic } from '../data/icons';
import type { IconName } from '../data/icons';
import { DRAWING_STENCILS, STARTER_IDEAS, STAGE_BACKDROPS } from '../data/starters';
import type { AppRoute, StarterIdea } from '../types';

interface IdeaBoxScreenProps {
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onNavigate: (route: AppRoute) => void;
}

const CATEGORIES: { id: 'all' | StarterIdea['category']; label: string }[] = [
  { id: 'all', label: 'All starters' },
  { id: 'draw', label: 'Drawing' },
  { id: 'animate', label: 'Animation' },
  { id: 'music', label: 'Music toys' },
  { id: 'story', label: 'Puppet stories' },
  { id: 'craft', label: 'Paper crafts' },
];

export function IdeaBoxScreen({ calm, onToggleCalm, onHome, onNavigate }: IdeaBoxScreenProps) {
  const [category, setCategory] = useState<'all' | StarterIdea['category']>('all');
  const [pickedIdea, setPickedIdea] = useState<StarterIdea | null>(null);

  const filteredIdeas = useMemo(() => {
    if (category === 'all') return STARTER_IDEAS;
    return STARTER_IDEAS.filter(i => i.category === category);
  }, [category]);

  function launchIdea(idea: StarterIdea) {
    audio.playPaperTap(calm);
    onNavigate({ name: idea.targetRoute, param: idea.targetParam });
  }

  function pickSurprise() {
    audio.playPaperTap(calm);
    const pool = filteredIdeas.length > 0 ? filteredIdeas : STARTER_IDEAS;
    const next = pool[Math.floor(Math.random() * pool.length)];
    setPickedIdea(next);
  }

  return (
    <main className="dw-desk-shell" data-testid="idea-box-screen">
      <TopBar
        title="Idea Box and Starters"
        icon="ideas"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <button type="button" onClick={pickSurprise} className="dw-btn dw-btn-sun">
            <Pic name="dice" size={20} />
            <span>Surprise me</span>
          </button>
        }
      />

      {/* Highlighted Surprise Card */}
      {pickedIdea && (
        <section
          aria-label="Surprise idea"
          className="dw-dotted-sheet mb-6 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[#3f9b5f]"
        >
          <div className="flex items-center gap-4">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border-2 border-[#2b2a33]/20"
              style={{ backgroundColor: pickedIdea.doorColor }}
            >
              <Pic name={pickedIdea.icon as IconName} size={32} />
            </div>
            <div>
              <p className="m-0 text-xs font-bold text-[#3f9b5f]">
                Surprise card picked · {pickedIdea.inspiredBy}
              </p>
              <h2 className="m-0 mt-0.5 text-xl font-bold text-[#2b2a33]">
                {pickedIdea.title}
              </h2>
              <p className="m-0 mt-1 text-base text-[#5d5560]">{pickedIdea.prompt}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => launchIdea(pickedIdea)}
            className="dw-btn dw-btn-leaf shrink-0"
          >
            <Pic name="play" size={18} />
            <span>Open room</span>
          </button>
        </section>
      )}

      {/* Starter Play Ideas Deck */}
      <section className="dw-dotted-sheet p-5 sm:p-6 mb-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="m-0 text-xl font-bold text-[#2b2a33]">Play prompts and starter kits</h2>
            <p className="m-0 text-sm text-[#5d5560] mt-0.5">
              Tap any card to jump straight into a ready-to-play studio room.
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5 rounded-xl bg-[#fffaf0] p-1 border-2 border-[#2b2a33]/15" role="group" aria-label="Filter ideas">
            {CATEGORIES.map(c => (
              <button
                key={c.id}
                type="button"
                onClick={() => setCategory(c.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-bold border-0 ${
                  category === c.id
                    ? 'bg-[#2b2a33] text-[#fffaf0]'
                    : 'bg-transparent text-[#2b2a33] hover:bg-[#f7f1e1]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredIdeas.map(idea => (
            <article
              key={idea.id}
              className="dw-paper-card flex flex-col justify-between p-4"
            >
              <div>
                <div className="flex items-center gap-3 mb-2.5">
                  <div
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#2b2a33]/15"
                    style={{ backgroundColor: idea.doorColor }}
                  >
                    <Pic name={idea.icon as IconName} size={26} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="m-0 text-base font-bold text-[#2b2a33] leading-snug">
                      {idea.title}
                    </h3>
                    <p className="m-0 text-xs text-[#5d5560]">{idea.inspiredBy}</p>
                  </div>
                </div>
                <p className="m-0 text-sm text-[#5d5560] leading-relaxed">
                  {idea.prompt}
                </p>
              </div>
              <div className="mt-4 pt-2 border-t border-[#2b2a33]/10 flex justify-end">
                <button
                  type="button"
                  onClick={() => launchIdea(idea)}
                  className="dw-btn dw-btn-leaf text-sm min-h-[38px] py-1.5 px-3.5"
                >
                  <Pic name="play" size={16} />
                  <span>Try it now</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 12 Visual Drawing Stencils Shelf */}
      <section className="dw-dotted-sheet p-5 sm:p-6 mb-7">
        <div className="mb-4">
          <h2 className="m-0 text-xl font-bold text-[#2b2a33]">Traceable drawing stencils</h2>
          <p className="m-0 text-sm text-[#5d5560] mt-0.5">
            Faint pencil guides appear on your Sketch Pad so you can trace, mirror-fold, or invent your own twist.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {DRAWING_STENCILS.map(stencil => (
            <button
              key={stencil.id}
              type="button"
              data-testid={`stencil-${stencil.id}`}
              onClick={() => {
                audio.playPaperTap(calm);
                onNavigate({ name: 'sketch', param: stencil.id });
              }}
              className="dw-paper-card flex flex-col items-stretch text-left p-3"
            >
              <div className="mb-2 h-28 rounded-lg bg-[#f7f1e1] border border-[#2b2a33]/12 flex items-center justify-center p-2">
                <svg viewBox="0 0 900 720" className="h-full w-full" aria-hidden="true">
                  {stencil.paths.map((pts, idx) => (
                    <polyline
                      key={idx}
                      fill="none"
                      stroke="#5d5560"
                      strokeWidth="18"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="24 18"
                      points={pts.map(p => `${p.x},${p.y}`).join(' ')}
                    />
                  ))}
                  {stencil.recommendedFold >= 2 &&
                    stencil.paths.map((pts, idx) => (
                      <polyline
                        key={`m-${idx}`}
                        fill="none"
                        stroke="#3d8fd6"
                        strokeWidth="12"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeDasharray="18 20"
                        opacity="0.55"
                        points={pts.map(p => `${900 - p.x},${p.y}`).join(' ')}
                      />
                    ))}
                </svg>
              </div>
              <span className="dw-head text-sm font-bold text-[#2b2a33]">{stencil.title}</span>
              <span className="text-xs text-[#5d5560] font-sans font-normal mt-0.5">
                {stencil.recommendedFold === 1 ? 'Freehand guide' : `${stencil.recommendedFold}x mirror starter`}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Story Stage Paper Backdrops Preview */}
      <section className="dw-dotted-sheet p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="m-0 text-xl font-bold text-[#2b2a33]">Cut-paper stage backdrops</h2>
            <p className="m-0 text-sm text-[#5d5560] mt-0.5">
              Pick a scene to open the Story Stage puppet theatre with that paper world ready.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate({ name: 'stage' })}
            className="dw-btn dw-btn-sky"
          >
            <Pic name="stage" size={20} />
            <span>Open Story Stage</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STAGE_BACKDROPS.map(bg => (
            <button
              key={bg.id}
              type="button"
              onClick={() => {
                audio.playPaperTap(calm);
                onNavigate({ name: 'stage', sub: bg.id });
              }}
              className="dw-paper-card overflow-hidden text-left p-2.5 flex flex-col"
            >
              <div className="h-28 w-full overflow-hidden rounded-lg border border-[#2b2a33]/12 bg-[#f7f1e1]">
                <img
                  src={bg.imageUrl}
                  alt={bg.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="dw-head text-sm font-bold text-[#2b2a33] mt-2">
                {bg.title}
              </span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
