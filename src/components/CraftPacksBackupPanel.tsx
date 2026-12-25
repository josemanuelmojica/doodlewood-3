import React, { useEffect, useMemo, useState } from 'react';
import {
  createCraftPack,
  createFullStudioBackup,
  estimateMediaBlobsBytes,
  parseFullStudioBackup,
  validateAndParseCraftPack,
} from '../core/craftPackEngine';
import { formatByteSize } from '../core/importHubEngine';
import { deleteMediaRecord, listMediaRecords } from '../core/mediaVault';
import { audio } from '../core/music';
import { Pic } from '../data/icons';
import type {
  CloudSyncConfig,
  CraftPackArchive,
  Creation,
  CustomAsset,
  FullStudioBackup,
  GrownUpSafetyConfig,
  MakerProfile,
  MediaBlobRecord,
  Scene,
  StudioPreferences,
  WhiteLabelConfig,
} from '../types';

interface CraftPacksBackupPanelProps {
  creations: Creation[];
  scenes: Scene[];
  customAssets: CustomAsset[];
  profiles: MakerProfile[];
  activeProfile: MakerProfile;
  prefs: StudioPreferences;
  whiteLabelConfig: WhiteLabelConfig;
  safety: GrownUpSafetyConfig;
  cloudConfig: CloudSyncConfig;
  calm: boolean;
  onImportCraftPack: (pack: CraftPackArchive) => void;
  onRestoreBackup: (backup: FullStudioBackup, mode: 'merge' | 'replace') => void;
  onPackShared?: () => void;
  onAnnounce?: (msg: string) => void;
}

export function CraftPacksBackupPanel({
  creations,
  scenes,
  customAssets,
  profiles,
  activeProfile,
  prefs,
  whiteLabelConfig,
  safety,
  cloudConfig,
  calm,
  onImportCraftPack,
  onRestoreBackup,
  onPackShared,
  onAnnounce,
}: CraftPacksBackupPanelProps) {
  const [packTitle, setPackTitle] = useState(`${activeProfile.name}'s Craft Box Pack`);
  const [packDesc, setPackDesc] = useState('Handmade paper characters, shadowbox dioramas, and storybooks.');
  const [selectedCreationIds, setSelectedCreationIds] = useState<string[]>(() =>
    creations.slice(0, 4).map(c => c.id)
  );
  const [selectedSceneIds, setSelectedSceneIds] = useState<string[]>(() =>
    scenes.slice(0, 3).map(s => s.id)
  );
  const [pendingPack, setPendingPack] = useState<CraftPackArchive | null>(null);
  const [pendingBackup, setPendingBackup] = useState<FullStudioBackup | null>(null);
  const [vaultItems, setVaultItems] = useState<MediaBlobRecord[]>([]);
  const [includeAudioInBackup, setIncludeAudioInBackup] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void listMediaRecords().then(items => {
      if (active) setVaultItems(items);
    });
    return () => {
      active = false;
    };
  }, []);

  const portableAudioItems = useMemo(
    () => vaultItems.filter(i => i.kind === 'voiceover_audio' || i.kind === 'custom_audio'),
    [vaultItems]
  );
  const totalVaultBytes = useMemo(() => estimateMediaBlobsBytes(vaultItems), [vaultItems]);
  const portableAudioBytes = useMemo(
    () => estimateMediaBlobsBytes(portableAudioItems),
    [portableAudioItems]
  );

  function downloadJson(obj: unknown, filename: string) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function toggleCreation(id: string) {
    setSelectedCreationIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  }

  function toggleScene(id: string) {
    setSelectedSceneIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  }

  function handleExportCraftPack() {
    setErrorMessage(null);
    const chosenCreations = creations.filter(c => selectedCreationIds.includes(c.id));
    const chosenScenes = scenes.filter(s => selectedSceneIds.includes(s.id));
    if (chosenCreations.length === 0 && chosenScenes.length === 0 && customAssets.length === 0) {
      setErrorMessage('Select at least one character or scene to include in your Craft Pack.');
      return;
    }

    const pack = createCraftPack({
      title: packTitle,
      authorName: activeProfile.name,
      description: packDesc,
      creations: chosenCreations,
      scenes: chosenScenes,
      customAssets,
    });

    const slug = pack.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'craft-pack';
    downloadJson(pack, `${slug}.doodlepack.json`);
    onPackShared?.();
    audio.playTone(587.33, 'chime', 0.24);
    const msg = `Exported Craft Pack "${pack.title}" (${pack.packId}) with ${chosenCreations.length} characters and ${chosenScenes.length} scenes.`;
    setStatusMessage(msg);
    onAnnounce?.(msg);
  }

  function handlePackFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = validateAndParseCraftPack(text);
      if (!parsed.ok) {
        setPendingPack(null);
        setErrorMessage(parsed.error);
        return;
      }
      setPendingPack(parsed.pack);
      setStatusMessage(`Verified Craft Pack "${parsed.pack.title}" (${parsed.pack.packId}). Review and tap Import.`);
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function handleExportFullBackup() {
    const embeddedAudio = includeAudioInBackup ? portableAudioItems : [];
    const backup = createFullStudioBackup({
      preferences: prefs,
      whiteLabelConfig,
      profiles,
      activeProfileId: activeProfile.id,
      creations,
      scenes,
      customAssets,
      safety,
      cloudConfig,
      mediaBlobs: embeddedAudio.length > 0 ? embeddedAudio : undefined,
    });
    const stamp = new Date().toISOString().slice(0, 10);
    downloadJson(backup, `doodlewood-full-backup-${stamp}.doodlewood-backup.json`);
    audio.playTone(523.25, 'chime', 0.22);
    const audioNote =
      embeddedAudio.length > 0 ? `, and ${embeddedAudio.length} portable audio clips` : '';
    const msg = `Downloaded Full Studio Backup (${creations.length} creations, ${scenes.length} scenes, ${profiles.length} family profiles${audioNote}).`;
    setStatusMessage(msg);
    onAnnounce?.(msg);
  }

  async function handleDeleteVaultItem(id: string) {
    await deleteMediaRecord(id);
    setVaultItems(prev => prev.filter(item => item.id !== id));
    setStatusMessage('Removed item from local Media Vault.');
  }

  function handleBackupFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMessage(null);
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const parsed = parseFullStudioBackup(text);
      if (!parsed.ok) {
        setPendingBackup(null);
        setErrorMessage(parsed.error);
        return;
      }
      setPendingBackup(parsed.backup);
      setStatusMessage(
        `Loaded backup from ${parsed.backup.exportedAt.slice(0, 10)} (${parsed.backup.creations.length} creations, ${parsed.backup.scenes.length} scenes). Choose Merge or Replace.`
      );
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" data-testid="craft-packs-backup-panel">
      {/* LEFT: Shareable Offline Craft Pack Maker */}
      <section className="lg:col-span-7 dw-dotted-sheet p-5 space-y-4">
        <div>
          <h2 className="m-0 text-xl font-bold text-[#2b2a33]">
            Shareable Offline Craft Packs (.doodlepack.json)
          </h2>
          <p className="m-0 mt-1 text-xs text-[#5d5560]">
            Bundle selected characters, dioramas, puppet shows, and stationery books into a verified portable Craft Pack you can share with friends, siblings, or classrooms offline.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <label className="block">
            <span className="block text-xs font-bold text-[#5d5560] mb-1">Craft Pack Title</span>
            <input
              type="text"
              data-testid="craft-pack-title"
              value={packTitle}
              maxLength={48}
              onChange={e => setPackTitle(e.target.value)}
              className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33]"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-bold text-[#5d5560] mb-1">Short Note</span>
            <input
              type="text"
              value={packDesc}
              maxLength={120}
              onChange={e => setPackDesc(e.target.value)}
              className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33]"
            />
          </label>
        </div>

        {/* Characters selector */}
        <div>
          <div className="text-xs font-bold text-[#5d5560] mb-1.5">
            Include Characters &amp; Worlds ({selectedCreationIds.length} selected)
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1">
            {creations.map(cr => {
              const checked = selectedCreationIds.includes(cr.id);
              return (
                <button
                  key={cr.id}
                  type="button"
                  onClick={() => toggleCreation(cr.id)}
                  className={`rounded-xl border-2 p-2 text-left flex items-center gap-2 ${
                    checked ? 'border-[#3f9b5f] bg-[#d6f0c2]' : 'border-[#2b2a33]/15 bg-[#fffaf0]'
                  }`}
                >
                  <img src={cr.thumb_url} alt={cr.name} className="h-9 w-9 object-contain shrink-0" />
                  <span className="text-xs font-bold text-[#2b2a33] truncate">{cr.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scenes selector */}
        <div>
          <div className="text-xs font-bold text-[#5d5560] mb-1.5">
            Include Dioramas, Books &amp; Shows ({selectedSceneIds.length} selected)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
            {scenes.map(sc => {
              const checked = selectedSceneIds.includes(sc.id);
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => toggleScene(sc.id)}
                  className={`rounded-xl border-2 px-3 py-2 text-left flex items-center justify-between gap-2 ${
                    checked ? 'border-[#3d8fd6] bg-[#cfe3f8]' : 'border-[#2b2a33]/15 bg-[#fffaf0]'
                  }`}
                >
                  <span className="text-xs font-bold text-[#2b2a33] truncate">{sc.name}</span>
                  <span className="text-[10px] font-bold text-[#5d5560] shrink-0">{sc.type}</span>
                </button>
              );
            })}
          </div>
        </div>

        <button
          type="button"
          data-testid="export-craft-pack-btn"
          onClick={handleExportCraftPack}
          className="dw-btn dw-btn-leaf w-full py-2.5 text-sm"
        >
          <Pic name="export" size={18} />
          <span>Export Shareable Craft Pack (.doodlepack.json)</span>
        </button>
      </section>

      {/* RIGHT: Craft Pack Importer + Full Studio Backup & Restore */}
      <aside className="lg:col-span-5 dw-dotted-sheet p-5 space-y-5">
        {statusMessage && (
          <div
            data-testid="pack-backup-status"
            className="rounded-xl border-2 border-[#3f9b5f] bg-[#d6f0c2] p-3 text-xs font-bold text-[#2b2a33]"
          >
            {statusMessage}
          </div>
        )}
        {errorMessage && (
          <div
            data-testid="pack-backup-error"
            className="rounded-xl border-2 border-[#e2574c] bg-[#ffebe8] p-3 text-xs font-bold text-[#a62d24]"
          >
            {errorMessage}
          </div>
        )}

        {/* Import Craft Pack */}
        <div className="rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-4 space-y-3">
          <div>
            <h3 className="m-0 text-base font-bold text-[#2b2a33]">Import a Friend's Craft Pack</h3>
            <p className="m-0 mt-1 text-xs text-[#5d5560]">
              Verifies pack checksum automatically and adds new creations without erasing your shelf.
            </p>
          </div>
          {safety.allowCraftPackImport ? (
            <label className="dw-btn dw-btn-sky w-full cursor-pointer text-xs">
              <Pic name="plus" size={16} />
              <span>Choose .doodlepack.json File</span>
              <input
                type="file"
                accept=".json,.doodlepack.json,application/json"
                onChange={handlePackFileChange}
                className="hidden"
              />
            </label>
          ) : (
            <p className="m-0 text-xs font-bold text-[#c83f35]">
              Craft Pack import is currently paused in Grown-ups safety settings.
            </p>
          )}

          {pendingPack && (
            <div className="rounded-xl border-2 border-[#3f9b5f] bg-[#f7f1e1] p-3 space-y-2">
              <div className="text-sm font-bold text-[#2b2a33]">{pendingPack.title}</div>
              <div className="text-xs text-[#5d5560]">
                By {pendingPack.authorName} · Code {pendingPack.packId} · {pendingPack.creations.length} characters, {pendingPack.scenes.length} scenes
              </div>
              <button
                type="button"
                onClick={() => {
                  onImportCraftPack(pendingPack);
                  setPendingPack(null);
                  audio.playTone(659.25, 'chime', 0.24);
                  setStatusMessage(`Imported "${pendingPack.title}" straight onto your shelf!`);
                }}
                className="dw-btn dw-btn-leaf w-full py-2 text-xs"
              >
                Import Pack Into Studio
              </button>
            </div>
          )}
        </div>

        {/* Full Studio Backup & Restore */}
        <div className="rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-4 space-y-3">
          <div>
            <h3 className="m-0 text-base font-bold text-[#2b2a33]">Full Studio Backup &amp; Restore</h3>
            <p className="m-0 mt-1 text-xs text-[#5d5560]">
              Archive your entire studio including all family profiles, earned badges, preferences, brand config, characters, dioramas, and books.
            </p>
          </div>

          <label className="flex items-center justify-between gap-2 rounded-lg border border-[#2b2a33]/15 bg-[#f7f1e1] px-3 py-2 text-xs font-bold text-[#2b2a33] cursor-pointer">
            <span>
              Include Voiceovers &amp; Custom Audio ({portableAudioItems.length} clips ·{' '}
              <span className="tabular-nums">{formatByteSize(portableAudioBytes)}</span>)
            </span>
            <input
              type="checkbox"
              data-testid="backup-include-audio-checkbox"
              checked={includeAudioInBackup}
              onChange={e => setIncludeAudioInBackup(e.target.checked)}
            />
          </label>

          <button
            type="button"
            data-testid="export-full-backup-btn"
            onClick={handleExportFullBackup}
            className="dw-btn dw-btn-sun w-full py-2.5 text-xs"
          >
            <Pic name="save" size={16} />
            <span>Download Full Studio Backup (.doodlewood-backup.json)</span>
          </button>

          <label className="dw-btn w-full cursor-pointer text-xs">
            <Pic name="undo" size={16} />
            <span>Restore from Backup File</span>
            <input
              type="file"
              accept=".json,.doodlewood-backup.json,application/json"
              onChange={handleBackupFileChange}
              className="hidden"
            />
          </label>

          {pendingBackup && (
            <div className="rounded-xl border-2 border-[#f4b63f] bg-[#fff9e8] p-3 space-y-2">
              <div className="text-xs font-bold text-[#2b2a33]">
                Backup ready: {pendingBackup.creations.length} creations, {pendingBackup.scenes.length} scenes, {pendingBackup.profiles?.length ?? 1} profiles
                {pendingBackup.mediaBlobs?.length ? `, ${pendingBackup.mediaBlobs.length} audio clips` : ''}
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onRestoreBackup(pendingBackup, 'merge');
                    setPendingBackup(null);
                    setStatusMessage('Merged backup items safely into your studio.');
                  }}
                  className="dw-btn dw-btn-leaf py-1.5 text-xs"
                >
                  Merge Safely
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onRestoreBackup(pendingBackup, 'replace');
                    setPendingBackup(null);
                    setStatusMessage('Restored full studio snapshot from backup.');
                  }}
                  className="dw-btn dw-btn-berry py-1.5 text-xs"
                >
                  Replace Studio
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Local Media Vault Manager */}
        <div
          className="rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-4 space-y-2.5"
          data-testid="media-vault-manager"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="m-0 text-sm font-bold text-[#2b2a33]">Device Media Vault</h3>
            <span className="text-[11px] font-bold text-[#5d5560] tabular-nums">
              {vaultItems.length} files · {formatByteSize(totalVaultBytes)}
            </span>
          </div>
          {vaultItems.length === 0 ? (
            <p className="m-0 text-xs text-[#5d5560]">
              Voiceovers, uploaded stage audio clips, cutouts, and recorded movies stored offline on this device will appear here.
            </p>
          ) : (
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {vaultItems.slice(0, 10).map(item => (
                <div
                  key={item.id}
                  className="rounded-lg border border-[#2b2a33]/14 bg-[#f7f1e1] px-2.5 py-2 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#2b2a33] truncate">{item.label}</div>
                    <div className="text-[10px] text-[#5d5560] tabular-nums">
                      {item.kind.replace('_', ' ')} · {formatByteSize(item.byteSize)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteVaultItem(item.id)}
                    className="dw-btn min-h-[30px] py-0.5 px-2 text-[11px] shrink-0"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
