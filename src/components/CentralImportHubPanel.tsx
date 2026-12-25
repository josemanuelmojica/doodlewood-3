import React, { useState } from 'react';
import {
  buildCreationFromImportedProject,
  buildSafeSvgAssetFromText,
  classifyImportFile,
  formatByteSize,
  parseAnyStudioJson,
  validateAudioFileMeta,
  type ImportDetectedKind,
  type StudioProjectImportPayload,
} from '../core/importHubEngine';
import { blobToDataUrl, saveMediaRecord } from '../core/mediaVault';
import { audio } from '../core/music';
import {
  DEFAULT_CUTOUT_OPTIONS,
  processPhotoToCutout,
  type CutoutShapeMode,
} from '../core/photoCutoutEngine';
import { Pic } from '../data/icons';
import { makeHexId } from '../storage';
import type {
  CraftPackArchive,
  Creation,
  CustomAsset,
  FullStudioBackup,
  GrownUpSafetyConfig,
  MediaBlobRecord,
} from '../types';

interface CentralImportHubPanelProps {
  activeProfileId?: string;
  safety: GrownUpSafetyConfig;
  calm: boolean;
  onAddCustomAsset: (asset: CustomAsset) => void;
  onAddCreation: (creation: Creation) => void;
  onImportCraftPack: (pack: CraftPackArchive) => void;
  onRestoreBackup: (backup: FullStudioBackup, mode: 'merge' | 'replace') => void;
  onImportProjectBook?: (title: string, data: Record<string, unknown>) => void;
  onCustomAudioAdded?: (record: MediaBlobRecord) => void;
  onAnnounce?: (text: string) => void;
}

interface QueuedImportItem {
  id: string;
  fileName: string;
  mimeType: string;
  byteSize: number;
  kind: ImportDetectedKind;
  status: 'ready' | 'imported' | 'error';
  error?: string;
  previewUrl?: string;
  rawText?: string;
  rawDataUrl?: string;
  parsedProject?: StudioProjectImportPayload;
  parsedPack?: CraftPackArchive;
  parsedBackup?: FullStudioBackup;
}

const KIND_LABELS: Record<ImportDetectedKind, string> = {
  image_cutout: 'Batch Paper Cutout',
  svg_asset: 'Vector SVG Asset',
  custom_audio: 'Story Stage Audio Clip',
  project_json: 'Character Project JSON',
  craft_pack: 'Shareable Craft Pack',
  full_backup: 'Full Studio Backup',
  unsupported: 'Unsupported File',
};

export function CentralImportHubPanel({
  activeProfileId,
  safety,
  calm,
  onAddCustomAsset,
  onAddCreation,
  onImportCraftPack,
  onRestoreBackup,
  onImportProjectBook,
  onCustomAudioAdded,
  onAnnounce,
}: CentralImportHubPanelProps) {
  const [queue, setQueue] = useState<QueuedImportItem[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [batchShape, setBatchShape] = useState<CutoutShapeMode>('scissor_circle');
  const [batchMargin, setBatchMargin] = useState(8);
  const [batchAddToShelf, setBatchAddToShelf] = useState(true);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function ingestFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList).slice(0, 16);
    if (files.length === 0) return;

    setBusy(true);
    setStatusMessage(null);
    const nextItems: QueuedImportItem[] = [];

    for (const file of files) {
      const id = makeHexId();
      const detected = classifyImportFile(file.name, file.type);

      if (detected === 'unsupported') {
        nextItems.push({
          id,
          fileName: file.name,
          mimeType: file.type,
          byteSize: file.size,
          kind: 'unsupported',
          status: 'error',
          error: 'Supported files: PNG, JPG, WebP, SVG, MP3/WAV/M4A/OGG audio, and Doodlewood JSON files.',
        });
        continue;
      }

      if (detected === 'custom_audio') {
        const check = validateAudioFileMeta(file.name, file.type, file.size);
        if (!check.ok) {
          nextItems.push({
            id,
            fileName: file.name,
            mimeType: file.type,
            byteSize: file.size,
            kind: 'custom_audio',
            status: 'error',
            error: check.error,
          });
          continue;
        }
        const dataUrl = await blobToDataUrl(file);
        nextItems.push({
          id,
          fileName: file.name,
          mimeType: file.type || 'audio/mpeg',
          byteSize: file.size,
          kind: 'custom_audio',
          status: 'ready',
          previewUrl: dataUrl,
          rawDataUrl: dataUrl,
        });
        continue;
      }

      if (detected === 'svg_asset') {
        const text = await file.text();
        const check = buildSafeSvgAssetFromText(text, file.name, id, activeProfileId);
        if (!check.ok) {
          nextItems.push({
            id,
            fileName: file.name,
            mimeType: file.type,
            byteSize: file.size,
            kind: 'svg_asset',
            status: 'error',
            error: check.error,
          });
        } else {
          nextItems.push({
            id,
            fileName: file.name,
            mimeType: 'image/svg+xml',
            byteSize: file.size,
            kind: 'svg_asset',
            status: 'ready',
            previewUrl: check.asset.dataUrl,
            rawText: text,
          });
        }
        continue;
      }

      if (detected === 'image_cutout') {
        const dataUrl = await blobToDataUrl(file);
        nextItems.push({
          id,
          fileName: file.name,
          mimeType: file.type || 'image/png',
          byteSize: file.size,
          kind: 'image_cutout',
          status: 'ready',
          previewUrl: dataUrl,
          rawDataUrl: dataUrl,
        });
        continue;
      }

      // JSON family: project_json, craft_pack, or full_backup
      const text = await file.text();
      const parsed = parseAnyStudioJson(text);
      if (parsed.kind === 'error') {
        nextItems.push({
          id,
          fileName: file.name,
          mimeType: file.type,
          byteSize: file.size,
          kind: detected,
          status: 'error',
          error: parsed.error,
        });
      } else if (parsed.kind === 'craft_pack') {
        if (!safety.allowCraftPackImport) {
          nextItems.push({
            id,
            fileName: file.name,
            mimeType: file.type,
            byteSize: file.size,
            kind: 'craft_pack',
            status: 'error',
            error: 'Craft Pack import is currently paused in Grown-ups safety settings.',
          });
        } else {
          nextItems.push({
            id,
            fileName: file.name,
            mimeType: file.type,
            byteSize: file.size,
            kind: 'craft_pack',
            status: 'ready',
            parsedPack: parsed.pack,
          });
        }
      } else if (parsed.kind === 'full_backup') {
        nextItems.push({
          id,
          fileName: file.name,
          mimeType: file.type,
          byteSize: file.size,
          kind: 'full_backup',
          status: 'ready',
          parsedBackup: parsed.backup,
        });
      } else {
        nextItems.push({
          id,
          fileName: file.name,
          mimeType: file.type,
          byteSize: file.size,
          kind: 'project_json',
          status: 'ready',
          parsedProject: parsed.project,
        });
      }
    }

    setQueue(prev => [...nextItems, ...prev].slice(0, 24));
    setBusy(false);
    audio.playPaperTap(calm);
  }

  async function importSingleItem(item: QueuedImportItem): Promise<boolean> {
    if (item.status !== 'ready') return false;
    const cleanName = item.fileName.replace(/\.[^.]+$/, '').slice(0, 26) || 'Imported Item';

    if (item.kind === 'image_cutout' && item.rawDataUrl) {
      const processedUrl = await processPhotoToCutout(item.rawDataUrl, {
        ...DEFAULT_CUTOUT_OPTIONS,
        shapeMode: batchShape,
        borderWidth: batchMargin,
      });
      const assetId = makeHexId();
      const asset: CustomAsset = {
        id: assetId,
        name: cleanName,
        category: batchAddToShelf ? 'character' : 'prop',
        material: 'mulberry',
        dataUrl: processedUrl,
        createdAt: Date.now(),
        ownerProfileId: activeProfileId,
      };
      onAddCustomAsset(asset);
      await saveMediaRecord({
        id: `cutout-${assetId}`,
        kind: 'photo_cutout',
        mimeType: 'image/png',
        label: cleanName,
        ownerProfileId: activeProfileId,
        linkedEntityId: assetId,
        createdAt: Date.now(),
        byteSize: processedUrl.length,
        dataUrl: processedUrl,
      });
      if (batchAddToShelf) {
        onAddCreation({
          id: assetId,
          kind: 'critter',
          name: cleanName,
          status: 'ready',
          thumb_url: processedUrl,
          cutout_url: processedUrl,
          size: [300, 300],
          accent: '#ffe9c4',
          ownerProfileId: activeProfileId,
        });
      }
      return true;
    }

    if (item.kind === 'svg_asset' && item.rawText) {
      const built = buildSafeSvgAssetFromText(item.rawText, item.fileName, makeHexId(), activeProfileId);
      if (!built.ok) return false;
      onAddCustomAsset(built.asset);
      return true;
    }

    if (item.kind === 'custom_audio' && item.rawDataUrl) {
      const record: MediaBlobRecord = {
        id: `audio-${makeHexId()}`,
        kind: 'custom_audio',
        mimeType: item.mimeType || 'audio/mpeg',
        label: cleanName,
        ownerProfileId: activeProfileId,
        createdAt: Date.now(),
        byteSize: item.byteSize,
        dataUrl: item.rawDataUrl,
      };
      await saveMediaRecord(record);
      onCustomAudioAdded?.(record);
      return true;
    }

    if (item.kind === 'project_json' && item.parsedProject) {
      const creation = buildCreationFromImportedProject(
        item.parsedProject,
        makeHexId(),
        activeProfileId
      );
      onAddCreation(creation);
      if (item.parsedProject.book && onImportProjectBook) {
        onImportProjectBook(
          item.parsedProject.title,
          item.parsedProject.book as unknown as Record<string, unknown>
        );
      }
      return true;
    }

    if (item.kind === 'craft_pack' && item.parsedPack) {
      onImportCraftPack(item.parsedPack);
      return true;
    }

    if (item.kind === 'full_backup' && item.parsedBackup) {
      onRestoreBackup(item.parsedBackup, 'merge');
      return true;
    }

    return false;
  }

  async function handleImportAll() {
    const readyItems = queue.filter(i => i.status === 'ready');
    if (readyItems.length === 0) return;
    setBusy(true);
    let importedCount = 0;
    const completedIds = new Set<string>();

    for (const item of readyItems) {
      try {
        const ok = await importSingleItem(item);
        if (ok) {
          importedCount++;
          completedIds.add(item.id);
        }
      } catch {
        // Keep failed item marked below
      }
    }

    setQueue(prev =>
      prev.map(i => (completedIds.has(i.id) ? { ...i, status: 'imported' } : i))
    );
    setBusy(false);
    audio.playTone(659.25, 'chime', 0.24);
    const msg = `Imported ${importedCount} ${importedCount === 1 ? 'file' : 'files'} straight into your Doodlewood studio.`;
    setStatusMessage(msg);
    onAnnounce?.(msg);
  }

  const readyCount = queue.filter(i => i.status === 'ready').length;

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      data-testid="central-import-hub"
    >
      {/* LEFT (7 cols): Unified Drag-and-Drop Zone + Live Queue */}
      <section className="lg:col-span-7 dw-dotted-sheet p-5 space-y-4">
        <div>
          <h2 className="m-0 text-xl font-bold text-[#2b2a33]">
            Central Studio Import Hub
          </h2>
          <p className="m-0 mt-1 text-xs text-[#5d5560]">
            Drop multiple photos, SVG vector cutouts, custom MP3/WAV puppet-stage audio clips, or saved Doodlewood JSON projects all in one place. Everything stays private on your device.
          </p>
        </div>

        {/* Drag & Drop Dropzone */}
        <label
          data-testid="import-hub-dropzone"
          onDragOver={e => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={e => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files?.length) {
              void ingestFiles(e.dataTransfer.files);
            }
          }}
          className={`block rounded-2xl border-3 border-dashed p-6 text-center cursor-pointer transition-colors ${
            dragActive
              ? 'border-[#3f9b5f] bg-[#d6f0c2]/60'
              : 'border-[#2b2a33]/25 bg-[#fffaf0] hover:bg-[#f7f1e1]'
          }`}
        >
          <div className="mx-auto mb-2 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#cfe3f8] text-[#2b2a33]">
            <Pic name="plus" size={24} />
          </div>
          <div className="text-sm font-bold text-[#2b2a33]">
            Drag &amp; drop files here, or tap to choose multiple files
          </div>
          <div className="mt-1 text-xs text-[#5d5560]">
            PNG / JPG / WebP photos · SVG art · MP3 / WAV / M4A / OGG stage audio · -project.json / .doodlepack.json / backups
          </div>
          <input
            type="file"
            multiple
            data-testid="import-hub-file-input"
            accept="image/*,audio/*,.svg,.json,.doodlepack.json,.doodlewood-backup.json"
            onChange={e => {
              if (e.target.files?.length) {
                void ingestFiles(e.target.files);
              }
              e.target.value = '';
            }}
            className="hidden"
          />
        </label>

        {statusMessage && (
          <div
            data-testid="import-hub-status"
            className="rounded-xl border-2 border-[#3f9b5f] bg-[#d6f0c2] p-3 text-xs font-bold text-[#2b2a33]"
          >
            {statusMessage}
          </div>
        )}

        {/* File Review Queue */}
        {queue.length > 0 ? (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#5d5560] tabular-nums">
                Import Queue ({readyCount} ready · {queue.length} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQueue([])}
                  className="dw-btn min-h-[34px] py-1 px-2.5 text-xs"
                >
                  Clear List
                </button>
                <button
                  type="button"
                  data-testid="import-all-btn"
                  disabled={busy || readyCount === 0}
                  onClick={() => void handleImportAll()}
                  className="dw-btn dw-btn-leaf min-h-[36px] py-1 px-3.5 text-xs"
                >
                  {busy ? 'Importing...' : `Import All (${readyCount})`}
                </button>
              </div>
            </div>

            <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
              {queue.map(item => (
                <div
                  key={item.id}
                  className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {(item.kind === 'image_cutout' || item.kind === 'svg_asset') && item.previewUrl ? (
                      <img
                        src={item.previewUrl}
                        alt={item.fileName}
                        className="h-11 w-11 rounded-lg border border-[#2b2a33]/15 object-contain bg-white shrink-0"
                      />
                    ) : (
                      <div className="h-11 w-11 rounded-lg border border-[#2b2a33]/15 bg-[#f7f1e1] flex items-center justify-center shrink-0">
                        <Pic name={item.kind === 'custom_audio' ? 'music' : 'save'} size={18} />
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[#2b2a33] truncate">{item.fileName}</div>
                      <div className="text-[11px] text-[#5d5560] tabular-nums">
                        {KIND_LABELS[item.kind]} · {formatByteSize(item.byteSize)}
                      </div>
                      {item.error && (
                        <div className="text-[11px] font-bold text-[#c83f35] mt-0.5">{item.error}</div>
                      )}
                      {item.kind === 'custom_audio' && item.previewUrl && item.status !== 'error' && (
                        <audio controls src={item.previewUrl} className="mt-1.5 h-7 max-w-[220px]" />
                      )}
                    </div>
                  </div>

                  <div className="shrink-0">
                    {item.status === 'imported' ? (
                      <span className="text-xs font-bold text-[#3f9b5f]">Imported</span>
                    ) : item.status === 'ready' ? (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={async () => {
                          setBusy(true);
                          const ok = await importSingleItem(item);
                          if (ok) {
                            setQueue(prev =>
                              prev.map(q => (q.id === item.id ? { ...q, status: 'imported' } : q))
                            );
                            audio.playTone(587.33, 'chime', 0.2);
                            setStatusMessage(`Imported "${item.fileName}" into Doodlewood.`);
                          }
                          setBusy(false);
                        }}
                        className="dw-btn dw-btn-sky min-h-[34px] py-1 px-2.5 text-xs"
                      >
                        Import
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setQueue(prev => prev.filter(q => q.id !== item.id))}
                        className="dw-btn min-h-[32px] py-1 px-2 text-xs"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-[#2b2a33]/15 bg-[#fffaf0]/80 p-4 text-xs text-[#5d5560]">
            No files queued yet. Drop a batch of photos, a custom SVG crown/prop, an MP3 sound clip for Story Stage, or any exported Doodlewood JSON file above.
          </div>
        )}
      </section>

      {/* RIGHT (5 cols): Batch Cutout Settings & What Goes Where */}
      <aside className="lg:col-span-5 dw-dotted-sheet p-5 space-y-4">
        <div>
          <h3 className="m-0 text-lg font-bold text-[#2b2a33]">Batch Photo Cutout Options</h3>
          <p className="m-0 mt-0.5 text-xs text-[#5d5560]">
            Applied automatically whenever you drop multiple JPG, PNG, or WebP photos at once.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {(
            [
              ['scissor_circle', 'Scissor Circle'],
              ['scissor_arch', 'Story Arch'],
              ['scissor_star', 'Paper Star'],
              ['torn_card', 'Torn Card'],
              ['soft_peel', 'Soft BG Peel'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setBatchShape(id)}
              className={`rounded-xl border-2 py-1.5 px-2.5 text-xs font-bold ${
                batchShape === id
                  ? 'border-[#3f9b5f] bg-[#d6f0c2] text-[#2b2a33]'
                  : 'border-[#2b2a33]/15 bg-[#fffaf0] text-[#2b2a33]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="rounded-xl border border-[#2b2a33]/15 bg-[#fffaf0] p-3 space-y-2.5 text-xs">
          <label className="block font-bold text-[#2b2a33]">
            <span className="flex justify-between mb-1">
              <span>White Paper Cut Margin</span>
              <span className="tabular-nums text-[#5d5560]">{batchMargin}px</span>
            </span>
            <input
              type="range"
              min={0}
              max={18}
              value={batchMargin}
              onChange={e => setBatchMargin(Number(e.target.value))}
              className="w-full"
            />
          </label>
          <label className="flex items-center justify-between font-bold text-[#2b2a33] cursor-pointer">
            <span>Also add photo cutouts to Wooden Shelf</span>
            <input
              type="checkbox"
              checked={batchAddToShelf}
              onChange={e => setBatchAddToShelf(e.target.checked)}
            />
          </label>
        </div>

        <div className="rounded-xl border border-[#2b2a33]/15 bg-[#fffaf0] p-3.5 space-y-2 text-xs text-[#2b2a33]">
          <div className="font-bold">Where Imported Files Appear</div>
          <div className="text-[#5d5560]">
            <strong>Photos &amp; SVGs:</strong> Ready immediately in Craft Box, Diorama Studio, Story Stage, and Stationery Books.
          </div>
          <div className="text-[#5d5560]">
            <strong>Audio Clips (MP3/WAV/M4A/OGG):</strong> Stored in your local Media Vault and ready to play inside Story Stage&apos;s soundboard.
          </div>
          <div className="text-[#5d5560]">
            <strong>Project JSON, Packs &amp; Backups:</strong> Restored straight onto your Wooden Shelf and saved scenes without overwriting existing work.
          </div>
        </div>
      </aside>
    </div>
  );
}
