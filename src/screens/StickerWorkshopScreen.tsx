import React, { useMemo, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { audio } from '../core/music';
import {
  DEFAULT_STICKER_SPEC,
  STICKER_EMBLEMS,
  STICKER_PALETTES,
  STICKER_SHAPES,
  buildPrintableStickerSheetHtml,
  stickerToDataUri,
  type StickerSpec,
} from '../core/stickerEngine';
import { Pic } from '../data/icons';
import { makeHexId } from '../storage';
import type { CustomAsset } from '../types';

interface StickerWorkshopScreenProps {
  customAssets: CustomAsset[];
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onAddCustomAsset: (asset: CustomAsset) => void;
  onDeleteCustomAsset?: (id: string) => void;
  onOpenBooks: () => void;
  onStickerPressed?: () => void;
  onAnnounce?: (text: string) => void;
}

export function StickerWorkshopScreen({
  customAssets,
  calm,
  onToggleCalm,
  onHome,
  onAddCustomAsset,
  onDeleteCustomAsset,
  onOpenBooks,
  onStickerPressed,
  onAnnounce,
}: StickerWorkshopScreenProps) {
  const [spec, setSpec] = useState<StickerSpec>(DEFAULT_STICKER_SPEC);
  const [recentSpecs, setRecentSpecs] = useState<StickerSpec[]>([]);
  const [pressPulse, setPressPulse] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const previewUri = useMemo(() => stickerToDataUri(spec), [spec]);

  const savedStickers = useMemo(
    () => customAssets.filter(a => a.category === 'prop' || a.category === 'character').slice(0, 12),
    [customAssets]
  );

  function updateSpec(patch: Partial<StickerSpec>) {
    audio.playPaperTap(calm);
    setSpec(prev => ({ ...prev, ...patch }));
    setStatusNote(null);
  }

  function handleRandomize() {
    audio.playPaperTap(calm);
    const shape = STICKER_SHAPES[Math.floor(Math.random() * STICKER_SHAPES.length)];
    const emblem = STICKER_EMBLEMS[Math.floor(Math.random() * STICKER_EMBLEMS.length)];
    const pal = STICKER_PALETTES[Math.floor(Math.random() * STICKER_PALETTES.length)];
    const labels = ['HANDMADE', 'CRAFT CLUB', 'STAR MAKER', 'STORY SEAL', 'WOODLAND', 'POST MAIL'];
    const label = labels[Math.floor(Math.random() * labels.length)];
    setSpec({
      shape: shape.id,
      emblem: emblem.id,
      label,
      paperHex: pal.paperHex,
      inkHex: pal.inkHex,
      accentHex: pal.accentHex,
      material: pal.material,
      stitched: Math.random() > 0.25,
      foilSheen: Math.random() > 0.55,
      deckleEdge: Math.random() > 0.5,
    });
    setStatusNote(null);
  }

  function handlePressAndSave() {
    audio.playPaperTap(calm);
    if (!calm) {
      setPressPulse(true);
      window.setTimeout(() => setPressPulse(false), 220);
    }
    const emblemLabel = STICKER_EMBLEMS.find(e => e.id === spec.emblem)?.label ?? 'Sticker';
    const displayName = spec.label.trim() ? `${spec.label.trim()} Sticker` : `${emblemLabel} Sticker`;
    const asset: CustomAsset = {
      id: `stk-${makeHexId()}`,
      name: displayName,
      category: 'prop',
      material: spec.material,
      dataUrl: previewUri,
      createdAt: Date.now(),
    };
    onAddCustomAsset(asset);
    setRecentSpecs(prev => [spec, ...prev].slice(0, 12));
    onStickerPressed?.();
    setStatusNote(`Pressed "${displayName}" into your Studio Stickers tray (ready for Books and Craft Box).`);
    onAnnounce?.(`Saved ${displayName} to your studio stickers.`);
  }

  function handlePrintCutSheet() {
    audio.playPaperTap(calm);
    const sheetSpecs = recentSpecs.length > 0 ? [spec, ...recentSpecs] : [spec];
    const html = buildPrintableStickerSheetHtml(sheetSpecs, 'Doodlewood Handmade Sticker Cut-Sheet');
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'doodlewood-sticker-sheet.html';
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusNote('Downloaded printable 12-up Sticker Cut-Sheet HTML.');
  }

  return (
    <main className="dw-desk-shell" data-testid="sticker-workshop-screen">
      <TopBar
        title="Sticker & Stamp Workshop"
        icon="sticker"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <button
            type="button"
            data-testid="print-sticker-sheet"
            onClick={handlePrintCutSheet}
            className="dw-btn text-xs sm:text-sm"
          >
            <Pic name="print" size={16} />
            <span>Print Sticker Sheet</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Live Stamp Press Mat + Saved Sticker Tray */}
        <section className="lg:col-span-6 space-y-4">
          <div className="dw-dotted-sheet p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-[#7a5210]">Handmade Paper Press</div>
                <h2 className="m-0 dw-head text-xl sm:text-2xl font-bold text-[#2b2a33]">
                  Design Your Cut-Paper Sticker
                </h2>
              </div>
              <button
                type="button"
                data-testid="sticker-surprise"
                onClick={handleRandomize}
                className="dw-btn text-xs"
              >
                <Pic name="dice" size={15} />
                <span>Surprise Mix</span>
              </button>
            </div>

            <div
              className="relative rounded-2xl border-2 border-[#2b2a33]/20 overflow-hidden flex items-center justify-center p-6 min-h-[290px]"
              style={{
                backgroundColor: '#f7efd9',
                backgroundImage: 'radial-gradient(rgba(122,82,16,0.16) 1.5px, transparent 1.5px)',
                backgroundSize: '18px 18px',
              }}
            >
              <img
                src={previewUri}
                alt={`Handmade ${spec.shape} sticker with ${spec.emblem} emblem`}
                className="w-[220px] h-[220px] sm:w-[244px] sm:h-[244px] object-contain transition-transform duration-200 select-none"
                style={{
                  transform: pressPulse ? 'scale(0.92)' : 'scale(1)',
                }}
              />
            </div>

            {/* Caption + Tactile Finish Toggles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-[#5d5560]">Stamp Caption (optional)</span>
                <input
                  type="text"
                  maxLength={18}
                  value={spec.label}
                  data-testid="sticker-caption-input"
                  onChange={e => setSpec(prev => ({ ...prev, label: e.target.value }))}
                  placeholder="WOODLAND CLUB"
                  className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33] focus:outline-none focus:border-[#3f9b5f]"
                />
              </label>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  data-testid="sticker-toggle-stitched"
                  onClick={() => updateSpec({ stitched: !spec.stitched })}
                  className={`px-3 py-2 rounded-xl border-2 text-xs font-bold transition-colors ${
                    spec.stitched
                      ? 'bg-[#e9f8df] border-[#3f9b5f] text-[#1f5032]'
                      : 'bg-[#fffaf0] border-[#2b2a33]/15 text-[#5d5560]'
                  }`}
                >
                  Stitched Rim
                </button>
                <button
                  type="button"
                  data-testid="sticker-toggle-foil"
                  onClick={() => updateSpec({ foilSheen: !spec.foilSheen })}
                  className={`px-3 py-2 rounded-xl border-2 text-xs font-bold transition-colors ${
                    spec.foilSheen
                      ? 'bg-[#fff3d6] border-[#c88a2e] text-[#7a5210]'
                      : 'bg-[#fffaf0] border-[#2b2a33]/15 text-[#5d5560]'
                  }`}
                >
                  Gold Foil Sheen
                </button>
                <button
                  type="button"
                  data-testid="sticker-toggle-deckle"
                  onClick={() => updateSpec({ deckleEdge: !spec.deckleEdge })}
                  className={`px-3 py-2 rounded-xl border-2 text-xs font-bold transition-colors ${
                    spec.deckleEdge
                      ? 'bg-[#f4e4d6] border-[#a35c36] text-[#5e2f16]'
                      : 'bg-[#fffaf0] border-[#2b2a33]/15 text-[#5d5560]'
                  }`}
                >
                  Torn Deckle
                </button>
              </div>
            </div>

            <div className="pt-2 border-t border-[#2b2a33]/12 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                data-testid="save-custom-sticker"
                onClick={handlePressAndSave}
                className="dw-btn dw-btn-leaf text-sm"
              >
                <Pic name="stamp" size={16} />
                <span>Press &amp; Save Sticker</span>
              </button>
              <button
                type="button"
                data-testid="sticker-open-books"
                onClick={onOpenBooks}
                className="dw-btn dw-btn-sun text-sm"
              >
                <Pic name="book" size={16} />
                <span>Use in Stationery Books</span>
              </button>
            </div>

            {statusNote && (
              <div
                data-testid="sticker-status"
                className="rounded-xl border border-[#3f9b5f] bg-[#e9f8df] px-3.5 py-2 text-sm font-bold text-[#1f5032]"
              >
                {statusNote}
              </div>
            )}
          </div>

          {/* Saved Stickers Tray */}
          <div className="dw-dotted-sheet p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="m-0 dw-head text-lg font-bold text-[#2b2a33]">
                My Pressed Stickers ({savedStickers.length})
              </h3>
              <span className="text-xs font-medium text-[#5d5560]">
                Ready in Books, Diorama, Stage &amp; Sketch
              </span>
            </div>
            {savedStickers.length === 0 ? (
              <p className="m-0 text-sm text-[#5d5560]">
                Press your first handmade sticker above to collect it here and use it across Books, Diorama Studio, Story Stage, Sketch Pad, and Flip Book.
              </p>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5" data-testid="saved-stickers-tray">
                {savedStickers.map(item => (
                  <div
                    key={item.id}
                    className="relative rounded-xl border border-[#2b2a33]/15 bg-[#fffaf0] p-2 text-center"
                  >
                    {onDeleteCustomAsset && (
                      <button
                        type="button"
                        aria-label={`Delete sticker ${item.name}`}
                        data-testid={`delete-sticker-${item.id}`}
                        onClick={() => {
                          audio.playPaperTap(calm);
                          onDeleteCustomAsset(item.id);
                        }}
                        className="absolute top-1 right-1 flex h-6 w-6 items-center justify-center rounded-full border border-[#e2574c]/35 bg-white text-[10px] font-bold text-[#c83f35] hover:bg-[#ffd9d2]"
                      >
                        x
                      </button>
                    )}
                    <img
                      src={item.dataUrl}
                      alt={item.name}
                      className="w-16 h-16 mx-auto object-contain"
                    />
                    <div className="mt-1 text-[11px] font-bold text-[#2b2a33] truncate">{item.name}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT: Shape Cutter, Emblem Stamps, & Ink/Paper Swatches */}
        <aside className="lg:col-span-6 space-y-4">
          <section className="dw-dotted-sheet p-5 space-y-3">
            <h3 className="m-0 dw-head text-lg font-bold text-[#2b2a33]">1. Die-Cut Paper Shape (6)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {STICKER_SHAPES.map(shape => {
                const active = spec.shape === shape.id;
                return (
                  <button
                    key={shape.id}
                    type="button"
                    data-testid={`sticker-shape-${shape.id}`}
                    onClick={() => updateSpec({ shape: shape.id })}
                    className={`rounded-xl border-2 px-3 py-2.5 text-left transition-colors ${
                      active
                        ? 'bg-[#e9f8df] border-[#3f9b5f]'
                        : 'bg-[#fffaf0] border-[#2b2a33]/15 hover:border-[#2b2a33]/35'
                    }`}
                  >
                    <div className="font-bold text-xs sm:text-sm text-[#2b2a33]">{shape.label}</div>
                    <div className="text-[11px] text-[#5d5560] leading-tight mt-0.5">{shape.hint}</div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="dw-dotted-sheet p-5 space-y-3">
            <h3 className="m-0 dw-head text-lg font-bold text-[#2b2a33]">2. Rubber Stamp Emblem (10)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {STICKER_EMBLEMS.map(emblem => {
                const active = spec.emblem === emblem.id;
                return (
                  <button
                    key={emblem.id}
                    type="button"
                    data-testid={`sticker-emblem-${emblem.id}`}
                    onClick={() => updateSpec({ emblem: emblem.id })}
                    className={`rounded-xl border-2 px-2.5 py-2 text-center text-xs font-bold transition-colors ${
                      active
                        ? 'bg-[#fff3d6] border-[#c88a2e] text-[#7a5210]'
                        : 'bg-[#fffaf0] border-[#2b2a33]/15 text-[#2b2a33] hover:border-[#2b2a33]/35'
                    }`}
                  >
                    {emblem.label}
                  </button>
                );
              })}
            </div>
          </section>

          <section className="dw-dotted-sheet p-5 space-y-3">
            <h3 className="m-0 dw-head text-lg font-bold text-[#2b2a33]">3. Paper &amp; Ink Stock (8)</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {STICKER_PALETTES.map(pal => {
                const active = spec.paperHex === pal.paperHex && spec.inkHex === pal.inkHex;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    data-testid={`sticker-palette-${pal.id}`}
                    onClick={() =>
                      updateSpec({
                        paperHex: pal.paperHex,
                        inkHex: pal.inkHex,
                        accentHex: pal.accentHex,
                        material: pal.material,
                      })
                    }
                    className={`rounded-xl border-2 p-2.5 text-left transition-colors ${
                      active
                        ? 'bg-[#e9f8df] border-[#3f9b5f]'
                        : 'bg-[#fffaf0] border-[#2b2a33]/15 hover:border-[#2b2a33]/35'
                    }`}
                  >
                    <div className="flex items-center gap-1 mb-1.5">
                      <span
                        className="h-5 w-5 rounded-full border border-[#2b2a33]/30"
                        style={{ backgroundColor: pal.paperHex }}
                      />
                      <span
                        className="h-5 w-5 rounded-full border border-[#2b2a33]/30"
                        style={{ backgroundColor: pal.inkHex }}
                      />
                      <span
                        className="h-4 w-4 rounded-full border border-[#2b2a33]/30"
                        style={{ backgroundColor: pal.accentHex }}
                      />
                    </div>
                    <div className="font-bold text-xs text-[#2b2a33] leading-tight">{pal.label}</div>
                  </button>
                );
              })}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
