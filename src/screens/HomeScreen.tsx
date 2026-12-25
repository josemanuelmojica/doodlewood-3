import React, { useMemo, useState } from 'react';
import { makerAvatarUri } from '../components/MakerPassportModal';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { assetUrl } from '../core/assetUrl';
import { craftRecipeToDataUri, CRAFT_CATALOG_SIZE, recipeFromSeed } from '../core/craftEngine';
import { getRoomsByTier } from '../core/mobileTiers';
import { audio } from '../core/music';
import { paperTilt } from '../core/paper';
import { CRAFT_BADGES, getDailyCraftChallenge } from '../core/passportEngine';
import { TOTAL_PROMPT_COUNT } from '../core/promptsEngine';
import { STATIONERY_TEMPLATES } from '../core/textures';
import { Pic } from '../data/icons';
import type { IconName } from '../data/icons';
import { CRAFT_MEDIA, GENERATED_BACKDROPS, STARTER_IDEAS } from '../data/starters';
import type { AppRoute, Creation, DailyCraftChallenge, MakerProfile, Scene } from '../types';

interface HomeScreenProps {
  creations: Creation[];
  scenes: Scene[];
  activeProfile: MakerProfile;
  profilesCount: number;
  calm: boolean;
  isMobileMode?: boolean;
  onToggleCalm: () => void;
  onOpenAppearance: () => void;
  onOpenPassport: () => void;
  onOpenScreeningRoom?: () => void;
  onRenameCreation?: (id: string, name: string) => void;
  onEditCreation?: (creation: Creation) => void;
  onDuplicateCreation?: (id: string) => void;
  onDeleteCreation?: (id: string) => void;
  onRenameScene?: (id: string, name: string) => void;
  onDuplicateScene?: (id: string) => void;
  onDeleteScene?: (id: string) => void;
  onLaunchDailyChallenge: (challenge: DailyCraftChallenge) => void;
  onNavigate: (route: AppRoute) => void;
}

const LOGO_LETTERS = [
  { ch: 'D', bg: '#e2574c', fg: '#fffaf0', rot: -4 },
  { ch: 'o', bg: '#f4b63f', fg: '#2b2a33', rot: 2 },
  { ch: 'o', bg: '#3f9b5f', fg: '#fffaf0', rot: -2 },
  { ch: 'd', bg: '#3d8fd6', fg: '#fffaf0', rot: 3 },
  { ch: 'l', bg: '#8a5fbf', fg: '#fffaf0', rot: -3 },
  { ch: 'e', bg: '#f07c38', fg: '#fffaf0', rot: 2 },
  { ch: 'w', bg: '#2e9f99', fg: '#fffaf0', rot: -2 },
  { ch: 'o', bg: '#f4b63f', fg: '#2b2a33', rot: 4 },
  { ch: 'o', bg: '#e2574c', fg: '#fffaf0', rot: -2 },
  { ch: 'd', bg: '#3f9b5f', fg: '#fffaf0', rot: 3 },
];

const QUICK_STENCIL_TABS = [
  { id: 'half-butterfly', label: 'Butterfly 2x', bg: '#d6f0c2' },
  { id: 'snowflake-star', label: 'Snowflake 4x', bg: '#efe3ff' },
  { id: 'friendly-monster', label: 'Mystery Blob', bg: '#ffe2a8' },
  { id: 'cardboard-castle', label: 'Castle', bg: '#cfe3f8' },
];

export function HomeScreen({
  creations,
  scenes,
  activeProfile,
  profilesCount,
  calm,
  isMobileMode = false,
  onToggleCalm,
  onOpenAppearance,
  onOpenPassport,
  onOpenScreeningRoom,
  onRenameCreation,
  onEditCreation,
  onDuplicateCreation,
  onDeleteCreation,
  onRenameScene,
  onDuplicateScene,
  onDeleteScene,
  onLaunchDailyChallenge,
  onNavigate,
}: HomeScreenProps) {
  const [ideaIndex, setIdeaIndex] = useState(0);
  const [shelfFilter, setShelfFilter] = useState<'all' | 'critter' | 'pal' | 'world'>('all');
  const [onlyMyShelf, setOnlyMyShelf] = useState(false);
  const [showMobileProRooms, setShowMobileProRooms] = useState(false);
  const [organizeShelf, setOrganizeShelf] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingDraft, setEditingDraft] = useState('');

  const tier1Rooms = useMemo(() => getRoomsByTier('tier1_core'), []);
  const tier2Rooms = useMemo(() => getRoomsByTier('tier2_lite'), []);
  const tier3Rooms = useMemo(() => getRoomsByTier('tier3_pro'), []);

  const featuredIdea = STARTER_IDEAS[ideaIndex % STARTER_IDEAS.length];
  const dailyChallenge = useMemo(() => getDailyCraftChallenge(), []);
  const dailyStamped = activeProfile.completedChallengeDates.includes(dailyChallenge.dateKey);

  const craftBoxPreviews = useMemo(
    () => [recipeFromSeed(42), recipeFromSeed(317), recipeFromSeed(1288)],
    []
  );

  const visibleCreations = useMemo(() => {
    const byOwner = onlyMyShelf
      ? creations.filter(c => c.ownerProfileId === activeProfile.id || !c.ownerProfileId)
      : creations;
    if (shelfFilter === 'all') return byOwner;
    return byOwner.filter(c => c.kind === shelfFilter);
  }, [creations, shelfFilter, onlyMyShelf, activeProfile.id]);

  const shelfRows = useMemo(() => {
    const rows: Creation[][] = [];
    for (let i = 0; i < visibleCreations.length; i += 4) {
      rows.push(visibleCreations.slice(i, i + 4));
    }
    return rows;
  }, [visibleCreations]);

  function openRoute(route: AppRoute) {
    audio.playPaperTap(calm);
    onNavigate(route);
  }

  function shuffleIdea() {
    audio.playPaperTap(calm);
    setIdeaIndex(prev => (prev + 1) % STARTER_IDEAS.length);
  }

  function sceneIcon(type: Scene['type']): IconName {
    if (type === 'flip') return 'flip';
    if (type === 'book') return 'book';
    if (type === 'song') return 'music';
    if (type === 'sheet') return 'songbook';
    if (type === 'stage' || type === 'diorama') return 'stage';
    return 'puppet';
  }

  function sceneColor(type: Scene['type']): string {
    if (type === 'flip') return '#ffe9c4';
    if (type === 'book') return '#f3e3c2';
    if (type === 'song') return '#d6f0c2';
    if (type === 'sheet') return '#fff3b8';
    if (type === 'diorama') return '#cfe3f8';
    return '#ffd9d2';
  }

  function sceneLabel(type: Scene['type']): string {
    if (type === 'flip') return 'Flip book';
    if (type === 'book') return 'Stationery book';
    if (type === 'song') return 'Beat song';
    if (type === 'sheet') return 'Song book';
    if (type === 'diorama') return 'Paper diorama';
    if (type === 'stage') return 'Puppet show';
    return 'Story';
  }

  function openScene(scene: Scene) {
    audio.playPaperTap(calm);
    if (scene.type === 'flip') {
      onNavigate({ name: 'flip', param: scene.id });
    } else if (scene.type === 'book') {
      onNavigate({ name: 'books', param: scene.id });
    } else if (scene.type === 'diorama') {
      onNavigate({ name: 'diorama', param: scene.id });
    } else if (scene.type === 'song') {
      onNavigate({ name: 'music', param: 'beats', sub: scene.id });
    } else if (scene.type === 'sheet') {
      onNavigate({ name: 'music', param: 'sheet', sub: scene.id });
    } else {
      onNavigate({ name: 'stage', param: scene.id });
    }
  }

  return (
    <main className="dw-desk-shell" data-testid="home-desk">
      {/* Craft Desk Header: Cut-Paper Title + Quiet Controls */}
      <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 sm:gap-2.5 max-w-full">
          <div className="flex items-center gap-0.5 sm:gap-1" aria-label="Doodlewood">
            {LOGO_LETTERS.map((item, i) => (
              <span
                key={i}
                style={{
                  backgroundColor: item.bg,
                  color: item.fg,
                  transform: `rotate(${item.rot}deg)`,
                }}
                className="dw-head inline-flex h-8 w-7 sm:h-11 sm:w-9 items-center justify-center rounded-md border-2 border-[#2b2a33]/30 text-lg sm:text-2xl font-bold shadow-[2px_4px_0_rgba(58,36,14,0.42)] select-none"
              >
                {item.ch}
              </span>
            ))}
          </div>
          <span className="dw-leaf-sway ml-0.5 sm:ml-1" aria-hidden="true">
            <Pic name="leaf" size={28} className="sm:h-[36px] sm:w-[36px]" />
          </span>
        </div>

        <nav className="flex flex-wrap items-center gap-2" aria-label="Studio controls">
          <button
            type="button"
            data-testid="open-maker-passport"
            onClick={() => {
              audio.playPaperTap(calm);
              onOpenPassport();
            }}
            className="dw-btn"
          >
            <img
              src={makerAvatarUri(activeProfile)}
              alt=""
              className="h-5 w-5 object-contain shrink-0"
            />
            <span>{activeProfile.name}</span>
            <span className="text-[11px] opacity-75 tabular-nums">
              {activeProfile.earnedBadgeIds.length}/{CRAFT_BADGES.length}
            </span>
          </button>
          <button
            type="button"
            data-testid="open-appearance"
            onClick={() => {
              audio.playPaperTap(calm);
              onOpenAppearance();
            }}
            className="dw-btn"
          >
            <Pic name="palette" size={20} />
            <span>Desk &amp; Fonts</span>
          </button>
          <button
            type="button"
            data-testid="open-adventure-nav"
            onClick={() => openRoute({ name: 'adventure' })}
            className="dw-btn dw-btn-sun"
          >
            <Pic name="compass" size={20} />
            <span>Adventure</span>
          </button>
          <button
            type="button"
            data-testid="calm"
            aria-pressed={calm}
            onClick={onToggleCalm}
            className={`dw-btn ${calm ? 'dw-btn-plum' : ''}`}
          >
            <Pic name="calm" size={20} />
            <span>{calm ? 'Calm is on' : 'Calm'}</span>
          </button>
          <button
            type="button"
            data-testid="grownups"
            onClick={() => openRoute({ name: 'grownups' })}
            className="dw-btn"
          >
            <Pic name="lock" size={20} />
            <span>Grown-ups</span>
          </button>
          <PWAInstallButton
            compact
            showGuideFallback
            onOpenDeviceSetup={() => openRoute({ name: 'export', param: 'devices' })}
          />
        </nav>
      </header>

      {/* DAILY CRAFT CHALLENGE & FULL-APP PASSPORT RIBBON */}
      <section
        aria-label="Daily craft challenge"
        data-testid="daily-craft-challenge-card"
        className="mb-6 dw-dotted-sheet px-4 py-3.5 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-bold uppercase tracking-wider text-[#7a5210] tabular-nums">
            Daily Craft Challenge · {dailyChallenge.dateKey} · {dailyStamped ? 'Stamped in Passport' : dailyChallenge.rewardLabel}
          </div>
          <div className="dw-head text-base sm:text-lg font-bold text-[#2b2a33]">
            {dailyChallenge.title}
          </div>
          <p className="m-0 text-xs text-[#5d5560]">{dailyChallenge.prompt}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <button
            type="button"
            data-testid="launch-daily-challenge"
            onClick={() => {
              audio.playPaperTap(calm);
              onLaunchDailyChallenge(dailyChallenge);
            }}
            className="dw-btn dw-btn-leaf min-h-[40px] py-1.5 px-3 text-xs"
          >
            <Pic name="play" size={15} />
            <span>Try Today's Craft</span>
          </button>
          <button
            type="button"
            data-testid="open-full-app-export"
            onClick={() => openRoute({ name: 'export', param: 'release' })}
            className="dw-btn dw-btn-sky min-h-[40px] py-1.5 px-3 text-xs"
          >
            <Pic name="export" size={15} />
            <span>Full-App Release Kit</span>
          </button>
        </div>
      </section>

      {/* MOBILE MODE PRIORITIZED QUICK-LAUNCH RAIL (Tier 1 Core Mobile + Tier 2 Touch-Lite) */}
      {isMobileMode && (
        <section
          aria-label="Mobile quick craft bench"
          data-testid="mobile-home-quick-rail"
          className="mb-6 dw-dotted-sheet p-3.5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="m-0 text-base font-bold text-[#2b2a33]">Quick Craft on Mobile</h2>
              <p className="m-0 text-[11px] text-[#5d5560]">
                Core phone stations first, plus slide-up diorama and puppet stages.
              </p>
            </div>
            <PWAInstallButton compact showGuideFallback />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {tier1Rooms.slice(0, 6).map(room => (
              <button
                key={room.route}
                type="button"
                data-testid={`mobile-quick-${room.route}`}
                onClick={() => openRoute({ name: room.route })}
                style={{ backgroundColor: room.accent }}
                className="rounded-xl border-2 border-[#2b2a33]/20 p-2.5 text-left flex items-center gap-2.5 shadow-[1px_3px_0_rgba(58,36,14,0.22)] active:scale-95 transition-transform"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#fffaf0] border border-[#2b2a33]/18">
                  <Pic name={room.icon} size={20} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-bold text-[#2b2a33] truncate">
                    {room.shortLabel}
                  </span>
                  <span className="block text-[10px] text-[#5d5560] truncate">Phone Ready</span>
                </span>
              </button>
            ))}
          </div>

          <div className="pt-1 border-t border-dashed border-[#2b2a33]/18">
            <div className="text-[11px] font-bold text-[#5d5560] mb-1.5">
              Touch-Lite Shadowbox &amp; Books
            </div>
            <div className="grid grid-cols-2 gap-2">
              {tier2Rooms.map(room => (
                <button
                  key={room.route}
                  type="button"
                  onClick={() => openRoute({ name: room.route })}
                  style={{ backgroundColor: room.accent }}
                  className="rounded-xl border-2 border-[#2b2a33]/18 px-2.5 py-2 text-left flex items-center gap-2"
                >
                  <Pic name={room.icon} size={18} />
                  <span className="text-xs font-bold text-[#2b2a33] truncate">{room.shortLabel}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-1 border-t border-dashed border-[#2b2a33]/18">
            <button
              type="button"
              data-testid="mobile-toggle-pro-rooms"
              aria-expanded={showMobileProRooms}
              onClick={() => setShowMobileProRooms(prev => !prev)}
              className="w-full rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] px-3 py-2 text-left text-xs font-bold text-[#2b2a33] flex items-center justify-between"
            >
              <span>More Tablet &amp; Desktop Pro Tools ({tier3Rooms.length})</span>
              <span>{showMobileProRooms ? 'Hide' : 'Show'}</span>
            </button>
            {showMobileProRooms && (
              <div className="mt-2 grid grid-cols-2 gap-2" data-testid="mobile-pro-rooms-list">
                {tier3Rooms.map(room => (
                  <button
                    key={room.route}
                    type="button"
                    onClick={() => openRoute({ name: room.route })}
                    style={{ backgroundColor: room.accent }}
                    className="rounded-xl border-2 border-[#2b2a33]/18 p-2 text-left flex items-center gap-2"
                  >
                    <Pic name={room.icon} size={18} />
                    <span className="text-xs font-bold text-[#2b2a33] truncate">{room.shortLabel}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* HERO CRAFT TABLE: Asymmetric Physical Studio Composition */}
      <section aria-label="Featured craft table" className="mb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Dominant Focal Anchor: Open Spiral Sketchbook */}
        <div className="lg:col-span-7 dw-stacked-sheet flex flex-col">
          <div className="dw-dotted-sheet flex-1 overflow-hidden flex flex-col">
            <div className="dw-spiral-strip" aria-hidden="true" />
            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
              <div>
                <div className="relative overflow-hidden rounded-xl border-2 border-[#2b2a33]/22 bg-[#e8d5b7]">
                  <span
                    className="dw-tape-corner"
                    style={{ top: '10px', left: '-14px', transform: 'rotate(-28deg)' }}
                    aria-hidden="true"
                  />
                  <span
                    className="dw-tape-corner"
                    style={{ bottom: '10px', right: '-14px', transform: 'rotate(-24deg)' }}
                    aria-hidden="true"
                  />
                  <img
                    src={CRAFT_MEDIA.sketchbook}
                    alt="Open spiral sketchbook with a cut-paper monster, wax crayons, pencils, and safety scissors"
                    className="block w-full h-56 sm:h-72 object-cover"
                  />
                </div>

                <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                  <div className="max-w-md">
                    <h1 className="m-0 text-2xl sm:text-3xl font-bold text-[#2b2a33] leading-tight">
                      Cut it, fold it, wake it up
                    </h1>
                    <p className="m-0 mt-1.5 text-base text-[#5d5560]">
                      Assemble textured paper characters from 6,400+ craft variants, snip with real material physics, bind stationery books, or sketch by hand.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      data-testid="door-craftbox"
                      onClick={() => openRoute({ name: 'craftbox' })}
                      className="dw-btn dw-btn-leaf text-sm sm:text-base px-3 sm:px-4 py-2.5 sm:py-3"
                    >
                      <Pic name="scissors" size={20} />
                      <span>Open Craft Box</span>
                    </button>
                    <button
                      type="button"
                      data-testid="door-sketch"
                      onClick={() => openRoute({ name: 'sketch' })}
                      className="dw-btn text-sm sm:text-base px-3 sm:px-4 py-2.5 sm:py-3"
                    >
                      <Pic name="sketch" size={20} />
                      <span>Sketch Pad</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Colorful Notebook Divider Tabs for Instant Stencil Starters */}
              <div className="mt-4 pt-3.5 border-t-2 border-dashed border-[#2b2a33]/15">
                <div className="text-xs font-bold text-[#5d5560] mb-2">
                  Or start with a traceable stencil guide:
                </div>
                <div className="flex flex-wrap gap-2">
                  {QUICK_STENCIL_TABS.map(tab => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => openRoute({ name: 'sketch', param: tab.id })}
                      style={{ backgroundColor: tab.bg }}
                      className="dw-btn min-h-[38px] py-1 px-3 text-sm"
                    >
                      <Pic name="stencil" size={16} />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Miniature Puppet Theatre + Wooden Idea Tray */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Miniature Cardboard Puppet Theatre */}
          <button
            type="button"
            data-testid="door-stage"
            onClick={() => openRoute({ name: 'stage' })}
            className="dw-paper-card text-left overflow-hidden flex flex-col p-0"
            style={{ backgroundColor: '#fffaf0' }}
          >
            <div className="relative w-full h-44 overflow-hidden border-b-2 border-[#2b2a33]/20">
              <img
                src={CRAFT_MEDIA.puppetTheatre}
                alt="Miniature cardboard puppet theatre with red paper curtains and cut-paper frog and owl puppets"
                className="h-full w-full object-cover"
              />
              <div className="absolute top-2.5 left-2.5">
                <span className="dw-brad" aria-hidden="true" />
              </div>
              <div className="absolute top-2.5 right-2.5">
                <span className="dw-brad" aria-hidden="true" />
              </div>
            </div>
            <div className="p-4 flex items-center justify-between gap-3 bg-[#ffd9d2]/45">
              <div>
                <h2 className="m-0 text-xl font-bold text-[#2b2a33]">Story Stage</h2>
                <p className="m-0 mt-0.5 text-sm text-[#5d5560] font-sans font-normal">
                  Drop textured puppets into cut-paper worlds and record a show.
                </p>
              </div>
              <span className="dw-btn dw-btn-berry min-h-[40px] px-3.5 text-sm shrink-0">
                Direct
              </span>
            </div>
          </button>

          {/* Wooden Idea Tray & Live Pull-a-Card Starter Pocket */}
          <section
            aria-label="Starter idea card"
            className="dw-paper-card flex-1 flex flex-col justify-between p-0"
            style={{ backgroundColor: '#f7e6c4' }}
          >
            <span className="dw-tape" aria-hidden="true" />
            <div className="relative h-32 w-full overflow-hidden rounded-t-[17px] border-b-2 border-[#2b2a33]/20 bg-[#fffaf0]">
              <img
                src={CRAFT_MEDIA.ideaTray}
                alt="Wooden craft tray with paper prompt cards, origami stars, and rubber stamps"
                className="h-full w-full object-cover"
              />
              <span className="absolute bottom-2 left-3 rounded-md bg-[#fffaf0]/95 border border-[#2b2a33]/20 px-2.5 py-0.5 text-xs font-bold text-[#2b2a33] shadow-[1px_2px_0_rgba(58,36,14,0.25)]">
                Pull an idea card · {featuredIdea.inspiredBy}
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between">
              <div>
                <h2 className="m-0 text-xl font-bold text-[#2b2a33] leading-snug">
                  {featuredIdea.title}
                </h2>
                <p className="m-0 mt-1 text-sm text-[#5d5560] leading-snug">
                  {featuredIdea.prompt}
                </p>
              </div>

              <div className="mt-3.5 pt-3 border-t border-dashed border-[#2b2a33]/18 flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={shuffleIdea}
                  className="dw-btn min-h-[40px] py-1.5 px-3 text-sm"
                >
                  <Pic name="dice" size={18} />
                  <span>Another card</span>
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    data-testid="open-ideas"
                    onClick={() => openRoute({ name: 'adventure' })}
                    className="text-xs font-bold text-[#2b2a33] underline underline-offset-4 bg-transparent border-0 px-1.5 tabular-nums"
                  >
                    {TOTAL_PROMPT_COUNT.toLocaleString()} Prompts
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      openRoute({
                        name: featuredIdea.targetRoute,
                        param: featuredIdea.targetParam,
                      })
                    }
                    className="dw-btn dw-btn-leaf min-h-[40px] py-1.5 px-3.5 text-sm"
                  >
                    <Pic name="play" size={16} />
                    <span>Try this</span>
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </section>

      {/* CRAFT BOX EXPANSION BENCH: 6,400+ Variants, Stationery Books, Adventure Quest, & Zero-Setup Exports */}
      <section aria-labelledby="craft-bench-heading" className="mb-11">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="craft-bench-heading" className="dw-desk-title m-0 text-2xl font-bold">
            Inside the Craft Box
          </h2>
          <p className="dw-desk-sub m-0 text-sm">
            Living craft textures, scissor physics, pre-designed stationery books, branching quests, and instant exports.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 pt-2">
          {/* Diorama & Backlit Shadowbox Studio */}
          <button
            type="button"
            data-testid="door-diorama"
            onClick={() => openRoute({ name: 'diorama' })}
            className="dw-paper-card text-left p-0 overflow-hidden flex flex-col justify-between"
            style={{ backgroundColor: '#cfe3f8' }}
          >
            <span className="dw-tape" aria-hidden="true" />
            <div className="h-24 w-full overflow-hidden border-b-2 border-[#2b2a33]/18">
              <img
                src={GENERATED_BACKDROPS.alpineRiver}
                alt="Backlit paper shadowbox with cardboard mountains, felt hills, and rippling paper river"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-3.5 flex-1 flex flex-col justify-between bg-[#fffaf0]/90">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="m-0 text-base font-bold text-[#2b2a33]">Diorama Studio</h3>
                  <span className="dw-brad" aria-hidden="true" />
                </div>
                <p className="m-0 mt-1 text-xs text-[#5d5560] font-sans font-normal">
                  Layer mountains, felt hills, rippling water, 24 fuzzy props, live cut-paper weather, and 6 glues.
                </p>
              </div>
              <div className="mt-2 text-[11px] font-bold text-[#2b5b8c]">
                6 World Packs · Live weather
              </div>
            </div>
          </button>

          {/* Craft Box 6,400+ Maker */}
          <button
            type="button"
            onClick={() => openRoute({ name: 'craftbox' })}
            className="dw-paper-card dw-felt-surface text-left p-4 flex flex-col justify-between"
          >
            <span className="dw-tape" aria-hidden="true" />
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="m-0 text-base font-bold text-[#2b2a33]">Craft Box &amp; Scissors</h3>
                <span className="dw-brad" aria-hidden="true" />
              </div>
              <p className="m-0 mt-1 text-xs text-[#5d5560] font-sans font-normal tabular-nums">
                {CRAFT_CATALOG_SIZE.toLocaleString()} textured cutouts, 12 materials, SVG/PNG upload, and real scissor physics.
              </p>
            </div>
            <div className="mt-3 flex items-center justify-around rounded-xl bg-[#fffaf0]/85 border border-[#2b2a33]/15 py-2">
              {craftBoxPreviews.map(r => (
                <img
                  key={r.seed}
                  src={craftRecipeToDataUri(r)}
                  alt={r.name}
                  className="h-12 w-12 object-contain"
                />
              ))}
            </div>
          </button>

          {/* Stationery Books (8 Templates) */}
          <button
            type="button"
            data-testid="door-books"
            onClick={() => openRoute({ name: 'books' })}
            className="dw-paper-card text-left p-4 flex flex-col justify-between"
            style={{ backgroundColor: '#fdf6ec' }}
          >
            <span className="dw-tape" aria-hidden="true" />
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="m-0 text-base font-bold text-[#2b2a33]">Stationery Books</h3>
                <Pic name="book" size={22} />
              </div>
              <p className="m-0 mt-1 text-xs text-[#5d5560] font-sans font-normal">
                8 pre-designed paper templates with felt props, pressed flowers, ruled spiral, and pop-up kraft.
              </p>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-1.5" aria-hidden="true">
              {STATIONERY_TEMPLATES.slice(0, 4).map(t => (
                <span
                  key={t.id}
                  style={{ backgroundColor: t.paperBg, borderColor: t.borderColor }}
                  className="h-10 rounded-md border-2 block"
                />
              ))}
            </div>
          </button>

          {/* Choose-Your-Own-Adventure + 12,288 Prompts */}
          <button
            type="button"
            data-testid="door-adventure"
            onClick={() => openRoute({ name: 'adventure' })}
            className="dw-paper-card text-left p-4 flex flex-col justify-between"
            style={{ backgroundColor: '#ffe9c4' }}
          >
            <span className="dw-tape" aria-hidden="true" />
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="m-0 text-base font-bold text-[#2b2a33]">Craft Adventure</h3>
                <Pic name="compass" size={22} />
              </div>
              <p className="m-0 mt-1 text-xs text-[#5d5560] font-sans font-normal tabular-nums">
                5-chapter Choose-Your-Own-Adventure quest plus {TOTAL_PROMPT_COUNT.toLocaleString()} searchable craft prompts.
              </p>
            </div>
            <div className="mt-3 rounded-lg bg-[#fffaf0]/85 border border-dashed border-[#2b2a33]/25 px-2.5 py-2 text-[11px] font-bold text-[#2b2a33]">
              Pick a world → Build a hero → Export
            </div>
          </button>

          {/* Full-App Release, Craft Packs & Export Bench */}
          <button
            type="button"
            data-testid="door-export"
            onClick={() => openRoute({ name: 'export', param: 'release' })}
            className="dw-paper-card dw-corrugated-surface text-left p-4 flex flex-col justify-between"
          >
            <span className="dw-tape" aria-hidden="true" />
            <div className="rounded-xl bg-[#fffaf0]/92 p-3 border border-[#2b2a33]/18 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="m-0 text-base font-bold text-[#2b2a33]">Full-App &amp; Export</h3>
                  <Pic name="export" size={20} />
                </div>
                <p className="m-0 mt-1 text-xs text-[#5d5560] font-sans font-normal">
                  Package Mac Local PWA, iOS, Android, Desktop, Self-Hosted Release Kits, Craft Packs, GIFs, and Zines.
                </p>
              </div>
              <div className="mt-2.5 text-[11px] font-bold text-[#286a3f]">
                White-Label ZIP · Backups · 6 Media
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* PLAYROOM CRAFT STATIONS */}
      <section aria-labelledby="playrooms-heading" className="mb-11">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="playrooms-heading" className="dw-desk-title m-0 text-2xl font-bold">
            More tables in the studio
          </h2>
          <p className="dw-desk-sub m-0 text-sm">
            Fold origami, press handmade stickers, paint music, jam with woodland critters, or flip pages.
          </p>
        </div>

        {/* New Tactile Paper Benches: Origami Fold Bench & Paper Sticker Workshop */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 pt-2">
          <button
            type="button"
            data-testid="open-origami-card"
            onClick={() => openRoute({ name: 'origami' })}
            style={{ transform: calm ? 'none' : 'rotate(-0.5deg)' }}
            className="dw-paper-card text-left flex flex-col sm:flex-row overflow-hidden p-0"
          >
            <span className="dw-tape" aria-hidden="true" />
            <div className="h-40 sm:h-auto sm:w-48 shrink-0 overflow-hidden border-b-2 sm:border-b-0 sm:border-r-2 border-[#2b2a33]/20 bg-[#d7f0ec]">
              <img
                src={assetUrl('src/assets/images/origami_bench_card_1796847698635.jpg')}
                alt="Overhead view of folded origami paper boat, fox, crane, and square washi paper on a craft mat"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-4 bg-[#d7f0ec]/55 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="m-0 text-xl font-bold text-[#2b2a33]">Origami Fold Bench</h3>
                  <Pic name="origami" size={24} />
                </div>
                <p className="m-0 mt-1 text-sm text-[#5d5560] font-sans font-normal">
                  Crease 6 step-by-step models across 6 washi paper stocks, print crease sheets, or float them in Diorama Studio.
                </p>
              </div>
              <div className="mt-2.5 text-xs font-bold text-[#1f6f6b]">
                6 Models · 5 Interactive Folds · Printable Patterns
              </div>
            </div>
          </button>

          <button
            type="button"
            data-testid="open-stickers-card"
            onClick={() => openRoute({ name: 'stickers' })}
            style={{ transform: calm ? 'none' : 'rotate(0.5deg)' }}
            className="dw-paper-card text-left flex flex-col sm:flex-row overflow-hidden p-0"
          >
            <span className="dw-tape" aria-hidden="true" />
            <div className="h-40 sm:h-auto sm:w-48 shrink-0 overflow-hidden border-b-2 sm:border-b-0 sm:border-r-2 border-[#2b2a33]/20 bg-[#ffe2d6]">
              <img
                src={assetUrl('src/assets/images/sticker_press_card_1796847698654.jpg')}
                alt="Handmade scalloped paper stickers, postage stamps, wool felt hearts, and wooden rubber stamps"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-4 bg-[#ffe2d6]/55 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="m-0 text-xl font-bold text-[#2b2a33]">Sticker &amp; Stamp Workshop</h3>
                  <Pic name="sticker" size={24} />
                </div>
                <p className="m-0 mt-1 text-sm text-[#5d5560] font-sans font-normal">
                  Stamp 6 die-cut paper shapes with 10 hand-cut emblems, gold foil sheen, and 12-up printable sticker sheets.
                </p>
              </div>
              <div className="mt-2.5 text-xs font-bold text-[#a33d2e]">
                Save to Books · Foil &amp; Stitched Rims · Cut-Sheet Print
              </div>
            </div>
          </button>
        </div>

        {/* Row 1: 3 Tactile Photographic Craft Tables */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6 pt-2">
          <button
            type="button"
            data-testid="door-soundpaint"
            onClick={() => openRoute({ name: 'soundpaint' })}
            style={{ transform: calm ? 'none' : 'rotate(-0.8deg)' }}
            className="dw-paper-card text-left flex flex-col p-0"
          >
            <span className="dw-tape" aria-hidden="true" />
            <div className="h-44 w-full overflow-hidden rounded-t-[17px] border-b-2 border-[#2b2a33]/20 bg-[#f7f1e1]">
              <img
                src={CRAFT_MEDIA.soundGarden}
                alt="Wooden xylophone with cut-paper smiling circles and yellow triangles"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-4 rounded-b-[17px] bg-[#cfe3f8]/55 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="m-0 text-xl font-bold text-[#2b2a33]">Sound Paint</h3>
                <span className="dw-brad" aria-hidden="true" />
              </div>
              <p className="m-0 mt-1 text-sm text-[#5d5560] font-sans font-normal">
                Draw circles, waves, and triangles that wake up and sing together.
              </p>
            </div>
          </button>

          <button
            type="button"
            data-testid="door-band"
            onClick={() => openRoute({ name: 'band' })}
            style={{ transform: calm ? 'none' : 'rotate(0.7deg)' }}
            className="dw-paper-card text-left flex flex-col p-0"
          >
            <span className="dw-tape" aria-hidden="true" />
            <div className="h-44 w-full overflow-hidden rounded-t-[17px] border-b-2 border-[#2b2a33]/20 bg-[#d6f0c2]">
              <img
                src={CRAFT_MEDIA.critterBand}
                alt="Layered paper shadowbox of a frog, owl, fox, and blue bird playing music"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-4 rounded-b-[17px] bg-[#d6f0c2]/60 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="m-0 text-xl font-bold text-[#2b2a33]">Critter Band</h3>
                <span className="dw-brad" aria-hidden="true" />
              </div>
              <p className="m-0 mt-1 text-sm text-[#5d5560] font-sans font-normal">
                Build woodland loops with Frog Bass, Owl Chime, Fox Drum, and Bird Flute.
              </p>
            </div>
          </button>

          <button
            type="button"
            data-testid="door-flip"
            onClick={() => openRoute({ name: 'flip' })}
            style={{ transform: calm ? 'none' : 'rotate(-0.6deg)' }}
            className="dw-paper-card text-left flex flex-col p-0"
          >
            <span className="dw-tape" aria-hidden="true" />
            <div className="h-44 w-full overflow-hidden rounded-t-[17px] border-b-2 border-[#2b2a33]/20 bg-[#ffe9c4]">
              <img
                src={CRAFT_MEDIA.flipbook}
                alt="Thick handmade cream paper flipbook showing a red bouncing berry"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="p-4 rounded-b-[17px] bg-[#ffe9c4]/70 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="m-0 text-xl font-bold text-[#2b2a33]">Flip Book</h3>
                <span className="dw-brad" aria-hidden="true" />
              </div>
              <p className="m-0 mt-1 text-sm text-[#5d5560] font-sans font-normal">
                Trace ghost pages and flip 4, 8, or 12 frames per second.
              </p>
            </div>
          </button>
        </div>

        {/* Row 2: Gallery Print, Ruled Music Notebook, Spiral Warmup Pad */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          <button
            type="button"
            data-testid="door-look"
            onClick={() => openRoute({ name: 'look' })}
            className="md:col-span-5 dw-paper-card text-left p-3.5 flex items-center gap-4"
            style={{ backgroundColor: '#f3e3c2' }}
          >
            <div className="h-28 w-28 shrink-0 overflow-hidden rounded-lg border-4 border-[#fffaf0] shadow-[2px_3px_0_rgba(58,36,14,0.3)]">
              <img
                src={GENERATED_BACKDROPS.stillLife}
                alt="Cut paper still life of a blue pitcher and bright yellow lemons"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="m-0 text-xl font-bold text-[#2b2a33]">Looking Shelf</h3>
              <p className="m-0 mt-1 text-sm text-[#5d5560] font-sans font-normal">
                6 cut-paper artworks, colour lessons, and the interactive Colour Mixer.
              </p>
              <div className="mt-2.5 flex items-center gap-1.5" aria-hidden="true">
                <span className="h-4 w-4 rounded-full bg-[#3d8fd6] border border-[#2b2a33]/30" />
                <span className="h-4 w-4 rounded-full bg-[#f4b63f] border border-[#2b2a33]/30" />
                <span className="h-4 w-4 rounded-full bg-[#e2574c] border border-[#2b2a33]/30" />
                <span className="h-4 w-4 rounded-full bg-[#3f9b5f] border border-[#2b2a33]/30" />
              </div>
            </div>
          </button>

          <button
            type="button"
            data-testid="door-music"
            onClick={() => openRoute({ name: 'music' })}
            className="md:col-span-4 dw-paper-card text-left p-4 flex flex-col justify-between overflow-hidden"
            style={{
              backgroundColor: '#fff3b8',
              backgroundImage:
                'repeating-linear-gradient(180deg, transparent 0px, transparent 13px, rgba(43,42,51,0.11) 13px, rgba(43,42,51,0.11) 14.5px)',
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 text-xl font-bold text-[#2b2a33] bg-[#fff3b8]/90 pr-2">
                Music Room
              </h3>
              <Pic name="songbook" size={28} />
            </div>
            <p className="m-0 mt-1.5 text-sm text-[#5d5560] font-sans font-normal bg-[#fff3b8]/85 rounded">
              Beat Garden step loops and printable Song Book treble staff.
            </p>
            <div className="mt-3 flex items-end gap-1.5" aria-hidden="true">
              {['#e2574c', '#f07c38', '#f4b63f', '#3f9b5f', '#3d8fd6', '#8a5fbf'].map((col, idx) => (
                <span
                  key={col}
                  style={{ backgroundColor: col, height: `${26 - idx * 2}px` }}
                  className="flex-1 rounded-sm border border-[#2b2a33]/30 shadow-[0_2px_0_rgba(43,42,51,0.2)]"
                />
              ))}
            </div>
          </button>

          <button
            type="button"
            data-testid="door-quickdraw"
            onClick={() => openRoute({ name: 'quickdraw' })}
            className="md:col-span-3 dw-paper-card text-left overflow-hidden flex flex-col justify-between p-0"
            style={{ backgroundColor: '#efe3ff' }}
          >
            <div className="dw-spiral-strip" aria-hidden="true" />
            <div className="p-4 pt-2 flex-1 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <h3 className="m-0 text-xl font-bold text-[#2b2a33]">Quick Draw</h3>
                <Pic name="quickdraw" size={26} />
              </div>
              <p className="m-0 mt-1.5 text-sm text-[#5d5560] font-sans font-normal">
                10-second fat-marker warmups (or untimed in Calm).
              </p>
            </div>
          </button>
        </div>
      </section>

      {/* REAL WOODEN WALL SHELF ("My wooden shelf") */}
      <section aria-labelledby="shelf-heading" className="mb-11">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="shelf-heading" className="dw-desk-title m-0 text-2xl font-bold">
              My wooden shelf
            </h2>
            <p className="dw-desk-sub m-0 text-sm">
              Tap any textured cut-paper Pal, Critter, or Marker World standing on the shelf to play.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="toggle-organize-shelf"
              aria-pressed={organizeShelf}
              onClick={() => {
                audio.playPaperTap(calm);
                setOrganizeShelf(v => !v);
                setEditingItemId(null);
              }}
              className={`dw-btn min-h-[38px] py-1 px-3 text-xs ${organizeShelf ? 'dw-btn-sun' : ''}`}
            >
              <span>{organizeShelf ? 'Done Organizing' : 'Organize Shelf'}</span>
            </button>
            {profilesCount > 1 && (
              <button
                type="button"
                onClick={() => setOnlyMyShelf(prev => !prev)}
                className={`dw-btn min-h-[38px] py-1 px-3 text-xs ${onlyMyShelf ? 'dw-btn-leaf' : ''}`}
              >
                {onlyMyShelf ? `${activeProfile.name}'s Shelf` : 'All Family Shelf'}
              </button>
            )}
            <div
              className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#f7f1e1]/90 p-1 border-2 border-[#2b2a33]/18"
              role="group"
              aria-label="Filter shelf"
            >
              {(
                [
                  ['all', 'All'],
                  ['critter', 'Critters'],
                  ['pal', 'Pals'],
                  ['world', 'Worlds'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setShelfFilter(key)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-bold border-0 transition-colors ${
                    shelfFilter === key
                      ? 'bg-[#2b2a33] text-[#fffaf0]'
                      : 'bg-transparent text-[#2b2a33] hover:bg-[#fffaf0]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          {shelfRows.map((row, rowIdx) => (
            <div key={rowIdx}>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-5 px-2 sm:px-4 items-end">
                {row.map(item => {
                  const isEditing = organizeShelf && editingItemId === `c:${item.id}`;
                  return (
                    <div
                      key={item.id}
                      style={{
                        transform: calm || organizeShelf ? 'none' : `rotate(${paperTilt(item.id) * 0.85}deg)`,
                      }}
                      className="dw-paper-card flex flex-col items-stretch text-left p-3 pt-4 mb-[-6px] z-10"
                    >
                      <span className="dw-tape" aria-hidden="true" />
                      <button
                        type="button"
                        data-testid={`creation-${item.id}`}
                        onClick={() => openRoute({ name: 'play', param: item.id })}
                        className="flex flex-col items-stretch text-left bg-transparent border-0 p-0 cursor-pointer"
                      >
                        <div
                          className="mb-2 flex h-36 items-center justify-center rounded-lg border-2 border-[#2b2a33]/12 overflow-hidden p-2"
                          style={{ backgroundColor: item.accent ?? '#f7f1e1' }}
                        >
                          <img
                            src={item.thumb_url}
                            alt={item.name}
                            className="max-h-full max-w-full object-contain drop-shadow-[2px_4px_0_rgba(43,42,51,0.22)]"
                          />
                        </div>
                        {!isEditing && (
                          <span className="dw-head text-base font-bold text-[#2b2a33] truncate">
                            {item.name}
                          </span>
                        )}
                      </button>

                      <div className="mt-1 flex items-center justify-between gap-1">
                        <span className="text-xs text-[#5d5560] font-sans font-normal truncate">
                          {item.kind === 'critter'
                            ? 'Critter'
                            : item.kind === 'pal'
                            ? 'Jointed Pal'
                            : 'Marker World'}
                          {item.starter ? ' · Sample' : ' · Yours'}
                        </span>
                        {item.kind !== 'world' && onEditCreation && !organizeShelf && (
                          <button
                            type="button"
                            data-testid={`edit-creation-${item.id}`}
                            onClick={() => {
                              audio.playPaperTap(calm);
                              onEditCreation(item);
                            }}
                            className="rounded-md border border-[#2b2a33]/22 bg-[#fffaf0] hover:bg-[#d6f0c2] px-2 py-0.5 text-[11px] font-bold text-[#2b2a33] shrink-0 whitespace-nowrap"
                          >
                            Edit Parts
                          </button>
                        )}
                      </div>

                      {organizeShelf && (
                        <div className="mt-2 pt-2 border-t border-dashed border-[#2b2a33]/18 space-y-1.5">
                          {isEditing ? (
                            <form
                              onSubmit={e => {
                                e.preventDefault();
                                const trimmed = editingDraft.trim();
                                if (trimmed) onRenameCreation?.(item.id, trimmed);
                                setEditingItemId(null);
                              }}
                              className="flex items-center gap-1"
                            >
                              <input
                                type="text"
                                value={editingDraft}
                                maxLength={28}
                                aria-label="Rename creation"
                                onChange={e => setEditingDraft(e.target.value)}
                                className="min-w-0 flex-1 rounded-md border border-[#2b2a33]/30 bg-[#fffaf0] px-2 py-1 text-xs font-bold text-[#2b2a33]"
                                autoFocus
                              />
                              <button
                                type="submit"
                                className="rounded-md bg-[#3f9b5f] text-[#fffaf0] px-2 py-1 text-[11px] font-bold border-0"
                              >
                                Save
                              </button>
                            </form>
                          ) : (
                            <div className="flex flex-wrap items-center gap-1">
                              <button
                                type="button"
                                data-testid={`rename-creation-${item.id}`}
                                onClick={() => {
                                  setEditingItemId(`c:${item.id}`);
                                  setEditingDraft(item.name);
                                }}
                                className="rounded-md border border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-1 text-[11px] font-bold text-[#2b2a33]"
                              >
                                Rename
                              </button>
                              <button
                                type="button"
                                data-testid={`duplicate-creation-${item.id}`}
                                onClick={() => {
                                  audio.playPaperTap(calm);
                                  onDuplicateCreation?.(item.id);
                                }}
                                className="rounded-md border border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-1 text-[11px] font-bold text-[#2b2a33]"
                              >
                                Copy
                              </button>
                              {creations.length > 1 && (
                                <button
                                  type="button"
                                  data-testid={`delete-creation-${item.id}`}
                                  onClick={() => {
                                    audio.playPaperTap(calm);
                                    onDeleteCreation?.(item.id);
                                  }}
                                  className="rounded-md border border-[#e2574c]/35 bg-[#ffebe8] px-2 py-1 text-[11px] font-bold text-[#a33d2e] ml-auto"
                                >
                                  Delete
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              <div className="dw-wood-plank" aria-hidden="true" />
            </div>
          ))}
        </div>
      </section>

      {/* PINNED CRAFT ENVELOPES ("Stories and songs") */}
      <section aria-labelledby="stories-heading">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="stories-heading" className="dw-desk-title m-0 text-2xl font-bold">
              Stories and songs
            </h2>
            <p className="dw-desk-sub m-0 text-sm">
              Pinned stationery books, flip books, beats, folk tunes, and puppet shows ready to open and remix.
            </p>
          </div>
          {onOpenScreeningRoom && (
            <button
              type="button"
              data-testid="open-screening-room-home"
              onClick={() => {
                audio.playPaperTap(calm);
                onOpenScreeningRoom();
              }}
              className="dw-btn dw-btn-berry min-h-[40px] py-1.5 px-3.5 text-sm"
            >
              <Pic name="play" size={16} />
              <span>Movie Screening Room</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {scenes.map(scene => {
            const isEditingScene = organizeShelf && editingItemId === `s:${scene.id}`;
            return (
              <div
                key={scene.id}
                style={{ backgroundColor: sceneColor(scene.type) }}
                className="dw-paper-card flex flex-col gap-2.5 text-left p-4"
              >
                <button
                  type="button"
                  onClick={() => openScene(scene)}
                  className="flex items-center gap-3.5 text-left bg-transparent border-0 p-0 cursor-pointer w-full"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fffaf0] border-2 border-[#2b2a33]/18 shadow-[2px_2px_0_rgba(58,36,14,0.22)]">
                    <Pic name={sceneIcon(scene.type)} size={28} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="dw-head text-base font-bold text-[#2b2a33] truncate">
                      {scene.name}
                    </div>
                    <div className="text-xs text-[#5d5560] font-sans font-normal mt-0.5">
                      {sceneLabel(scene.type)}
                      {scene.starter ? ' · Starter sample' : ' · Saved by you'}
                    </div>
                  </div>
                  <span className="dw-brad" aria-hidden="true" />
                </button>

                {organizeShelf && (
                  <div className="pt-2 border-t border-dashed border-[#2b2a33]/18">
                    {isEditingScene ? (
                      <form
                        onSubmit={e => {
                          e.preventDefault();
                          const trimmed = editingDraft.trim();
                          if (trimmed) onRenameScene?.(scene.id, trimmed);
                          setEditingItemId(null);
                        }}
                        className="flex items-center gap-1.5"
                      >
                        <input
                          type="text"
                          value={editingDraft}
                          maxLength={32}
                          aria-label="Rename story or song"
                          onChange={e => setEditingDraft(e.target.value)}
                          className="min-w-0 flex-1 rounded-md border border-[#2b2a33]/30 bg-[#fffaf0] px-2 py-1 text-xs font-bold text-[#2b2a33]"
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="rounded-md bg-[#3f9b5f] text-[#fffaf0] px-2.5 py-1 text-[11px] font-bold border-0"
                        >
                          Save
                        </button>
                      </form>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItemId(`s:${scene.id}`);
                            setEditingDraft(scene.name);
                          }}
                          className="rounded-md border border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-1 text-[11px] font-bold text-[#2b2a33]"
                        >
                          Rename
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            audio.playPaperTap(calm);
                            onDuplicateScene?.(scene.id);
                          }}
                          className="rounded-md border border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-1 text-[11px] font-bold text-[#2b2a33]"
                        >
                          Copy
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            audio.playPaperTap(calm);
                            onDeleteScene?.(scene.id);
                          }}
                          className="rounded-md border border-[#e2574c]/35 bg-[#ffebe8] px-2 py-1 text-[11px] font-bold text-[#a33d2e] ml-auto"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
