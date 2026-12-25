import React, { useMemo, useState } from 'react';
import {
  buildReleaseKitFiles,
  buildReleaseKitZip,
  renderWhiteLabelIconSvg,
  sanitizeSlug,
  validateWhiteLabelConfig,
  whiteLabelIconDataUri,
} from '../core/releaseKitEngine';
import { audio } from '../core/music';
import { Pic } from '../data/icons';
import type {
  CloudDriverId,
  PersonalDeviceConfig,
  WhiteLabelConfig,
  WhiteLabelPlatforms,
} from '../types';

interface FullAppReleasePanelProps {
  config: WhiteLabelConfig;
  personalDeviceConfig?: PersonalDeviceConfig;
  calm: boolean;
  onUpdateConfig: (next: WhiteLabelConfig) => void;
  onAnnounce?: (msg: string) => void;
}

const PLATFORM_OPTIONS: {
  key: keyof WhiteLabelPlatforms;
  title: string;
  subtitle: string;
}[] = [
  { key: 'ios', title: 'iOS (Capacitor)', subtitle: 'App Store & iPadOS bundle' },
  { key: 'android', title: 'Android (Capacitor)', subtitle: 'Google Play & ChromeOS APK/AAB' },
  { key: 'desktopTauri', title: 'Desktop (Tauri v2)', subtitle: 'Lightweight macOS, Windows, Linux' },
  { key: 'desktopElectron', title: 'Desktop (Electron)', subtitle: 'Sandboxed cross-platform wrapper' },
  { key: 'webDocker', title: 'Self-Hosted (Docker)', subtitle: 'Node + Vite container & Compose' },
  { key: 'cloudflareEdge', title: 'Cloudflare Edge', subtitle: 'Pages/Workers + D1 SQLite + R2' },
];

export function FullAppReleasePanel({
  config,
  personalDeviceConfig,
  calm,
  onUpdateConfig,
  onAnnounce,
}: FullAppReleasePanelProps) {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const validation = useMemo(() => validateWhiteLabelConfig(config), [config]);
  const iconUri = useMemo(() => whiteLabelIconDataUri(config), [config]);
  const kitPreviewFiles = useMemo(
    () => buildReleaseKitFiles(config, personalDeviceConfig),
    [config, personalDeviceConfig]
  );
  const passedCount = validation.readinessChecks.filter(c => c.passed).length;

  function patch(partial: Partial<WhiteLabelConfig>) {
    onUpdateConfig({ ...config, ...partial });
  }

  function togglePlatform(key: keyof WhiteLabelPlatforms) {
    audio.playPaperTap(calm);
    onUpdateConfig({
      ...config,
      platforms: {
        ...config.platforms,
        [key]: !config.platforms[key],
      },
    });
  }

  function downloadBlob(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function handleDownloadReleaseKit() {
    if (!validation.valid) {
      setStatusMessage(validation.errors[0] || 'Please fix the highlighted brand fields first.');
      return;
    }
    setBusy(true);
    setStatusMessage(null);
    try {
      const kit = buildReleaseKitZip(config, personalDeviceConfig);
      const blob = new Blob([kit.zipBytes as BlobPart], { type: 'application/zip' });
      const filename = `${kit.slug}-release-kit.zip`;
      downloadBlob(blob, filename);
      const kb = (kit.zipBytes.byteLength / 1024).toFixed(1);
      const msg = `Built ${filename} with ${kit.fileCount} ready-to-build config files (${kb} KB).`;
      setStatusMessage(msg);
      audio.playTone(587.33, 'chime', 0.24);
      onAnnounce?.(msg);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Could not package Release Kit.');
    } finally {
      setBusy(false);
    }
  }

  function handleDownloadIconSvg() {
    const svg = renderWhiteLabelIconSvg(config);
    const slug = sanitizeSlug(config.appName);
    downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), `${slug}-app-icon.svg`);
    setStatusMessage(`Downloaded customized vector app icon (${slug}-app-icon.svg).`);
  }

  function handleDownloadPrivacyPolicy() {
    const file = kitPreviewFiles.find(f => f.path === 'store/privacy-policy.html');
    if (!file) return;
    const slug = sanitizeSlug(config.appName);
    downloadBlob(
      new Blob([typeof file.content === 'string' ? file.content : ''], { type: 'text/html' }),
      `${slug}-privacy-policy.html`
    );
    setStatusMessage(`Downloaded COPPA & Kids-Safe privacy policy (${slug}-privacy-policy.html).`);
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start" data-testid="full-app-release-panel">
      {/* LEFT: White-Label App Studio & Platform Targets */}
      <section className="lg:col-span-7 dw-dotted-sheet p-5 space-y-5">
        <div>
          <h2 className="m-0 text-xl font-bold text-[#2b2a33]">
            White-Label App Studio &amp; Platform Packager
          </h2>
          <p className="m-0 mt-1 text-xs text-[#5d5560]">
            Customize your standalone app name, bundle identifier, paper splash palette, and cloud target, then download a complete multi-platform Release Kit ZIP.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <label className="block">
            <span className="block text-xs font-bold text-[#5d5560] mb-1">App Display Name</span>
            <input
              type="text"
              data-testid="wl-app-name"
              value={config.appName}
              maxLength={42}
              onChange={e => patch({ appName: e.target.value })}
              className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33]"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-bold text-[#5d5560] mb-1">Reverse-DNS Bundle ID</span>
            <input
              type="text"
              data-testid="wl-bundle-id"
              value={config.bundleId}
              maxLength={64}
              onChange={e => patch({ bundleId: e.target.value.toLowerCase() })}
              placeholder="com.yourstudio.doodlewood"
              className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33]"
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="block text-xs font-bold text-[#5d5560] mb-1">Store Subtitle / Tagline</span>
            <input
              type="text"
              value={config.tagline}
              maxLength={80}
              onChange={e => patch({ tagline: e.target.value })}
              className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33]"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-bold text-[#5d5560] mb-1">Privacy Contact Email</span>
            <input
              type="email"
              value={config.privacyContactEmail}
              onChange={e => patch({ privacyContactEmail: e.target.value })}
              className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33]"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-bold text-[#5d5560] mb-1">Default Cloud Persistence Target</span>
            <select
              value={config.cloudTarget === 'firebase' ? 'local_mac' : config.cloudTarget}
              onChange={e => patch({ cloudTarget: e.target.value as CloudDriverId })}
              className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-bold text-[#2b2a33]"
            >
              <option value="local">Browser Offline PWA Only (Zero Cloud)</option>
              <option value="local_mac">Mac Local Disk Vault (Local SSD Sync)</option>
              <option value="cloudflare">Self-Hosted Endpoint (Cloudflare / Custom)</option>
            </select>
          </label>
        </div>

        {/* Palette Pickers */}
        <div className="grid grid-cols-3 gap-3 rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3">
          <label className="flex items-center gap-2.5 text-xs font-bold text-[#2b2a33] cursor-pointer">
            <input
              type="color"
              value={config.accentHex}
              onChange={e => patch({ accentHex: e.target.value })}
              className="h-9 w-9 rounded-lg border-2 border-[#2b2a33]/25 cursor-pointer"
            />
            <span>Brand Accent</span>
          </label>
          <label className="flex items-center gap-2.5 text-xs font-bold text-[#2b2a33] cursor-pointer">
            <input
              type="color"
              value={config.splashPaperHex}
              onChange={e => patch({ splashPaperHex: e.target.value })}
              className="h-9 w-9 rounded-lg border-2 border-[#2b2a33]/25 cursor-pointer"
            />
            <span>Splash Paper</span>
          </label>
          <label className="flex items-center gap-2.5 text-xs font-bold text-[#2b2a33] cursor-pointer">
            <input
              type="color"
              value={config.primaryInkHex}
              onChange={e => patch({ primaryInkHex: e.target.value })}
              className="h-9 w-9 rounded-lg border-2 border-[#2b2a33]/25 cursor-pointer"
            />
            <span>Storybook Ink</span>
          </label>
        </div>

        <label className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3 cursor-pointer">
          <div>
            <div className="text-sm font-bold text-[#2b2a33]">COPPA &amp; Apple Kids-Safe Mode</div>
            <div className="text-xs text-[#5d5560]">
              Enforces PIN-gated Grown-ups settings, zero ad SDKs, and on-device photo/audio processing.
            </div>
          </div>
          <input
            type="checkbox"
            checked={config.kidsSafeMode}
            onChange={e => patch({ kidsSafeMode: e.target.checked })}
            className="h-5 w-5"
          />
        </label>

        {/* Platform Target Matrix */}
        <div>
          <h3 className="m-0 mb-2 text-sm font-bold text-[#2b2a33]">
            Target Platforms Included in Release Kit
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {PLATFORM_OPTIONS.map(opt => {
              const active = config.platforms[opt.key];
              return (
                <button
                  key={opt.key}
                  type="button"
                  data-testid={`platform-toggle-${opt.key}`}
                  aria-pressed={active}
                  onClick={() => togglePlatform(opt.key)}
                  className={`rounded-xl border-2 p-2.5 text-left transition-colors flex items-center justify-between gap-2 ${
                    active
                      ? 'border-[#3f9b5f] bg-[#d6f0c2]'
                      : 'border-[#2b2a33]/15 bg-[#fffaf0]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#2b2a33]">{opt.title}</div>
                    <div className="text-[11px] text-[#5d5560] truncate">{opt.subtitle}</div>
                  </div>
                  <span className="text-xs font-bold text-[#2b2a33] shrink-0">
                    {active ? 'Included' : 'Off'}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* RIGHT: Live App Icon / Splash Preview + Readiness Checklist + Download Actions */}
      <aside className="lg:col-span-5 dw-dotted-sheet p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="m-0 text-lg font-bold text-[#2b2a33]">Live Store &amp; Device Preview</h2>
            <p className="m-0 text-xs text-[#5d5560] tabular-nums">
              {kitPreviewFiles.length} generated files · {passedCount}/{validation.readinessChecks.length} checks passed
            </p>
          </div>
        </div>

        {/* Tactile Splash + Icon Preview */}
        <div
          className="rounded-2xl border-3 border-[#2b2a33]/25 p-5 flex items-center gap-4 shadow-[4px_6px_0_rgba(58,36,14,0.22)]"
          style={{ backgroundColor: config.splashPaperHex, color: config.primaryInkHex }}
        >
          <img
            src={iconUri}
            alt={`${config.appName} icon preview`}
            className="h-20 w-20 rounded-2xl shrink-0 shadow-[2px_4px_0_rgba(43,42,51,0.28)]"
          />
          <div className="min-w-0">
            <div className="dw-head text-lg font-bold truncate">{config.appName || 'Untitled App'}</div>
            <div className="text-xs opacity-80 leading-snug">{config.tagline}</div>
            <div className="mt-1.5 text-[11px] font-mono opacity-75 truncate">{config.bundleId}</div>
          </div>
        </div>

        {validation.errors.length > 0 && (
          <div
            data-testid="release-kit-errors"
            className="rounded-xl border-2 border-[#e2574c] bg-[#ffebe8] p-3 text-xs font-bold text-[#a62d24] space-y-1"
          >
            {validation.errors.map((err, i) => (
              <div key={i}>{err}</div>
            ))}
          </div>
        )}

        {statusMessage && (
          <div
            data-testid="release-kit-status"
            className="rounded-xl border-2 border-[#3f9b5f] bg-[#d6f0c2] p-3 text-xs font-bold text-[#2b2a33]"
          >
            {statusMessage}
          </div>
        )}

        {/* Primary Download CTA */}
        <div className="space-y-2">
          <button
            type="button"
            data-testid="download-release-kit-zip"
            disabled={busy || !validation.valid}
            onClick={() => void handleDownloadReleaseKit()}
            className="dw-btn dw-btn-leaf w-full py-3 text-sm"
          >
            <Pic name="export" size={20} />
            <span>
              {busy
                ? 'Packaging Release Kit...'
                : `Download All-in-One Release Kit (${kitPreviewFiles.length} files .zip)`}
            </span>
          </button>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleDownloadIconSvg}
              className="dw-btn min-h-[40px] py-1.5 px-2.5 text-xs"
            >
              <Pic name="palette" size={16} />
              <span>Custom Icon (.svg)</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadPrivacyPolicy}
              className="dw-btn min-h-[40px] py-1.5 px-2.5 text-xs"
            >
              <Pic name="book" size={16} />
              <span>Privacy Policy (.html)</span>
            </button>
          </div>
        </div>

        {/* Store Readiness Checklist */}
        <div className="space-y-2 pt-2 border-t-2 border-dashed border-[#2b2a33]/15">
          <div className="text-xs font-bold text-[#5d5560]">App Store &amp; Release Readiness</div>
          {validation.readinessChecks.map(item => (
            <div
              key={item.id}
              className="rounded-xl border border-[#2b2a33]/15 bg-[#fffaf0] px-3 py-2 flex items-start justify-between gap-2"
            >
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#2b2a33]">{item.label}</div>
                <div className="text-[11px] text-[#5d5560]">{item.detail}</div>
              </div>
              <span
                className={`text-[11px] font-bold shrink-0 ${
                  item.passed ? 'text-[#286a3f]' : 'text-[#c83f35]'
                }`}
              >
                {item.passed ? 'Ready' : 'Fix'}
              </span>
            </div>
          ))}
        </div>

        {/* Included File Manifest Preview */}
        <div className="rounded-xl border border-[#2b2a33]/15 bg-[#fffaf0] p-3">
          <div className="text-xs font-bold text-[#2b2a33] mb-1.5">
            Files Bundled Inside This Release Kit ({kitPreviewFiles.length})
          </div>
          <div className="max-h-36 overflow-y-auto text-[11px] font-mono text-[#5d5560] space-y-0.5">
            {kitPreviewFiles.map(f => (
              <div key={f.path} className="truncate">
                {f.path}
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
}
