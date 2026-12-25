import React, { useEffect, useMemo, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { fetchLocalVaultStatus, type LocalMacVaultStatus } from '../core/localMacVault';
import { createStorageAdapter } from '../core/storageAdapter';
import { Pic } from '../data/icons';
import { readStoredPin, writeStoredPin } from '../storage';
import type {
  CloudDriverId,
  CloudSyncConfig,
  Creation,
  GrownUpSafetyConfig,
  MakerProfile,
  Scene,
  StudioPreferences,
} from '../types';

interface GrownUpsScreenProps {
  creations: Creation[];
  scenes: Scene[];
  profiles: MakerProfile[];
  prefs: StudioPreferences;
  safety: GrownUpSafetyConfig;
  cloudConfig: CloudSyncConfig;
  calm: boolean;
  pinUnlocked: boolean;
  onPushLocalMacVault?: () => Promise<string>;
  onPullLocalMacVault?: () => Promise<string>;
  onUnlock: () => void;
  onLock: () => void;
  onToggleCalm: () => void;
  onHome: () => void;
  onOpenReleaseKit: () => void;
  onOpenDeviceSetup?: () => void;
  onUpdateSafety: (patch: Partial<GrownUpSafetyConfig>) => void;
  onUpdateCloudConfig: (patch: Partial<CloudSyncConfig>) => void;
  onDeleteProfile: (id: string) => void;
  onDeleteCreation: (id: string) => void;
  onDeleteScene: (id: string) => void;
  onResetStarters: () => void;
}

export function GrownUpsScreen({
  creations,
  scenes,
  profiles,
  prefs,
  safety,
  cloudConfig,
  calm,
  pinUnlocked,
  onPushLocalMacVault,
  onPullLocalMacVault,
  onUnlock,
  onLock,
  onToggleCalm,
  onHome,
  onOpenReleaseKit,
  onOpenDeviceSetup,
  onUpdateSafety,
  onUpdateCloudConfig,
  onDeleteProfile,
  onDeleteCreation,
  onDeleteScene,
  onResetStarters,
}: GrownUpsScreenProps) {
  const [storedPin, setStoredPin] = useState<string | null>(() => readStoredPin());
  const [pinInput, setPinInput] = useState('');
  const [message, setMessage] = useState('');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);
  const [syncBusy, setSyncBusy] = useState(false);
  const [macVaultStatus, setMacVaultStatus] = useState<LocalMacVaultStatus | null>(null);

  const normalizedDriver: CloudDriverId =
    cloudConfig.driver === 'firebase' ? 'local_mac' : cloudConfig.driver;

  const adapter = useMemo(
    () => createStorageAdapter({ ...cloudConfig, driver: normalizedDriver }),
    [cloudConfig, normalizedDriver]
  );
  const adapterInfo = useMemo(() => adapter.describe(), [adapter]);

  useEffect(() => {
    if (!pinUnlocked) return;
    let active = true;
    void fetchLocalVaultStatus().then(status => {
      if (active) setMacVaultStatus(status);
    });
    return () => {
      active = false;
    };
  }, [pinUnlocked, normalizedDriver]);

  function handlePinSubmit(e: React.FormEvent) {
    e.preventDefault();
    const cleaned = pinInput.replace(/\D/g, '');
    if (cleaned.length < 4 || cleaned.length > 8) {
      setMessage('Please enter 4 to 8 numbers.');
      return;
    }

    if (!storedPin) {
      writeStoredPin(cleaned);
      setStoredPin(cleaned);
      setPinInput('');
      setMessage('Parent PIN saved locally and unlocked for this visit.');
      onUnlock();
      return;
    }

    if (cleaned === storedPin) {
      setPinInput('');
      setMessage('Unlocked for this visit.');
      onUnlock();
    } else {
      setMessage('That PIN did not match. Try again.');
    }
  }

  function exportStudioJson() {
    const blob = new Blob(
      [
        JSON.stringify(
          { app: 'Doodlewood', exportedAt: new Date().toISOString(), profiles, creations, scenes },
          null,
          2
        ),
      ],
      { type: 'application/json' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'doodlewood-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  }

  async function refreshMacStatus() {
    const status = await fetchLocalVaultStatus();
    setMacVaultStatus(status);
    return status;
  }

  async function handleTestAdapter() {
    setSyncBusy(true);
    setSyncNotice(null);
    const res = await adapter.testConnection();
    if (normalizedDriver === 'local_mac') {
      await refreshMacStatus();
    }
    setSyncNotice(`${res.summary} ${res.details}`);
    setSyncBusy(false);
  }

  async function handlePushSnapshot() {
    setSyncBusy(true);
    setSyncNotice(null);
    try {
      if (normalizedDriver === 'local_mac' && onPushLocalMacVault) {
        const msg = await onPushLocalMacVault();
        await refreshMacStatus();
        setSyncNotice(msg);
      } else {
        const res = await adapter.pushSnapshot({
          studioId: 'local-family-studio',
          preferences: prefs,
          profiles,
          creations,
          scenes,
        });
        if (res.ok) {
          onUpdateCloudConfig({ lastSyncedAt: Date.now() });
        }
        setSyncNotice(`${res.summary} ${res.details}`);
      }
    } catch (err) {
      setSyncNotice(err instanceof Error ? err.message : 'Sync failed.');
    } finally {
      setSyncBusy(false);
    }
  }

  async function handlePullMacVault() {
    if (!onPullLocalMacVault) return;
    setSyncBusy(true);
    setSyncNotice(null);
    try {
      const msg = await onPullLocalMacVault();
      await refreshMacStatus();
      setSyncNotice(msg);
    } catch (err) {
      setSyncNotice(err instanceof Error ? err.message : 'Could not load from Mac Disk Vault.');
    } finally {
      setSyncBusy(false);
    }
  }

  return (
    <main className="dw-desk-shell" data-testid="grownups-screen">
      <TopBar
        title="Grown-ups Corner"
        icon="lock"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          pinUnlocked ? (
            <button type="button" onClick={onLock} className="dw-btn dw-btn-berry">
              <Pic name="lock" size={18} />
              <span>Lock drawer</span>
            </button>
          ) : null
        }
      />

      {!pinUnlocked ? (
        <section className="dw-dotted-sheet max-w-lg mx-auto p-6">
          <h2 className="m-0 text-xl font-bold text-[#2b2a33]">
            {storedPin ? 'Enter your Grown-up PIN' : 'Set a 4 to 8 digit Grown-up PIN'}
          </h2>
          <p className="m-0 mt-1.5 text-sm text-[#5d5560]">
            Deleting artwork, hardware safety switches, and Mac disk vault settings stay behind this local PIN so little hands never lose work by accident.
          </p>

          <form onSubmit={handlePinSubmit} className="mt-4 space-y-3">
            <label className="block">
              <span className="dw-head block text-sm font-bold text-[#2b2a33] mb-1">
                PIN (4 to 8 digits)
              </span>
              <input
                type="password"
                inputMode="numeric"
                pattern="[0-9]*"
                minLength={4}
                maxLength={8}
                value={pinInput}
                onChange={e => setPinInput(e.target.value)}
                placeholder="1234"
                data-testid="pin-input"
                className="w-full rounded-xl border-2 border-[#2b2a33]/25 bg-[#fffaf0] px-3.5 py-2.5 text-lg tracking-widest text-[#2b2a33]"
              />
            </label>
            {message && <p className="m-0 text-sm font-semibold text-[#e2574c]">{message}</p>}
            <button type="submit" data-testid="pin-submit" className="dw-btn dw-btn-leaf w-full">
              {storedPin ? 'Unlock Grown-ups drawer' : 'Save PIN and unlock'}
            </button>
          </form>
        </section>
      ) : (
        <div className="space-y-6">
          {/* Safety & Release Kit Bar */}
          <section className="dw-dotted-sheet p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="m-0 text-xl font-bold text-[#2b2a33]">Studio safety and backups</h2>
              <p className="m-0 mt-1 text-sm text-[#5d5560]">
                100% local &amp; vendor-free. Zero Google SDKs, zero Firebase, zero external font CDNs, and zero ads.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {onOpenDeviceSetup && (
                <button type="button" onClick={onOpenDeviceSetup} className="dw-btn dw-btn-sky">
                  <Pic name="compass" size={18} />
                  <span>Mac, iPhone &amp; iPad Setup</span>
                </button>
              )}
              <button type="button" onClick={onOpenReleaseKit} className="dw-btn dw-btn-leaf">
                <Pic name="export" size={18} />
                <span>Full-App Release Kit</span>
              </button>
              <button type="button" onClick={exportStudioJson} className="dw-btn dw-btn-sky">
                <Pic name="save" size={18} />
                <span>Quick JSON backup</span>
              </button>
              <button type="button" onClick={onResetStarters} className="dw-btn">
                Restore starter samples
              </button>
            </div>
          </section>

          {/* Kid Hardware & Craft Pack Safety Toggles */}
          <section className="dw-dotted-sheet p-5 space-y-3" data-testid="grownups-safety-controls">
            <h2 className="m-0 text-lg font-bold text-[#2b2a33]">
              Kid Microphone, Camera &amp; Pack Safety
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <label className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3 flex items-center justify-between gap-2 cursor-pointer">
                <div>
                  <div className="text-sm font-bold text-[#2b2a33]">Voiceover Microphone</div>
                  <div className="text-xs text-[#5d5560]">Allow recording narration in Books &amp; Stage</div>
                </div>
                <input
                  type="checkbox"
                  checked={safety.allowKidMicrophone}
                  onChange={e => onUpdateSafety({ allowKidMicrophone: e.target.checked })}
                />
              </label>
              <label className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3 flex items-center justify-between gap-2 cursor-pointer">
                <div>
                  <div className="text-sm font-bold text-[#2b2a33]">Photo-to-Cutout Camera</div>
                  <div className="text-xs text-[#5d5560]">Allow camera capture on device (offline only)</div>
                </div>
                <input
                  type="checkbox"
                  checked={safety.allowKidCamera}
                  onChange={e => onUpdateSafety({ allowKidCamera: e.target.checked })}
                />
              </label>
              <label className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3 flex items-center justify-between gap-2 cursor-pointer">
                <div>
                  <div className="text-sm font-bold text-[#2b2a33]">Craft Pack Imports</div>
                  <div className="text-xs text-[#5d5560]">Allow importing verified .doodlepack.json files</div>
                </div>
                <input
                  type="checkbox"
                  checked={safety.allowCraftPackImport}
                  onChange={e => onUpdateSafety({ allowCraftPackImport: e.target.checked })}
                />
              </label>
            </div>
          </section>

          {/* 100% Local & Provider-Agnostic Storage Adapter */}
          <section className="dw-dotted-sheet p-5 space-y-4" data-testid="grownups-cloud-adapter">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="m-0 text-lg font-bold text-[#2b2a33]">
                  Local Storage &amp; Mac Disk Vault (Google-Free)
                </h2>
                <p className="m-0 mt-1 text-xs text-[#5d5560]">
                  {adapterInfo.label}: {adapterInfo.note}
                </p>
              </div>
              <span className="rounded-lg border border-[#2b2a33]/20 bg-[#fffaf0] px-2.5 py-1 text-xs font-bold text-[#2b2a33]">
                {normalizedDriver === 'local_mac'
                  ? macVaultStatus?.available
                    ? 'Mac Disk Ready'
                    : 'Offline PWA Mode'
                  : adapterInfo.badge}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {(
                [
                  ['local', 'Browser Offline PWA', 'IndexedDB + localStorage (no server)'],
                  ['local_mac', 'Mac Local Disk Vault', 'Save & sync straight to your Mac SSD'],
                  ['cloudflare', 'Self-Hosted Endpoint', 'Optional custom HTTPS / Worker URL'],
                ] as const
              ).map(([driverKey, title, sub]) => (
                <button
                  key={driverKey}
                  type="button"
                  data-testid={`cloud-driver-${driverKey}`}
                  onClick={() => onUpdateCloudConfig({ driver: driverKey as CloudDriverId })}
                  className={`rounded-xl border-2 p-3 text-left ${
                    normalizedDriver === driverKey
                      ? 'border-[#3f9b5f] bg-[#d6f0c2]'
                      : 'border-[#2b2a33]/15 bg-[#fffaf0]'
                  }`}
                >
                  <div className="text-sm font-bold text-[#2b2a33]">{title}</div>
                  <div className="text-xs text-[#5d5560]">{sub}</div>
                </button>
              ))}
            </div>

            {normalizedDriver === 'local_mac' && (
              <div
                className="rounded-xl border-2 border-[#3f9b5f]/35 bg-[#fffaf0] p-4 space-y-3"
                data-testid="local-mac-vault-card"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#2b2a33]">
                      Mac Local Disk Vault (.doodlewood-data/vault.json)
                    </div>
                    <div className="text-xs text-[#5d5560]">
                      {macVaultStatus?.available
                        ? macVaultStatus.exists
                          ? `Saved on Mac disk (${(macVaultStatus.sizeBytes / 1024).toFixed(1)} KB · ${macVaultStatus.counts.creations} creations, ${macVaultStatus.counts.scenes} scenes, ${macVaultStatus.counts.mediaBlobs} media clips).`
                          : 'Connected to your Mac server! Click "Save Studio to Mac Disk" to create your first disk snapshot.'
                        : 'Static offline PWA mode detected. Run Doodlewood on your Mac to sync directly to disk across Mac, iPhone, and iPad.'}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    data-testid="mac-vault-push-btn"
                    disabled={syncBusy}
                    onClick={() => void handlePushSnapshot()}
                    className="dw-btn dw-btn-leaf min-h-[38px] py-1.5 px-3 text-xs"
                  >
                    {syncBusy ? 'Saving...' : 'Save Studio to Mac Disk'}
                  </button>
                  <button
                    type="button"
                    data-testid="mac-vault-pull-btn"
                    disabled={syncBusy}
                    onClick={() => void handlePullMacVault()}
                    className="dw-btn dw-btn-sky min-h-[38px] py-1.5 px-3 text-xs"
                  >
                    Load &amp; Merge from Mac Disk
                  </button>
                  <button
                    type="button"
                    disabled={syncBusy}
                    onClick={() => void handleTestAdapter()}
                    className="dw-btn min-h-[38px] py-1.5 px-3 text-xs"
                  >
                    Check Mac Server
                  </button>
                </div>
              </div>
            )}

            {normalizedDriver === 'cloudflare' && (
              <label className="block max-w-lg">
                <span className="block text-xs font-bold text-[#5d5560] mb-1">
                  Self-Hosted Sync URL (HTTPS)
                </span>
                <input
                  type="url"
                  value={cloudConfig.cloudflareWorkerUrl}
                  placeholder="https://studio-sync.your-domain.example"
                  onChange={e => onUpdateCloudConfig({ cloudflareWorkerUrl: e.target.value })}
                  className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33]"
                />
              </label>
            )}

            {normalizedDriver !== 'local_mac' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={syncBusy}
                  onClick={() => void handleTestAdapter()}
                  className="dw-btn min-h-[38px] py-1.5 px-3 text-xs"
                >
                  Test Storage
                </button>
                <button
                  type="button"
                  disabled={syncBusy}
                  onClick={() => void handlePushSnapshot()}
                  className="dw-btn dw-btn-sky min-h-[38px] py-1.5 px-3 text-xs"
                >
                  Verify / Sync Studio Snapshot
                </button>
              </div>
            )}

            {syncNotice && (
              <div
                data-testid="grownups-sync-notice"
                className="rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] p-3 text-xs font-semibold text-[#2b2a33]"
              >
                {syncNotice}
              </div>
            )}
          </section>

          {/* Family Maker Profiles Management */}
          <section className="dw-dotted-sheet p-5">
            <h2 className="m-0 mb-3 text-lg font-bold text-[#2b2a33]">
              Family Maker Profiles ({profiles.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {profiles.map(prof => (
                <div key={prof.id} className="dw-paper-card p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="dw-head text-sm font-bold truncate">{prof.name}</div>
                    <div className="text-xs text-[#5d5560] tabular-nums">
                      {prof.earnedBadgeIds.length} badges · {prof.completedChallengeDates.length} daily stamps
                    </div>
                  </div>
                  {profiles.length > 1 && (
                    <button
                      type="button"
                      aria-label={`Remove profile ${prof.name}`}
                      onClick={() => onDeleteProfile(prof.id)}
                      className="dw-btn dw-btn-berry min-h-[36px] px-2.5 py-1 text-xs"
                    >
                      <Pic name="trash" size={14} />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Shelf Creations Management */}
          <section className="dw-dotted-sheet p-5">
            <h2 className="m-0 mb-3 text-lg font-bold text-[#2b2a33]">
              Shelf creations ({creations.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {creations.map(cr => (
                <div key={cr.id} className="dw-paper-card p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={cr.thumb_url} alt={cr.name} className="h-12 w-12 object-contain rounded bg-[#f7f1e1] p-1" />
                    <div className="min-w-0">
                      <div className="dw-head text-sm font-bold truncate">{cr.name}</div>
                      <div className="text-xs text-[#5d5560]">{cr.kind}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${cr.name}`}
                    onClick={() => onDeleteCreation(cr.id)}
                    className="dw-btn dw-btn-berry min-h-[36px] px-2.5 py-1 text-xs"
                  >
                    <Pic name="trash" size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Stories and Songs Management */}
          <section className="dw-dotted-sheet p-5">
            <h2 className="m-0 mb-3 text-lg font-bold text-[#2b2a33]">
              Stories and songs ({scenes.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {scenes.map(sc => (
                <div key={sc.id} className="dw-paper-card p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="dw-head text-sm font-bold truncate">{sc.name}</div>
                    <div className="text-xs text-[#5d5560]">{sc.type}</div>
                  </div>
                  <button
                    type="button"
                    aria-label={`Delete ${sc.name}`}
                    onClick={() => onDeleteScene(sc.id)}
                    className="dw-btn dw-btn-berry min-h-[36px] px-2.5 py-1 text-xs"
                  >
                    <Pic name="trash" size={14} />
                    <span>Delete</span>
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
