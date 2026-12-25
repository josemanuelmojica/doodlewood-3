import React, { useMemo, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { craftRecipeToDataUri, recipeFromSeed } from '../core/craftEngine';
import { audio } from '../core/music';
import {
  CRAFT_ADVENTURE_CHAPTERS,
  INITIAL_ADVENTURE_BUNDLE,
  queryPrompts,
  TOTAL_PROMPT_COUNT,
} from '../core/promptsEngine';
import { DESK_THEMES, STATIONERY_TEMPLATES } from '../core/textures';
import { Pic } from '../data/icons';
import type {
  AdventureBundle,
  CraftPrompt,
  CraftRecipe,
  DeskThemeId,
} from '../types';

interface AdventureScreenProps {
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onApplyDeskTheme: (desk: DeskThemeId) => void;
  onLaunchCraftRecipe: (recipe: CraftRecipe) => void;
  onLaunchStationeryBook: (templateId: AdventureBundle['stationery'], title: string) => void;
  onLaunchExport: (recipe: CraftRecipe, preset: AdventureBundle['animationPreset']) => void;
  onLaunchPrompt: (prompt: CraftPrompt) => void;
  onAnnounce?: (text: string) => void;
}

export function AdventureScreen({
  calm,
  onToggleCalm,
  onHome,
  onApplyDeskTheme,
  onLaunchCraftRecipe,
  onLaunchStationeryBook,
  onLaunchExport,
  onLaunchPrompt,
  onAnnounce,
}: AdventureScreenProps) {
  const [mode, setMode] = useState<'adventure' | 'prompts'>('adventure');
  const [chapterIdx, setChapterIdx] = useState(0);
  const [bundle, setBundle] = useState<AdventureBundle>({ ...INITIAL_ADVENTURE_BUNDLE });
  const [completedQuest, setCompletedQuest] = useState(false);

  // 12,288 Prompt Mixer state
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | CraftPrompt['category']>('all');
  const [promptPage, setPromptPage] = useState(0);

  const activeChapter = CRAFT_ADVENTURE_CHAPTERS[chapterIdx] ?? CRAFT_ADVENTURE_CHAPTERS[0];

  const liveRecipe: CraftRecipe = useMemo(() => {
    const base = recipeFromSeed(
      (bundle.characterBody.length * 131 + bundle.material.length * 53 + chapterIdx * 17) % 6000 + 1
    );
    return {
      ...base,
      name: bundle.storyTitle.split(' ').slice(0, 2).join(' ') + ' Pal',
      body: bundle.characterBody,
      material: bundle.material,
      eyes: bundle.eyes,
    };
  }, [bundle, chapterIdx]);

  const promptResults = useMemo(
    () => queryPrompts(search, category, promptPage, 6),
    [search, category, promptPage]
  );

  function chooseOption(optionIdx: number) {
    const opt = activeChapter.options[optionIdx];
    if (!opt) return;
    audio.playPaperTap(calm);
    const updated = opt.apply(bundle);
    setBundle(updated);
    if (chapterIdx === 0) {
      onApplyDeskTheme(updated.deskTheme);
    }
    onAnnounce?.(`${opt.label}. ${opt.storyBeat}`);
    if (chapterIdx < CRAFT_ADVENTURE_CHAPTERS.length - 1) {
      setChapterIdx(prev => prev + 1);
    } else {
      setCompletedQuest(true);
    }
  }

  const stationeryMeta =
    STATIONERY_TEMPLATES.find(t => t.id === bundle.stationery) ?? STATIONERY_TEMPLATES[0];
  const deskMeta = DESK_THEMES.find(d => d.id === bundle.deskTheme) ?? DESK_THEMES[0];

  return (
    <main className="dw-desk-shell" data-testid="adventure-screen">
      <TopBar
        title="Craft Adventure & 12,288 Prompts"
        icon="compass"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <div className="flex items-center gap-1.5 rounded-xl bg-[#f7f1e1]/90 p-1 border-2 border-[#2b2a33]/18">
            <button
              type="button"
              data-testid="tab-adventure"
              onClick={() => setMode('adventure')}
              className={`px-3 py-1.5 rounded-lg text-sm font-bold border-0 ${
                mode === 'adventure'
                  ? 'bg-[#2b2a33] text-[#fffaf0]'
                  : 'bg-transparent text-[#2b2a33]'
              }`}
            >
              Choose Your Adventure
            </button>
            <button
              type="button"
              data-testid="tab-prompts"
              onClick={() => setMode('prompts')}
              className={`px-3 py-1.5 rounded-lg text-sm font-bold border-0 tabular-nums ${
                mode === 'prompts'
                  ? 'bg-[#2b2a33] text-[#fffaf0]'
                  : 'bg-transparent text-[#2b2a33]'
              }`}
            >
              {TOTAL_PROMPT_COUNT.toLocaleString()} Prompt Deck
            </button>
          </div>
        }
      />

      {mode === 'adventure' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Branching Story Chapter Card */}
          <section className="lg:col-span-8 dw-dotted-sheet p-6">
            {/* Chapter Stepper */}
            <div className="flex flex-wrap items-center gap-2 mb-5">
              {CRAFT_ADVENTURE_CHAPTERS.map((ch, i) => (
                <button
                  key={ch.chapterNumber}
                  type="button"
                  onClick={() => {
                    setChapterIdx(i);
                    setCompletedQuest(false);
                  }}
                  className={`dw-btn min-h-[36px] py-1 px-3 text-xs tabular-nums ${
                    i === chapterIdx && !completedQuest
                      ? 'dw-btn-sun'
                      : i < chapterIdx || completedQuest
                      ? 'dw-btn-leaf'
                      : ''
                  }`}
                >
                  Step {ch.chapterNumber}
                </button>
              ))}
            </div>

            {!completedQuest ? (
              <>
                <h2 className="m-0 text-2xl sm:text-3xl font-bold text-[#2b2a33]">
                  {activeChapter.title}
                </h2>
                <p className="m-0 mt-2 text-base text-[#5d5560] max-w-2xl">
                  {activeChapter.narration}
                </p>

                <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {activeChapter.options.map((opt, idx) => (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`adventure-opt-${opt.id}`}
                      onClick={() => chooseOption(idx)}
                      style={{ backgroundColor: opt.accent }}
                      className="dw-paper-card text-left p-4 flex flex-col justify-between min-h-[124px]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="m-0 text-lg font-bold text-[#2b2a33]">{opt.label}</h3>
                        <span className="dw-brad" aria-hidden="true" />
                      </div>
                      <p className="m-0 mt-2 text-sm text-[#5d5560] font-sans font-normal">
                        {opt.storyBeat}
                      </p>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <h2 className="m-0 text-3xl font-bold text-[#2b2a33]">
                  Your Craft Quest Is Ready: {bundle.storyTitle}
                </h2>
                <p className="m-0 text-base text-[#5d5560]">
                  Everything you picked is packed into your live studio craft kit. Jump straight into cutting and customizing, open your pre-designed stationery book, or export an animated clip right away.
                </p>
                <div className="rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-4 text-sm text-[#2b2a33] space-y-1.5">
                  <div><strong>Desk Surface:</strong> {deskMeta.label}</div>
                  <div><strong>Stationery Book:</strong> {stationeryMeta.title}</div>
                  <div><strong>Scissor Twist:</strong> {bundle.scissorTwist}</div>
                  <div><strong>Animation Style:</strong> {bundle.animationPreset}</div>
                </div>
                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="button"
                    data-testid="launch-adventure-craft"
                    onClick={() => onLaunchCraftRecipe(liveRecipe)}
                    className="dw-btn dw-btn-leaf"
                  >
                    <Pic name="scissors" size={18} />
                    <span>Open Character in Craft Box</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLaunchStationeryBook(bundle.stationery, bundle.storyTitle)}
                    className="dw-btn dw-btn-sky"
                  >
                    <Pic name="book" size={18} />
                    <span>Open Stationery Book</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onLaunchExport(liveRecipe, bundle.animationPreset)}
                    className="dw-btn dw-btn-sun"
                  >
                    <Pic name="export" size={18} />
                    <span>Animate &amp; Export Clip</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChapterIdx(0);
                      setCompletedQuest(false);
                    }}
                    className="dw-btn"
                  >
                    Play Another Branch
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* RIGHT: Live Craft Kit Preview */}
          <aside className="lg:col-span-4 dw-dotted-sheet p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="m-0 text-lg font-bold text-[#2b2a33]">Your Craft Kit So Far</h3>
              <span className="dw-brad" aria-hidden="true" />
            </div>
            <div className="rounded-2xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-4 flex items-center justify-center">
              <img
                src={craftRecipeToDataUri(liveRecipe)}
                alt={liveRecipe.name}
                className="h-44 w-44 object-contain"
              />
            </div>
            <div className="space-y-1.5 text-xs text-[#5d5560]">
              <div><strong className="text-[#2b2a33]">Story:</strong> {bundle.storyTitle}</div>
              <div><strong className="text-[#2b2a33]">Surface:</strong> {deskMeta.label}</div>
              <div><strong className="text-[#2b2a33]">Material:</strong> {bundle.material.replace('_', ' ')}</div>
              <div><strong className="text-[#2b2a33]">Stationery:</strong> {stationeryMeta.title}</div>
              <div><strong className="text-[#2b2a33]">Motion:</strong> {bundle.animationPreset}</div>
            </div>
            <button
              type="button"
              onClick={() => onLaunchCraftRecipe(liveRecipe)}
              className="dw-btn dw-btn-leaf w-full text-sm"
            >
              Jump to Craft Box Now
            </button>
          </aside>
        </div>
      ) : (
        /* 12,288 COMBINATORIAL PROMPT DECK */
        <section className="dw-dotted-sheet p-5 space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="m-0 text-2xl font-bold text-[#2b2a33] tabular-nums">
                {TOTAL_PROMPT_COUNT.toLocaleString()} Combinatorial Craft Prompts
              </h2>
              <p className="m-0 mt-1 text-sm text-[#5d5560]">
                Search by creature, material, stationery theme, or enter any seed code from #DW-00001 to #DW-12288.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                aria-label="Search 12,288 craft prompts"
                placeholder="Search felt, owl, #DW-4821..."
                value={search}
                onChange={e => {
                  setSearch(e.target.value);
                  setPromptPage(0);
                }}
                className="w-56 rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33]"
              />
              <button
                type="button"
                onClick={() => {
                  setPromptPage(Math.floor(Math.random() * 1500));
                  audio.playPaperTap(calm);
                }}
                className="dw-btn dw-btn-sun min-h-[40px] py-1.5 px-3 text-sm"
              >
                <Pic name="dice" size={18} />
                <span>Shuffle 6</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Prompt category filter">
              {(
                [
                  ['all', 'All'],
                  ['craft', 'Craft Box'],
                  ['book', 'Stationery Books'],
                  ['story', 'Puppet Stage'],
                  ['animate', 'Animation'],
                  ['music', 'Music'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    setCategory(key);
                    setPromptPage(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border-2 ${
                    category === key
                      ? 'bg-[#2b2a33] text-[#fffaf0] border-[#2b2a33]'
                      : 'bg-[#fffaf0] text-[#2b2a33] border-[#2b2a33]/18'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
            <span className="text-xs font-bold text-[#5d5560] tabular-nums">
              Showing {promptResults.items.length} of {promptResults.totalMatched.toLocaleString()} matching prompts
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
            {promptResults.items.map(pr => (
              <div
                key={pr.seed}
                className="dw-paper-card p-4 flex flex-col justify-between"
                style={{ backgroundColor: '#fffaf0' }}
              >
                <span className="dw-tape" aria-hidden="true" />
                <div>
                  <div className="text-xs font-bold text-[#5d5560] tabular-nums">
                    {pr.code} · {pr.actionHint}
                  </div>
                  <h3 className="m-0 mt-1 text-lg font-bold text-[#2b2a33]">{pr.title}</h3>
                  <p className="m-0 mt-1.5 text-sm text-[#5d5560] leading-snug">{pr.prompt}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-dashed border-[#2b2a33]/15 flex items-center justify-between">
                  <span className="text-xs font-bold text-[#5d5560]">
                    {pr.material.replace('_', ' ')}
                  </span>
                  <button
                    type="button"
                    onClick={() => onLaunchPrompt(pr)}
                    className="dw-btn dw-btn-leaf min-h-[36px] py-1 px-3 text-xs"
                  >
                    Build This
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPromptPage(p => Math.max(0, p - 1))}
              disabled={promptPage === 0}
              className="dw-btn min-h-[38px] py-1 px-3 text-xs"
            >
              Previous Page
            </button>
            <span className="text-xs font-bold text-[#5d5560] tabular-nums">
              Page {promptPage + 1}
            </span>
            <button
              type="button"
              onClick={() => setPromptPage(p => p + 1)}
              className="dw-btn min-h-[38px] py-1 px-3 text-xs"
            >
              Next 6 Prompts
            </button>
          </div>
        </section>
      )}
    </main>
  );
}
