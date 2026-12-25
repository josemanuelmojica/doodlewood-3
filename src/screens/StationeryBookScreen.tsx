import React, { useMemo, useRef, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { VoiceoverRecorderBar } from '../components/VoiceoverRecorderBar';
import { DIORAMA_PROP_CATALOG, propTemplatePreviewUri } from '../core/dioramaEngine';
import { audio } from '../core/music';
import { STATIONERY_TEMPLATES, type StationeryTemplateSpec } from '../core/textures';
import { PAPER_STAMPS } from '../data/cutouts';
import { Pic } from '../data/icons';
import { useUndoHistory } from '../hooks/useUndoHistory';
import { makeHexId } from '../storage';
import type {
  Creation,
  CustomAsset,
  Scene,
  StationeryBookData,
  StationeryPage,
  StationeryTemplateId,
} from '../types';

interface StationeryBookScreenProps {
  creations: Creation[];
  customAssets: CustomAsset[];
  initialScene?: Scene | null;
  initialTemplateId?: StationeryTemplateId;
  initialTitle?: string;
  allowMicrophone?: boolean;
  activeProfileId?: string;
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onSaveScene: (name: string, type: 'book', data: Record<string, unknown>) => void;
  onOpenExportBook: (title: string, book: StationeryBookData) => void;
  onOpenPrintBook?: (title: string, book: StationeryBookData) => void;
  onVoiceoverRecorded?: () => void;
}

function getStationerySurfaceStyle(tpl: StationeryTemplateSpec): React.CSSProperties {
  if (tpl.motif === 'ruled') {
    return {
      backgroundColor: tpl.paperBg,
      backgroundImage:
        'linear-gradient(90deg, transparent 52px, rgba(226,87,76,0.45) 52px, rgba(226,87,76,0.45) 54px, transparent 54px), repeating-linear-gradient(180deg, transparent 0px, transparent 31px, rgba(61,143,214,0.24) 31px, rgba(61,143,214,0.24) 32.5px)',
    };
  }
  if (tpl.motif === 'grid') {
    return {
      backgroundColor: tpl.paperBg,
      backgroundImage:
        'linear-gradient(rgba(47,114,168,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(47,114,168,0.16) 1px, transparent 1px)',
      backgroundSize: '24px 24px',
    };
  }
  if (tpl.motif === 'stars') {
    return {
      backgroundColor: tpl.paperBg,
      backgroundImage:
        'radial-gradient(circle at 14% 18%, rgba(244,182,63,0.45) 2px, transparent 3px), radial-gradient(circle at 86% 24%, rgba(255,250,240,0.45) 1.5px, transparent 2.5px), radial-gradient(circle at 76% 82%, rgba(244,182,63,0.42) 2px, transparent 3px), radial-gradient(circle at 22% 78%, rgba(255,250,240,0.38) 1.5px, transparent 2.5px)',
    };
  }
  if (tpl.motif === 'gingham') {
    return {
      backgroundColor: tpl.paperBg,
      backgroundImage:
        'linear-gradient(90deg, rgba(240,124,56,0.08) 50%, transparent 50%), linear-gradient(rgba(240,124,56,0.08) 50%, transparent 50%)',
      backgroundSize: '28px 28px',
    };
  }
  if (tpl.motif === 'corrugated') {
    return {
      backgroundColor: tpl.paperBg,
      backgroundImage:
        'repeating-linear-gradient(90deg, rgba(122,82,42,0.1) 0px, rgba(122,82,42,0.1) 5px, transparent 5px, transparent 12px)',
    };
  }
  if (tpl.motif === 'pressed_floral') {
    return {
      backgroundColor: tpl.paperBg,
      backgroundImage:
        'radial-gradient(rgba(217,122,108,0.14) 1.4px, transparent 1.5px)',
      backgroundSize: '26px 26px',
    };
  }
  return {
    backgroundColor: tpl.paperBg,
    backgroundImage:
      'radial-gradient(rgba(43,42,51,0.08) 1.2px, transparent 1.3px)',
    backgroundSize: '22px 22px',
  };
}

export function StationeryBookScreen({
  creations,
  customAssets,
  initialScene,
  initialTemplateId,
  initialTitle,
  allowMicrophone = true,
  activeProfileId,
  calm,
  onToggleCalm,
  onHome,
  onSaveScene,
  onOpenExportBook,
  onOpenPrintBook,
  onVoiceoverRecorded,
}: StationeryBookScreenProps) {
  const initialData =
    initialScene && initialScene.type === 'book'
      ? (initialScene.data as unknown as StationeryBookData)
      : null;

  const [templateId, setTemplateId] = useState<StationeryTemplateId>(
    initialTemplateId ?? initialData?.templateId ?? 'field_journal'
  );
  const [title, setTitle] = useState(
    initialTitle ?? initialScene?.name ?? 'My Meadow Field Journal'
  );
  const [subtitle, setSubtitle] = useState(
    initialData?.subtitle ?? 'A handmade cut-paper stationery story'
  );
  const pagesHistory = useUndoHistory<StationeryPage[]>(() =>
    initialData?.pages?.length
      ? initialData.pages
      : [
          {
            id: 'pg-1',
            heading: 'Chapter 1: Opening the Craft Box',
            caption:
              'On a sunlit craft table, Mossy Frog packed a paper crown, two googly eyes, and a folded map.',
            stickers: [
              {
                id: 'st-1',
                src: creations[0]?.cutout_url ?? PAPER_STAMPS[0].dataUri,
                label: creations[0]?.name ?? 'Mossy Frog',
                x: 50,
                y: 52,
                scale: 1,
                rotation: -3,
              },
            ],
          },
          {
            id: 'pg-2',
            heading: 'Chapter 2: The Paper Lantern Trail',
            caption:
              'Pip the Owl glued pressed leaves along the margin and taped tiny stars across the sky.',
            stickers: [
              {
                id: 'st-2',
                src: creations[1]?.cutout_url ?? PAPER_STAMPS[11].dataUri,
                label: creations[1]?.name ?? 'Pip the Owl',
                x: 52,
                y: 54,
                scale: 1,
                rotation: 2,
              },
            ],
          },
        ]
  );
  const pages = pagesHistory.state;
  const setPages = pagesHistory.setWithHistory;
  const setPagesSilent = pagesHistory.setSilent;

  const [pageIdx, setPageIdx] = useState(0);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const pageRef = useRef<HTMLDivElement | null>(null);

  const activeTemplate = useMemo(
    () => STATIONERY_TEMPLATES.find(t => t.id === templateId) ?? STATIONERY_TEMPLATES[0],
    [templateId]
  );

  const safePageIdx = Math.min(pageIdx, Math.max(0, pages.length - 1));
  const currentPage = pages[safePageIdx] ?? pages[0];

  function updateCurrentPage(patch: Partial<StationeryPage>, silent = false) {
    const updater = (prev: StationeryPage[]) =>
      prev.map((p, idx) => (idx === safePageIdx ? { ...p, ...patch } : p));
    if (silent) {
      setPagesSilent(updater);
    } else {
      setPages(updater);
    }
  }

  function addPage() {
    if (pages.length >= 16) return;
    audio.playPaperTap(calm);
    const next: StationeryPage = {
      id: makeHexId(),
      heading: `Chapter ${pages.length + 1}: New Paper Page`,
      caption: 'Write your story note or paste cut-paper characters and stamps here.',
      stickers: [],
    };
    setPages(prev => [...prev, next]);
    setPageIdx(pages.length);
  }

  function addStickerToPage(src: string, label: string) {
    audio.playPaperTap(calm);
    const nextSticker = {
      id: makeHexId(),
      src,
      label,
      x: 28 + ((currentPage.stickers.length * 19) % 48),
      y: 38 + ((currentPage.stickers.length * 17) % 34),
      scale: 1,
      rotation: ((currentPage.stickers.length % 5) - 2) * 4,
    };
    updateCurrentPage({ stickers: [...currentPage.stickers, nextSticker] });
  }

  function handlePagePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!draggingId || !pageRef.current) return;
    const rect = pageRef.current.getBoundingClientRect();
    const x = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(16, Math.min(86, ((e.clientY - rect.top) / rect.height) * 100));
    updateCurrentPage(
      {
        stickers: currentPage.stickers.map(s => (s.id === draggingId ? { ...s, x, y } : s)),
      },
      true
    );
  }

  function buildBookPayload(): StationeryBookData {
    return {
      type: 'book',
      templateId,
      subtitle,
      coverCharacterUrl: pages[0]?.stickers[0]?.src,
      pages,
    };
  }

  function saveBook() {
    onSaveScene(
      title.trim() || 'My Stationery Book',
      'book',
      buildBookPayload() as unknown as Record<string, unknown>
    );
    setSavedNotice(true);
    audio.playTone(587.33, 'chime', 0.24);
    window.setTimeout(() => setSavedNotice(false), 1800);
  }

  return (
    <main className="dw-desk-shell" data-testid="stationery-books-screen">
      <TopBar
        title="Stationery Books"
        icon="book"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="books-undo-btn"
              disabled={!pagesHistory.canUndo}
              onClick={() => {
                audio.playPaperTap(calm);
                pagesHistory.undo();
              }}
              aria-label="Undo book change"
              className="dw-btn min-h-[38px] py-1 px-2.5 text-xs"
            >
              <Pic name="undo" size={16} />
              <span>Undo</span>
            </button>
            <button
              type="button"
              data-testid="books-redo-btn"
              disabled={!pagesHistory.canRedo}
              onClick={() => {
                audio.playPaperTap(calm);
                pagesHistory.redo();
              }}
              aria-label="Redo book change"
              className="dw-btn min-h-[38px] py-1 px-2.5 text-xs"
            >
              <span>Redo</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenExportBook(title, buildBookPayload())}
              className="dw-btn dw-btn-sun"
            >
              <Pic name="export" size={18} />
              <span>Export Book</span>
            </button>
            <button
              type="button"
              data-testid="books-open-print-studio"
              onClick={() => {
                if (onOpenPrintBook) {
                  onOpenPrintBook(title, buildBookPayload());
                } else {
                  window.print();
                }
              }}
              className="dw-btn"
            >
              <Pic name="print" size={18} />
              <span>Print Zine</span>
            </button>
            <button
              type="button"
              data-testid="save-stationery-book"
              onClick={saveBook}
              className="dw-btn dw-btn-leaf"
            >
              <Pic name="save" size={18} />
              <span>{savedNotice ? 'Saved!' : 'Save Book'}</span>
            </button>
          </div>
        }
      />

      {/* 8 Pre-Designed Stationery Paper Templates Strip */}
      <section className="mb-6 dw-dotted-sheet p-4 no-print">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-3">
          <h2 className="m-0 text-lg font-bold text-[#2b2a33]">
            Choose a Pre-Designed Stationery Paper Style (8 Templates)
          </h2>
          <span className="text-xs text-[#5d5560]">
            Every template changes paper weave, borders, corners, and binding live.
          </span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          {STATIONERY_TEMPLATES.map(tpl => (
            <button
              key={tpl.id}
              type="button"
              data-testid={`tpl-${tpl.id}`}
              onClick={() => {
                setTemplateId(tpl.id);
                audio.playPaperTap(calm);
              }}
              style={{ backgroundColor: tpl.paperBg, borderColor: tpl.borderColor }}
              className={`rounded-xl border-2 p-2.5 text-left transition-transform hover:-translate-y-0.5 ${
                templateId === tpl.id ? 'ring-3 ring-[#3f9b5f] scale-[1.02]' : ''
              }`}
            >
              <div
                className="h-2.5 w-full rounded-sm mb-2"
                style={{ backgroundColor: tpl.accentColor }}
              />
              <div
                className="text-xs font-bold leading-snug"
                style={{ color: tpl.inkColor }}
              >
                {tpl.title}
              </div>
              <div
                className="mt-1 text-[10px] opacity-80"
                style={{ color: tpl.softInkColor }}
              >
                {tpl.binding.replace('_', ' ')}
              </div>
            </button>
          ))}
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Interactive Pre-Designed Stationery Book Spread */}
        <section className="lg:col-span-8">
          <div
            className="relative rounded-2xl border-4 shadow-[6px_10px_0_rgba(58,36,14,0.35)] overflow-hidden"
            style={{
              ...getStationerySurfaceStyle(activeTemplate),
              borderColor: activeTemplate.borderColor,
              color: activeTemplate.inkColor,
            }}
          >
            {/* Physical Binding Header */}
            {activeTemplate.binding === 'spiral' && (
              <div className="dw-spiral-strip" aria-hidden="true" />
            )}
            {activeTemplate.binding === 'brass_brads' && (
              <div className="flex items-center justify-around py-2 px-8 border-b border-dashed border-current/25">
                <span className="dw-brad" />
                <span className="dw-brad" />
                <span className="dw-brad" />
                <span className="dw-brad" />
              </div>
            )}
            {activeTemplate.binding === 'tape_spine' && (
              <div
                aria-hidden="true"
                className="h-3.5 w-full opacity-85"
                style={{
                  background: `repeating-linear-gradient(45deg, ${activeTemplate.accentColor} 0px, ${activeTemplate.accentColor} 12px, #fffaf0 12px, #fffaf0 24px)`,
                }}
              />
            )}
            {activeTemplate.binding === 'stitched' && (
              <div className="px-6 pt-3">
                <div className="border-t-2 border-dashed opacity-45" style={{ borderColor: activeTemplate.borderColor }} />
              </div>
            )}

            <div className="p-6 sm:p-8">
              {/* Stationery Book Header Frame */}
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b-2 border-dashed" style={{ borderColor: `${activeTemplate.borderColor}66` }}>
                <div className="flex-1 min-w-[240px]">
                  <div className="text-xs font-bold uppercase tracking-wider opacity-75">
                    {activeTemplate.title} · Page {pageIdx + 1} of {pages.length}
                  </div>
                  <input
                    type="text"
                    aria-label="Book title"
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    className="dw-head mt-0.5 w-full bg-transparent border-0 p-0 text-2xl font-bold focus:outline-none"
                    style={{ color: activeTemplate.inkColor }}
                  />
                </div>
                <input
                  type="text"
                  aria-label="Book subtitle"
                  value={subtitle}
                  onChange={e => setSubtitle(e.target.value)}
                  className="bg-transparent border-0 p-0 text-xs font-medium opacity-80 text-right w-56 focus:outline-none"
                  style={{ color: activeTemplate.softInkColor }}
                />
              </div>

              {/* Interactive Cut-Paper Illustration Frame with Taped Corners */}
              <div
                ref={pageRef}
                onPointerMove={handlePagePointerMove}
                onPointerUp={() => setDraggingId(null)}
                onPointerLeave={() => setDraggingId(null)}
                className="relative my-5 h-72 sm:h-80 rounded-xl border-2 border-dashed overflow-hidden select-none touch-none"
                style={{
                  borderColor: `${activeTemplate.borderColor}88`,
                  backgroundColor:
                    activeTemplate.id === 'starlight_scrapbook'
                      ? 'rgba(255,250,240,0.08)'
                      : 'rgba(255,250,240,0.52)',
                }}
              >
                <span
                  className="dw-tape-corner"
                  style={{ top: '8px', left: '-14px', transform: 'rotate(-28deg)' }}
                  aria-hidden="true"
                />
                <span
                  className="dw-tape-corner"
                  style={{ bottom: '8px', right: '-14px', transform: 'rotate(-24deg)' }}
                  aria-hidden="true"
                />

                {currentPage.stickers.length === 0 && (
                  <div className="flex h-full items-center justify-center text-sm opacity-65 px-6 text-center">
                    Tap any textured character or paper stamp on the right to paste it onto this stationery page. Drag to move, double-tap to remove.
                  </div>
                )}

                {currentPage.stickers.map(st => (
                  <div
                    key={st.id}
                    role="button"
                    tabIndex={0}
                    title="Drag to move, double-tap to remove"
                    onPointerDown={e => {
                      e.stopPropagation();
                      setDraggingId(st.id);
                    }}
                    onDoubleClick={() =>
                      updateCurrentPage({
                        stickers: currentPage.stickers.filter(item => item.id !== st.id),
                      })
                    }
                    style={{
                      left: `${st.x}%`,
                      top: `${st.y}%`,
                      transform: `translate(-50%, -50%) rotate(${st.rotation}deg) scale(${st.scale})`,
                    }}
                    className="absolute h-32 w-32 cursor-grab active:cursor-grabbing"
                  >
                    <img
                      src={st.src}
                      alt={st.label}
                      draggable={false}
                      className="h-full w-full object-contain drop-shadow-[3px_5px_0_rgba(43,42,51,0.34)]"
                    />
                  </div>
                ))}
              </div>

              {/* Page Heading & Story Writing Area */}
              <input
                type="text"
                aria-label="Page chapter heading"
                value={currentPage.heading}
                onChange={e => updateCurrentPage({ heading: e.target.value })}
                className="dw-head w-full bg-transparent border-0 border-b border-current/20 pb-1 text-xl font-bold focus:outline-none"
                style={{ color: activeTemplate.inkColor }}
              />
              <textarea
                aria-label="Page story text"
                rows={3}
                value={currentPage.caption}
                onChange={e => updateCurrentPage({ caption: e.target.value })}
                className="mt-2.5 w-full resize-none bg-transparent border-0 p-0 text-base leading-relaxed focus:outline-none"
                style={{ color: activeTemplate.inkColor }}
              />

              <div className="mt-3 no-print">
                <VoiceoverRecorderBar
                  mediaId={currentPage.voiceoverMediaId}
                  label={`Read-Aloud Narration (Page ${pageIdx + 1})`}
                  allowMicrophone={allowMicrophone}
                  ownerProfileId={activeProfileId}
                  linkedEntityId={currentPage.id}
                  compact
                  onChangeMediaId={nextId => updateCurrentPage({ voiceoverMediaId: nextId })}
                  onRecorded={onVoiceoverRecorded}
                />
              </div>
            </div>
          </div>

          {/* Page Navigation Strip */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 no-print">
            <div className="flex flex-wrap items-center gap-2">
              {pages.map((pg, idx) => (
                <button
                  key={pg.id}
                  type="button"
                  onClick={() => {
                    setPageIdx(idx);
                    audio.playPaperTap(calm);
                  }}
                  className={`dw-btn min-h-[38px] py-1 px-3 text-xs tabular-nums ${
                    idx === pageIdx ? 'dw-btn-sky' : ''
                  }`}
                >
                  Page {idx + 1}
                </button>
              ))}
              <button
                type="button"
                onClick={addPage}
                className="dw-btn dw-btn-leaf min-h-[38px] py-1 px-3 text-xs"
              >
                <Pic name="plus" size={14} />
                <span>Add Page</span>
              </button>
            </div>
            {pages.length > 1 && (
              <button
                type="button"
                onClick={() => {
                  const next = pages.filter((_, idx) => idx !== pageIdx);
                  setPages(next);
                  setPageIdx(Math.max(0, pageIdx - 1));
                }}
                className="dw-btn min-h-[38px] py-1 px-3 text-xs"
              >
                Remove Page
              </button>
            )}
          </div>
        </section>

        {/* RIGHT: Cut-Paper Cast, Stamps & Uploaded Parts Tray */}
        <aside className="lg:col-span-4 dw-dotted-sheet p-4 space-y-4 no-print">
          <div>
            <h3 className="m-0 mb-2 text-base font-bold text-[#2b2a33]">
              Paste Characters from Your Shelf
            </h3>
            <div className="grid grid-cols-3 gap-2">
              {creations
                .filter(c => c.kind !== 'world')
                .slice(0, 9)
                .map(c => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => addStickerToPage(c.cutout_url, c.name)}
                    className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-1.5 text-center hover:bg-[#ffe9c4]"
                  >
                    <img
                      src={c.cutout_url}
                      alt={c.name}
                      className="h-14 w-full object-contain"
                    />
                    <div className="mt-1 truncate text-[11px] font-bold text-[#2b2a33]">
                      {c.name}
                    </div>
                  </button>
                ))}
            </div>
          </div>

          <div>
            <h3 className="m-0 mb-2 text-base font-bold text-[#2b2a33]">
              Felt &amp; Cardboard Props ({DIORAMA_PROP_CATALOG.length})
            </h3>
            <div className="grid grid-cols-4 gap-1.5 max-h-44 overflow-y-auto pr-1">
              {DIORAMA_PROP_CATALOG.map(prop => (
                <button
                  key={prop.kind}
                  type="button"
                  data-testid={`book-prop-${prop.kind}`}
                  title={`Paste ${prop.label}`}
                  onClick={() => addStickerToPage(propTemplatePreviewUri(prop.kind), prop.label)}
                  className="rounded-lg border border-[#2b2a33]/15 bg-[#fffaf0] p-1 hover:bg-[#ffe9c4]"
                >
                  <img
                    src={propTemplatePreviewUri(prop.kind)}
                    alt={prop.label}
                    className="h-10 w-10 mx-auto object-contain"
                  />
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="m-0 mb-2 text-base font-bold text-[#2b2a33]">
              Cut-Paper Stationery Stamps
            </h3>
            <div className="grid grid-cols-4 gap-1.5">
              {PAPER_STAMPS.map(st => (
                <button
                  key={st.id}
                  type="button"
                  title={`Paste ${st.label}`}
                  onClick={() => addStickerToPage(st.dataUri, st.label)}
                  className="rounded-lg border border-[#2b2a33]/15 bg-[#fffaf0] p-1.5 hover:bg-[#d6f0c2]"
                >
                  <img
                    src={st.dataUri}
                    alt={st.label}
                    className="h-9 w-9 mx-auto object-contain"
                  />
                </button>
              ))}
            </div>
          </div>

          {customAssets.length > 0 && (
            <div>
              <h3 className="m-0 mb-2 text-base font-bold text-[#2b2a33]">
                Your Uploaded Parts
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {customAssets.map(a => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => addStickerToPage(a.dataUrl, a.name)}
                    className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-1.5"
                  >
                    <img src={a.dataUrl} alt={a.name} className="h-12 w-full object-contain" />
                    <div className="truncate text-[10px] font-bold text-[#2b2a33]">{a.name}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </main>
  );
}
