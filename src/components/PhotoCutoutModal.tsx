import React, { useEffect, useState } from 'react';
import {
  DEFAULT_CUTOUT_OPTIONS,
  createDemoStudioPhotoDataUrl,
  processPhotoToCutout,
  type CutoutShapeMode,
  type PhotoCutoutOptions,
} from '../core/photoCutoutEngine';
import { audio } from '../core/music';
import { saveMediaRecord } from '../core/mediaVault';
import { Pic } from '../data/icons';
import { makeHexId } from '../storage';
import type { CraftMaterialId, CustomAsset } from '../types';

interface PhotoCutoutModalProps {
  open: boolean;
  allowCamera: boolean;
  calm: boolean;
  ownerProfileId?: string;
  onClose: () => void;
  onSaveCutoutAsset: (asset: CustomAsset, alsoSaveAsCharacter: boolean) => void;
}

const SHAPE_MODES: { id: CutoutShapeMode; label: string }[] = [
  { id: 'scissor_circle', label: 'Scissor Circle' },
  { id: 'scissor_arch', label: 'Story Arch' },
  { id: 'scissor_star', label: 'Paper Star' },
  { id: 'torn_card', label: 'Torn Card' },
  { id: 'soft_peel', label: 'Soft BG Peel' },
];

const GRAIN_STOCKS: { id: CraftMaterialId; label: string }[] = [
  { id: 'mulberry', label: 'Mulberry' },
  { id: 'kraft', label: 'Kraft' },
  { id: 'felt', label: 'Wool Felt' },
  { id: 'tissue', label: 'Tissue' },
];

export function PhotoCutoutModal({
  open,
  allowCamera,
  calm,
  ownerProfileId,
  onClose,
  onSaveCutoutAsset,
}: PhotoCutoutModalProps) {
  const [sourceUrl, setSourceUrl] = useState<string>(() => createDemoStudioPhotoDataUrl());
  const [cutoutUrl, setCutoutUrl] = useState<string>('');
  const [name, setName] = useState('My Paper Cutout');
  const [options, setOptions] = useState<PhotoCutoutOptions>(() => ({ ...DEFAULT_CUTOUT_OPTIONS }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !sourceUrl) return;
    let cancelled = false;
    setBusy(true);
    setError(null);
    processPhotoToCutout(sourceUrl, options)
      .then(result => {
        if (!cancelled) setCutoutUrl(result);
      })
      .catch(err => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Could not process photo.');
        }
      })
      .finally(() => {
        if (!cancelled) setBusy(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, sourceUrl, options]);

  if (!open) return null;

  function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please pick a photo image (JPG, PNG, or WebP).');
      return;
    }
    const cleanName = file.name.replace(/\.[^.]+$/, '').slice(0, 26);
    if (cleanName) setName(cleanName);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSourceUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  async function handleSave(alsoAsCharacter: boolean) {
    if (!cutoutUrl) return;
    const id = makeHexId();
    const cleanName = name.trim() || 'Paper Photo Cutout';
    const asset: CustomAsset = {
      id,
      name: cleanName,
      category: alsoAsCharacter ? 'character' : 'prop',
      material: options.paperGrain,
      dataUrl: cutoutUrl,
      createdAt: Date.now(),
    };

    await saveMediaRecord({
      id: `cutout-${id}`,
      kind: 'photo_cutout',
      mimeType: 'image/png',
      label: cleanName,
      ownerProfileId,
      linkedEntityId: id,
      createdAt: Date.now(),
      byteSize: cutoutUrl.length,
      dataUrl: cutoutUrl,
    });

    audio.playTone(587.33, 'chime', 0.22);
    onSaveCutoutAsset(asset, alsoAsCharacter);
    onClose();
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo to Paper Cutout Studio"
      data-testid="photo-cutout-modal"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2b2a33]/55 p-3 sm:p-5 no-print"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border-3 border-[#2b2a33]/25 bg-[#f7f1e1] p-5 shadow-[0_14px_36px_rgba(43,42,51,0.35)] space-y-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="m-0 text-xl font-bold text-[#2b2a33]">Photo-to-Cutout Paper Studio</h2>
            <p className="m-0 mt-0.5 text-xs text-[#5d5560]">
              Turn any photo or drawing into a scissor-cut paper sticker with a crisp white margin. Everything processes privately on your device.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="dw-btn min-h-[36px] py-1 px-3 text-xs"
          >
            Close
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-start">
          {/* Preview Mat */}
          <div className="sm:col-span-5 space-y-2.5">
            <div
              className="aspect-square rounded-2xl border-3 border-[#6c8f77] bg-[#e9f0e5] flex items-center justify-center p-3 overflow-hidden"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(62,102,75,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(62,102,75,0.12) 1px, transparent 1px)',
                backgroundSize: '20px 20px',
              }}
            >
              {cutoutUrl ? (
                <img
                  src={cutoutUrl}
                  alt="Processed paper sticker preview"
                  className="max-h-full max-w-full object-contain"
                />
              ) : (
                <span className="text-xs font-bold text-[#5d5560]">
                  {busy ? 'Cutting paper...' : 'Preview ready'}
                </span>
              )}
            </div>

            <div className="flex flex-wrap gap-2">
              <label className="dw-btn dw-btn-sky flex-1 min-h-[38px] py-1.5 px-2.5 text-xs cursor-pointer">
                <Pic name="plus" size={14} />
                <span>Upload Photo</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
              </label>
              {allowCamera && (
                <label className="dw-btn flex-1 min-h-[38px] py-1.5 px-2.5 text-xs cursor-pointer">
                  <Pic name="look" size={14} />
                  <span>Camera</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Scissor & Paper Controls */}
          <div className="sm:col-span-7 space-y-3">
            <label className="block">
              <span className="block text-xs font-bold text-[#5d5560] mb-1">Cutout Name</span>
              <input
                type="text"
                value={name}
                maxLength={28}
                onChange={e => setName(e.target.value)}
                className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-1.5 text-sm font-bold text-[#2b2a33]"
              />
            </label>

            <div>
              <div className="text-xs font-bold text-[#5d5560] mb-1.5">Scissor Cut Shape</div>
              <div className="grid grid-cols-3 gap-1.5">
                {SHAPE_MODES.map(m => (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`cutout-mode-${m.id}`}
                    onClick={() => {
                      audio.playPaperTap(calm);
                      setOptions(prev => ({ ...prev, shapeMode: m.id }));
                    }}
                    className={`rounded-lg border-2 py-1.5 px-2 text-xs font-bold ${
                      options.shapeMode === m.id
                        ? 'border-[#3f9b5f] bg-[#d6f0c2] text-[#2b2a33]'
                        : 'border-[#2b2a33]/15 bg-[#fffaf0] text-[#2b2a33]'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3 space-y-2.5">
              <label className="block text-xs font-bold text-[#2b2a33]">
                <span className="flex justify-between mb-1">
                  <span>White Paper Cut Margin</span>
                  <span className="tabular-nums text-[#5d5560]">{options.borderWidth}px</span>
                </span>
                <input
                  type="range"
                  min={0}
                  max={18}
                  value={options.borderWidth}
                  onChange={e =>
                    setOptions(prev => ({ ...prev, borderWidth: Number(e.target.value) }))
                  }
                  className="w-full"
                />
              </label>

              {options.shapeMode === 'soft_peel' && (
                <label className="block text-xs font-bold text-[#2b2a33]">
                  <span className="flex justify-between mb-1">
                    <span>Background Peel Sensitivity</span>
                    <span className="tabular-nums text-[#5d5560]">{options.peelThreshold}%</span>
                  </span>
                  <input
                    type="range"
                    min={15}
                    max={95}
                    value={options.peelThreshold}
                    onChange={e =>
                      setOptions(prev => ({ ...prev, peelThreshold: Number(e.target.value) }))
                    }
                    className="w-full"
                  />
                </label>
              )}

              <label className="flex items-center justify-between text-xs font-bold text-[#2b2a33] cursor-pointer">
                <span>Hand-Torn Scissor Deckle Edge</span>
                <input
                  type="checkbox"
                  checked={options.tornEdge}
                  onChange={e => setOptions(prev => ({ ...prev, tornEdge: e.target.checked }))}
                />
              </label>
            </div>

            <div>
              <div className="text-xs font-bold text-[#5d5560] mb-1.5">Paper Fiber Overlay</div>
              <div className="grid grid-cols-4 gap-1.5">
                {GRAIN_STOCKS.map(g => (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setOptions(prev => ({ ...prev, paperGrain: g.id }))}
                    className={`rounded-lg border-2 py-1.5 px-2 text-xs font-bold ${
                      options.paperGrain === g.id
                        ? 'border-[#3d8fd6] bg-[#cfe3f8] text-[#2b2a33]'
                        : 'border-[#2b2a33]/15 bg-[#fffaf0] text-[#2b2a33]'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {error && <p className="m-0 text-xs font-bold text-[#c83f35]">{error}</p>}
          </div>
        </div>

        <div className="pt-2 border-t-2 border-dashed border-[#2b2a33]/15 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            disabled={!cutoutUrl || busy}
            onClick={() => void handleSave(false)}
            className="dw-btn dw-btn-sun text-xs"
          >
            <Pic name="stamp" size={16} />
            <span>Save as Sticker Overlay</span>
          </button>
          <button
            type="button"
            data-testid="save-photo-cutout-character"
            disabled={!cutoutUrl || busy}
            onClick={() => void handleSave(true)}
            className="dw-btn dw-btn-leaf text-xs"
          >
            <Pic name="save" size={16} />
            <span>Save to Wooden Shelf</span>
          </button>
        </div>
      </div>
    </div>
  );
}
