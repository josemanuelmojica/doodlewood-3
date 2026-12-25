import React from 'react';
import {
  CRAFT_PART_SLOTS,
  PART_COLOR_SWATCHES,
  renderPartThumbnailUri,
} from '../core/craftEngine';
import type { CraftPartSlot, CraftPartTransform, CraftRecipe } from '../types';

interface PluckedPartsTrayProps {
  recipe: CraftRecipe;
  selectedSlot: CraftPartSlot | null;
  onSelectSlot: (slot: CraftPartSlot | null) => void;
  onPluckSlot: (slot: CraftPartSlot) => void;
  onSnapBackSlot: (slot: CraftPartSlot) => void;
  onSwapSlotStyle: (slot: CraftPartSlot, delta: 1 | -1) => void;
  onNudgePart: (slot: CraftPartSlot, patch: Partial<CraftPartTransform>) => void;
  onResetPartTransform: (slot: CraftPartSlot) => void;
  onSetPartColor: (slot: 'headgear' | 'accessory' | 'cheeks', hex: string | undefined) => void;
  onPluckAll: () => void;
  onSnapAllBack: () => void;
  onSavePartAsAsset?: (slot: CraftPartSlot) => void;
}

export function PluckedPartsTray({
  recipe,
  selectedSlot,
  onSelectSlot,
  onPluckSlot,
  onSnapBackSlot,
  onSwapSlotStyle,
  onNudgePart,
  onResetPartTransform,
  onSetPartColor,
  onPluckAll,
  onSnapAllBack,
  onSavePartAsAsset,
}: PluckedPartsTrayProps) {
  const hiddenSet = new Set(recipe.hiddenParts ?? []);

  const isAttached = (slot: CraftPartSlot): boolean => {
    if (hiddenSet.has(slot)) return false;
    if (slot === 'headgear' && recipe.headgear === 'none') return false;
    if (slot === 'accessory' && recipe.accessory === 'none') return false;
    return true;
  };

  const swappableSlots = new Set<CraftPartSlot>(['headgear', 'eyes', 'mouth', 'accessory']);
  const colorableSlots = new Set<CraftPartSlot>(['headgear', 'accessory', 'cheeks']);
  const attachedCount = CRAFT_PART_SLOTS.filter(s => isAttached(s.id)).length;
  const pluckedSlots = CRAFT_PART_SLOTS.filter(s => !isAttached(s.id));

  const selectedMeta = CRAFT_PART_SLOTS.find(s => s.id === selectedSlot) ?? null;
  const selectedOffset = selectedSlot ? recipe.partOffsets?.[selectedSlot] : undefined;
  const selectedScale = selectedOffset?.scale ?? 1;
  const selectedRot = selectedOffset?.rotation ?? 0;

  const currentSlotColor =
    selectedSlot === 'headgear'
      ? recipe.headgearColor
      : selectedSlot === 'accessory'
      ? recipe.accessoryColor
      : selectedSlot === 'cheeks'
      ? recipe.cheekColor
      : undefined;

  return (
    <div
      className="mt-4 rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-3.5 space-y-3"
      data-testid="plucked-parts-tray"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="m-0 text-sm font-bold text-[#2b2a33]">
            Pluck, Move &amp; Swap Parts ({attachedCount}/{CRAFT_PART_SLOTS.length} on character)
          </h3>
          <p className="m-0 text-xs text-[#5d5560]">
            Click or drag any piece right on the character, drag off the edge to pluck it, or tap below to swap.
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            data-testid="pluck-all-parts"
            onClick={onPluckAll}
            className="dw-btn min-h-[36px] py-1 px-2.5 text-xs whitespace-nowrap"
          >
            Pluck All Off
          </button>
          <button
            type="button"
            data-testid="snap-all-parts"
            onClick={onSnapAllBack}
            className="dw-btn dw-btn-leaf min-h-[36px] py-1 px-2.5 text-xs whitespace-nowrap"
          >
            Snap All Back
          </button>
        </div>
      </div>

      {/* Selected Part Quick Controls */}
      {selectedSlot && selectedMeta && (
        <div
          className="rounded-xl border-2 border-[#3d8fd6]/55 bg-[#eef6fd] p-3 space-y-2.5"
          data-testid="selected-part-inspector"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-xs font-bold text-[#2b2a33]">
              Selected Piece: <span className="text-[#235d96]">{selectedMeta.label}</span>
              {!isAttached(selectedSlot) && ' (Plucked off)'}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {swappableSlots.has(selectedSlot) && (
                <>
                  <button
                    type="button"
                    data-testid="swap-part-prev"
                    onClick={() => onSwapSlotStyle(selectedSlot, -1)}
                    className="dw-btn min-h-[34px] py-0.5 px-2.5 text-xs whitespace-nowrap"
                  >
                    Prev Style
                  </button>
                  <button
                    type="button"
                    data-testid="swap-part-next"
                    onClick={() => onSwapSlotStyle(selectedSlot, 1)}
                    className="dw-btn dw-btn-sun min-h-[34px] py-0.5 px-2.5 text-xs whitespace-nowrap"
                  >
                    Swap Next
                  </button>
                </>
              )}
              {isAttached(selectedSlot) ? (
                <button
                  type="button"
                  data-testid="pluck-selected-part"
                  onClick={() => onPluckSlot(selectedSlot)}
                  className="dw-btn dw-btn-berry min-h-[34px] py-0.5 px-2.5 text-xs whitespace-nowrap"
                >
                  Pluck Off
                </button>
              ) : (
                <button
                  type="button"
                  data-testid="snap-selected-part"
                  onClick={() => onSnapBackSlot(selectedSlot)}
                  className="dw-btn dw-btn-leaf min-h-[34px] py-0.5 px-2.5 text-xs whitespace-nowrap"
                >
                  Snap Back On
                </button>
              )}
              {onSavePartAsAsset && (
                <button
                  type="button"
                  data-testid="save-part-as-asset"
                  onClick={() => onSavePartAsAsset(selectedSlot)}
                  className="dw-btn dw-btn-sky min-h-[34px] py-0.5 px-2.5 text-xs whitespace-nowrap"
                >
                  Save Piece to Studio
                </button>
              )}
            </div>
          </div>

          {isAttached(selectedSlot) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-bold text-[#5d5560]">Size:</span>
              <button
                type="button"
                aria-label="Shrink selected part"
                onClick={() =>
                  onNudgePart(selectedSlot, { scale: Math.max(0.6, Number((selectedScale - 0.1).toFixed(2))) })
                }
                className="rounded-lg border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-1 font-bold min-h-[32px]"
              >
                -
              </button>
              <span className="tabular-nums font-bold text-[#2b2a33]">
                {Math.round(selectedScale * 100)}%
              </span>
              <button
                type="button"
                aria-label="Grow selected part"
                onClick={() =>
                  onNudgePart(selectedSlot, { scale: Math.min(1.5, Number((selectedScale + 0.1).toFixed(2))) })
                }
                className="rounded-lg border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-1 font-bold min-h-[32px]"
              >
                +
              </button>

              <span className="font-bold text-[#5d5560] ml-2">Tilt:</span>
              <button
                type="button"
                aria-label="Tilt selected part left"
                onClick={() => onNudgePart(selectedSlot, { rotation: selectedRot - 8 })}
                className="rounded-lg border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-1 font-bold min-h-[32px]"
              >
                -8
              </button>
              <button
                type="button"
                aria-label="Tilt selected part right"
                onClick={() => onNudgePart(selectedSlot, { rotation: selectedRot + 8 })}
                className="rounded-lg border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-1 font-bold min-h-[32px]"
              >
                +8
              </button>

              <button
                type="button"
                onClick={() => onResetPartTransform(selectedSlot)}
                className="rounded-lg border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-2.5 py-1 text-xs font-bold text-[#2b2a33] min-h-[32px] ml-auto"
              >
                Center Fit
              </button>
            </div>
          )}

          {colorableSlots.has(selectedSlot) && (
            <div className="space-y-1.5 pt-1 border-t border-[#2b2a33]/12">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-[#5d5560]">
                  Part Paper Colour (auto-matched by default)
                </span>
                {currentSlotColor && (
                  <button
                    type="button"
                    onClick={() =>
                      onSetPartColor(
                        selectedSlot as 'headgear' | 'accessory' | 'cheeks',
                        undefined
                      )
                    }
                    className="text-[11px] font-bold text-[#235d96] underline bg-transparent border-0 cursor-pointer"
                  >
                    Auto-Match Palette
                  </button>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PART_COLOR_SWATCHES.map(sw => (
                  <button
                    key={sw.hex}
                    type="button"
                    title={sw.label}
                    aria-label={`${selectedMeta.label} colour ${sw.label}`}
                    onClick={() =>
                      onSetPartColor(
                        selectedSlot as 'headgear' | 'accessory' | 'cheeks',
                        sw.hex
                      )
                    }
                    style={{ backgroundColor: sw.hex }}
                    className={`h-6 w-6 rounded-md border-2 ${
                      currentSlotColor === sw.hex
                        ? 'border-[#2b2a33] scale-110'
                        : 'border-[#2b2a33]/25'
                    }`}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Visual Cut-Paper Parts Strip (shows all 9 pieces with instant Pluck / Snap Back) */}
      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
        {CRAFT_PART_SLOTS.map(slot => {
          const attached = isAttached(slot.id);
          const selected = selectedSlot === slot.id;
          return (
            <div
              key={slot.id}
              data-testid={`part-chip-${slot.id}`}
              className={`rounded-xl border-2 p-1.5 flex flex-col items-center gap-1 transition-colors ${
                selected
                  ? 'border-[#3d8fd6] bg-[#eef6fd]'
                  : attached
                  ? 'border-[#2b2a33]/16 bg-[#fdf8ed]'
                  : 'border-dashed border-[#c9473d]/55 bg-[#fff2ee]'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectSlot(slot.id)}
                className="w-full flex flex-col items-center bg-transparent border-0 p-0 cursor-pointer"
              >
                <img
                  src={renderPartThumbnailUri(recipe, slot.id)}
                  alt={slot.label}
                  className={`h-11 w-11 object-contain ${attached ? '' : 'opacity-65'}`}
                />
                <span className="text-[11px] font-bold text-[#2b2a33] truncate max-w-full">
                  {slot.label}
                </span>
              </button>
              <button
                type="button"
                data-testid={`toggle-part-${slot.id}`}
                onClick={() => (attached ? onPluckSlot(slot.id) : onSnapBackSlot(slot.id))}
                className={`w-full rounded-md py-1 px-1.5 text-[10px] font-bold border ${
                  attached
                    ? 'border-[#2b2a33]/20 bg-[#fffaf0] text-[#2b2a33]'
                    : 'border-[#3f9b5f] bg-[#d6f0c2] text-[#245936]'
                }`}
              >
                {attached ? 'Pluck Off' : 'Snap On'}
              </button>
            </div>
          );
        })}
      </div>

      {pluckedSlots.length > 0 && (
        <div className="text-xs font-bold text-[#8a352a]" data-testid="plucked-count-note">
          {pluckedSlots.length} piece{pluckedSlots.length === 1 ? '' : 's'} plucked onto the tray:{' '}
          {pluckedSlots.map(s => s.label).join(', ')}. Tap Snap On or pick a new style anytime.
        </div>
      )}
    </div>
  );
}
