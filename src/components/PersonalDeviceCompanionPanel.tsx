import React, { useMemo, useState } from 'react';
import { audio } from '../core/music';
import {
  buildPersonalDeviceKitFiles,
  buildPersonalDeviceKitZip,
  buildPersonalTargetUrl,
  buildTailscaleCommands,
  normalizeCloudUrl,
  normalizeTailscaleHost,
  sanitizeLocalPort,
} from '../core/personalDeviceKit';
import { qrCodeDataUri, renderQrSvg } from '../core/qrEngine';
import { pickSupportedVideoMime } from '../core/storyVideoEngine';
import { Pic } from '../data/icons';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type { PersonalDeviceConfig, PersonalDevicePathId, WhiteLabelConfig } from '../types';

interface PersonalDeviceCompanionPanelProps {
  config: PersonalDeviceConfig;
  whiteLabelConfig: WhiteLabelConfig;
  calm: boolean;
  onUpdateConfig: (next: PersonalDeviceConfig) => void;
  onAnnounce?: (msg: string) => void;
}

const PATH_TABS: {
  id: PersonalDevicePathId;
  title: string;
  subtitle: string;
}[] = [
  {
    id: 'tailscale',
    title: 'Tailscale HTTPS',
    subtitle: 'Mac · Private $0 driver',
  },
  {
    id: 'cloud',
    title: 'Private Cloud',
    subtitle: 'Works while Mac sleeps',
  },
  {
    id: 'xcode',
    title: 'Xcode Native',
    subtitle: 'Mac · Capacitor sideload',
  },
];

export function PersonalDeviceCompanionPanel({
  config,
  whiteLabelConfig,
  calm,
  onUpdateConfig,
  onAnnounce,
}: PersonalDeviceCompanionPanelProps) {
  const { deviceEnv, isInstalled } = usePWAInstall();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const safeHost = useMemo(() => normalizeTailscaleHost(config.tailscaleHost), [config.tailscaleHost]);
  const safePort = useMemo(() => sanitizeLocalPort(config.localPort), [config.localPort]);
  const safeCloudUrl = useMemo(() => normalizeCloudUrl(config.cloudUrl), [config.cloudUrl]);
  const targetUrl = useMemo(() => buildPersonalTargetUrl(config), [config]);
  const tsCommands = useMemo(() => buildTailscaleCommands(config), [config]);
  const qrDataUri = useMemo(() => qrCodeDataUri(targetUrl, { fg: '#2b2a33', bg: '#fffaf0', quietZone: 4 }), [targetUrl]);
  const kitFiles = useMemo(
    () => buildPersonalDeviceKitFiles(config, whiteLabelConfig),
    [config, whiteLabelConfig]
  );
  const videoSupport = useMemo(() => pickSupportedVideoMime(), []);

  function patch(partial: Partial<PersonalDeviceConfig>) {
    onUpdateConfig({ ...config, ...partial });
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

  async function copyCommand(id: string, text: string) {
    audio.playPaperTap(calm);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setCopiedId(id);
      onAnnounce?.('Copied command to clipboard.');
      window.setTimeout(() => {
        setCopiedId(prev => (prev === id ? null : prev));
      }, 2000);
    } catch {
      setStatusMessage('Clipboard unavailable in this browser context; select and copy the command manually.');
    }
  }

  function handleDownloadPersonalKit() {
    setBusy(true);
    setStatusMessage(null);
    try {
      const kit = buildPersonalDeviceKitZip(config, whiteLabelConfig);
      const blob = new Blob([kit.zipBytes as BlobPart], { type: 'application/zip' });
      downloadBlob(blob, kit.filename);
      const kb = (kit.zipBytes.byteLength / 1024).toFixed(1);
      const msg = `Downloaded ${kit.filename} with ${kit.fileCount} personalized Mac scripts & guides (${kb} KB).`;
      setStatusMessage(msg);
      audio.playTone(587.33, 'chime', 0.22);
      onAnnounce?.(msg);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'Could not build personal device kit.');
    } finally {
      setBusy(false);
    }
  }

  function handleDownloadQrSvg() {
    audio.playPaperTap(calm);
    const svg = renderQrSvg(targetUrl, { fg: '#2b2a33', bg: '#fffaf0', quietZone: 4 });
    downloadBlob(new Blob([svg], { type: 'image/svg+xml' }), 'doodlewood-iphone-ipad-qr.svg');
    setStatusMessage(`Downloaded scannable QR card SVG for ${targetUrl}.`);
  }

  const deviceLabel =
    deviceEnv.deviceKind === 'iphone'
      ? 'iPhone Safari'
      : deviceEnv.deviceKind === 'ipad'
      ? 'iPad Safari'
      : deviceEnv.deviceKind === 'mac'
      ? 'Mac Desktop'
      : 'Desktop Browser';

  const slug =
    whiteLabelConfig.appName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 36) || 'doodlewood-studio';

  return (
    <div className="space-y-5" data-testid="personal-device-companion">
      {/* Live Device & Safari Readiness Bar */}
      <section
        aria-label="Current device readiness"
        data-testid="device-readiness-strip"
        className="dw-dotted-sheet px-5 py-4 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="min-w-0">
          <h2 className="m-0 text-lg font-bold text-[#2b2a33]">
            Local Mac PWA, iPhone &amp; iPad Companion (Google-Free)
          </h2>
          <p className="m-0 mt-0.5 text-xs text-[#5d5560] flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <span>
              Viewing on <strong className="text-[#2b2a33]">{deviceLabel}</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span className={deviceEnv.isSecureContext ? 'font-bold text-[#286a3f]' : 'font-bold text-[#c83f35]'}>
              {deviceEnv.isSecureContext ? 'HTTPS Secure Context Ready' : 'Plain HTTP (Use Tailscale HTTPS)'}
            </span>
            <span aria-hidden="true">·</span>
            <span>{isInstalled ? 'Installed Full-Screen PWA' : 'Browser Tab Mode'}</span>
            <span aria-hidden="true">·</span>
            <span>
              {videoSupport ? `Movie Recorder: ${videoSupport.extension.toUpperCase()}` : 'Offline Craft Exports Ready'}
            </span>
          </p>
        </div>

        <div className="text-xs text-[#5d5560] tabular-nums shrink-0">
          {kitFiles.length} tailored Mac scripts ready
        </div>
      </section>

      {deviceEnv.isPlainLanHttp && (
        <div
          role="alert"
          className="rounded-2xl border-2 border-[#e2574c] bg-[#ffebe8] px-4 py-3 text-xs font-bold text-[#8a231c]"
        >
          Safari disables offline Home Screen caching, Photo-to-Cutout camera access, and Voiceover microphone on plain LAN HTTP addresses. Use Tailscale HTTPS or Private Cloud below for full iPhone &amp; iPad features.
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT: Path Selector, Inputs & Tailored Mac Commands */}
        <section className="lg:col-span-7 dw-dotted-sheet p-5 space-y-5">
          {/* 3-Path Segmented Selector */}
          <div
            role="tablist"
            aria-label="Personal iPhone and iPad setup paths"
            className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-2xl border-2 border-[#2b2a33]/16 bg-[#eadfc9] p-1.5"
          >
            {PATH_TABS.map(tab => {
              const active = config.preferredPath === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  data-testid={`device-path-${tab.id}`}
                  onClick={() => {
                    audio.playPaperTap(calm);
                    patch({ preferredPath: tab.id });
                  }}
                  className={`min-h-[48px] rounded-xl px-3 py-2 text-left transition-colors ${
                    active
                      ? 'bg-[#2b2a33] text-[#fffaf0]'
                      : 'bg-[#fffaf0]/85 text-[#2b2a33] hover:bg-[#fffaf0]'
                  }`}
                >
                  <div className="text-xs sm:text-sm font-bold leading-tight">{tab.title}</div>
                  <div className={`text-[11px] mt-0.5 ${active ? 'text-[#f7f1e1]/80' : 'text-[#5d5560]'}`}>
                    {tab.subtitle}
                  </div>
                </button>
              );
            })}
          </div>

          {/* PATH 1: TAILSCALE HTTPS ON MAC */}
          {config.preferredPath === 'tailscale' && (
            <div className="space-y-4" data-testid="path-panel-tailscale">
              <div>
                <h3 className="m-0 text-base font-bold text-[#2b2a33]">
                  Tailscale HTTPS on Your Mac (Zero Apple Dev Fee)
                </h3>
                <p className="m-0 mt-1 text-xs text-[#5d5560] leading-relaxed">
                  Serves Doodlewood privately to your own iPhone and iPad over trusted Let&apos;s Encrypt HTTPS—unlocking full-screen Home Screen install, offline caching, camera cutouts, and microphone voiceovers with zero public exposure.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <label className="block sm:col-span-2">
                  <span className="block text-xs font-bold text-[#5d5560] mb-1">
                    Your Mac&apos;s Tailscale MagicDNS Hostname
                  </span>
                  <input
                    type="text"
                    data-testid="tailscale-host-input"
                    value={config.tailscaleHost}
                    onChange={e => patch({ tailscaleHost: e.target.value })}
                    placeholder="my-mac.tail1234.ts.net"
                    className="w-full min-h-[44px] rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-mono font-bold text-[#2b2a33]"
                  />
                </label>
                <label className="block">
                  <span className="block text-xs font-bold text-[#5d5560] mb-1">Local Port</span>
                  <input
                    type="number"
                    data-testid="tailscale-port-input"
                    min={1024}
                    max={65535}
                    value={config.localPort}
                    onChange={e => patch({ localPort: Number(e.target.value) || 3000 })}
                    className="w-full min-h-[44px] rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-mono font-bold text-[#2b2a33] tabular-nums"
                  />
                </label>
              </div>

              <label className="flex items-center justify-between gap-3 rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] px-3.5 py-2.5 cursor-pointer min-h-[48px]">
                <div>
                  <div className="text-xs font-bold text-[#2b2a33]">
                    Auto-start quietly when Mac logs in (macOS LaunchAgent)
                  </div>
                  <div className="text-[11px] text-[#5d5560]">
                    Includes <code>tailscale/com.doodlewood.studio.plist</code> for <code>~/Library/LaunchAgents/</code>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={config.autoStartOnMacLogin}
                  onChange={e => patch({ autoStartOnMacLogin: e.target.checked })}
                  className="h-5 w-5 shrink-0"
                />
              </label>

              {/* Step-by-step copyable commands */}
              <div className="space-y-2.5 pt-2 border-t-2 border-dashed border-[#2b2a33]/15">
                <div className="text-xs font-bold text-[#5d5560]">
                  Quick Mac Setup Commands (Run Once in Terminal)
                </div>

                {[
                  {
                    id: 'mac-local-pwa',
                    step: '00. Run 100% locally on your Mac (Local Fonts + Offline PWA + Mac Disk Vault)',
                    cmd: './mac-run-local.command',
                  },
                  {
                    id: 'ts-build-serve',
                    step: '01. Enable HTTPS in Tailscale Admin -> DNS, then publish port over HTTPS',
                    cmd: tsCommands.serveBg,
                  },
                  {
                    id: 'ts-start-app',
                    step: '02. Start Doodlewood production studio server on your Mac',
                    cmd: tsCommands.startDev,
                  },
                  {
                    id: 'ts-stop',
                    step: '03. Turn off private HTTPS sharing anytime',
                    cmd: tsCommands.stopServe,
                  },
                ].map(item => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#2b2a33]/16 bg-[#fffaf0] p-3 space-y-1.5"
                  >
                    <div className="text-xs font-bold text-[#2b2a33]">{item.step}</div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 min-w-0 overflow-x-auto rounded-lg bg-[#f2e8d4] px-2.5 py-2 text-xs font-mono text-[#2b2a33] whitespace-nowrap">
                        {item.cmd}
                      </code>
                      <button
                        type="button"
                        data-testid={`copy-${item.id}`}
                        onClick={() => void copyCommand(item.id, item.cmd)}
                        className="dw-btn min-h-[44px] py-1.5 px-3 text-xs shrink-0"
                      >
                        {copiedId === item.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PATH 2: ALWAYS-ON STATIC HTTPS HOST */}
          {config.preferredPath === 'cloud' && (
            <div className="space-y-4" data-testid="path-panel-cloud">
              <div>
                <h3 className="m-0 text-base font-bold text-[#2b2a33]">
                  Always-On Static HTTPS Host (Zero Google / Zero Firebase)
                </h3>
                <p className="m-0 mt-1 text-xs text-[#5d5560] leading-relaxed">
                  Deploy the self-contained offline PWA (with all 10 local fonts and assets bundled inside <code>dist/</code>) to Cloudflare Pages or any static HTTPS host (Caddy, Nginx, Synology NAS, Netlify) so your iPhone and iPad can open it even while your Mac sleeps.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    ['cloudflare', 'Cloudflare Pages', 'Fast free HTTPS edge host'],
                    ['static_host', 'Any Static HTTPS Host', 'Caddy, Nginx, NAS, Netlify'],
                  ] as const
                ).map(([prov, label, desc]) => (
                  <button
                    key={prov}
                    type="button"
                    data-testid={`cloud-provider-${prov}`}
                    aria-pressed={config.cloudProvider === prov}
                    onClick={() => {
                      audio.playPaperTap(calm);
                      patch({ cloudProvider: prov });
                    }}
                    className={`min-h-[48px] rounded-xl border-2 px-3 py-2 text-left transition-colors ${
                      config.cloudProvider === prov
                        ? 'border-[#3f9b5f] bg-[#d6f0c2]'
                        : 'border-[#2b2a33]/16 bg-[#fffaf0]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#2b2a33]">{label}</div>
                    <div className="text-[11px] text-[#5d5560]">{desc}</div>
                  </button>
                ))}
              </div>

              <label className="block">
                <span className="block text-xs font-bold text-[#5d5560] mb-1">
                  Your Static HTTPS URL (updates QR card)
                </span>
                <input
                  type="url"
                  data-testid="cloud-url-input"
                  value={config.cloudUrl}
                  onChange={e => patch({ cloudUrl: e.target.value })}
                  placeholder="https://doodlewood-studio.pages.dev"
                  className="w-full min-h-[44px] rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-sm font-mono font-bold text-[#2b2a33]"
                />
              </label>

              <div className="space-y-2.5 pt-2 border-t-2 border-dashed border-[#2b2a33]/15">
                <div className="text-xs font-bold text-[#5d5560]">
                  One-Command Mac Build ({config.cloudProvider === 'static_host' ? 'Static PWA' : 'Cloudflare'})
                </div>
                {(config.cloudProvider === 'static_host'
                  ? [
                      {
                        id: 'static-build',
                        step: '01. Build self-contained static PWA into ./dist (upload dist/ to any HTTPS host)',
                        cmd: 'npm run build && npx vite preview --port 3000 --host',
                      },
                    ]
                  : [
                      {
                        id: 'cf-deploy',
                        step: '01. Build and publish to Cloudflare Pages over automatic HTTPS',
                        cmd: `npm run build && npx wrangler pages deploy dist --project-name "${slug}"`,
                      },
                    ]
                ).map(item => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-[#2b2a33]/16 bg-[#fffaf0] p-3 space-y-1.5"
                  >
                    <div className="text-xs font-bold text-[#2b2a33]">{item.step}</div>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 min-w-0 overflow-x-auto rounded-lg bg-[#f2e8d4] px-2.5 py-2 text-xs font-mono text-[#2b2a33] whitespace-nowrap">
                        {item.cmd}
                      </code>
                      <button
                        type="button"
                        data-testid={`copy-${item.id}`}
                        onClick={() => void copyCommand(item.id, item.cmd)}
                        className="dw-btn min-h-[44px] py-1.5 px-3 text-xs shrink-0"
                      >
                        {copiedId === item.id ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>
                ))}
                <p className="m-0 text-[11px] text-[#5d5560]">
                  Resolved URL: <strong className="font-mono text-[#2b2a33]">{safeCloudUrl}</strong>. All fonts, exports, Print Studio, and offline crafts run 100% locally in your browser with zero Google or Firebase calls.
                </p>
              </div>
            </div>
          )}

          {/* PATH 3: NATIVE XCODE + CAPACITOR ON MAC */}
          {config.preferredPath === 'xcode' && (
            <div className="space-y-4" data-testid="path-panel-xcode">
              <div>
                <h3 className="m-0 text-base font-bold text-[#2b2a33]">
                  Native iPhone &amp; iPad App via Xcode + Capacitor (Mac)
                </h3>
                <p className="m-0 mt-1 text-xs text-[#5d5560] leading-relaxed">
                  Wraps your offline Doodlewood bundle into a genuine iOS/iPadOS app you install straight from Xcode over USB or Wi-Fi—with pre-wired Camera, Microphone, Photos, and full iPad multitasking permissions.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(
                  [
                    ['free', 'Free Personal Apple ID', 'Works today · Re-click Run every 7 days'],
                    ['developer', 'Apple Developer ($99/yr)', '1-year signing + private TestFlight'],
                  ] as const
                ).map(([mode, label, desc]) => (
                  <button
                    key={mode}
                    type="button"
                    data-testid={`apple-team-${mode}`}
                    aria-pressed={config.appleTeamType === mode}
                    onClick={() => {
                      audio.playPaperTap(calm);
                      patch({ appleTeamType: mode });
                    }}
                    className={`min-h-[48px] rounded-xl border-2 px-3 py-2 text-left transition-colors ${
                      config.appleTeamType === mode
                        ? 'border-[#3d8fd6] bg-[#cfe3f8]'
                        : 'border-[#2b2a33]/16 bg-[#fffaf0]'
                    }`}
                  >
                    <div className="text-xs font-bold text-[#2b2a33]">{label}</div>
                    <div className="text-[11px] text-[#5d5560]">{desc}</div>
                  </button>
                ))}
              </div>

              <div className="rounded-xl border border-[#2b2a33]/16 bg-[#fffaf0] p-3 space-y-2">
                <div className="text-xs font-bold text-[#2b2a33]">
                  01. Run the automated Mac Xcode setup script from your project folder
                </div>
                <div className="flex items-center gap-2">
                  <code className="flex-1 min-w-0 overflow-x-auto rounded-lg bg-[#f2e8d4] px-2.5 py-2 text-xs font-mono text-[#2b2a33] whitespace-nowrap">
                    bash mobile/setup-ios-xcode-mac.sh
                  </code>
                  <button
                    type="button"
                    data-testid="copy-xcode-cmd"
                    onClick={() => void copyCommand('xcode-cmd', 'bash mobile/setup-ios-xcode-mac.sh')}
                    className="dw-btn min-h-[44px] py-1.5 px-3 text-xs shrink-0"
                  >
                    {copiedId === 'xcode-cmd' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <ol className="m-0 pl-5 space-y-1 text-xs text-[#5d5560]">
                  <li>
                    In Xcode, open <strong className="text-[#2b2a33]">App -&gt; Signing &amp; Capabilities</strong> and pick your Apple ID Team for bundle <code className="text-[#2b2a33]">{whiteLabelConfig.bundleId}</code>.
                  </li>
                  <li>
                    Plug in your iPhone or iPad (or enable Wi-Fi debugging), select your device in the top bar, and press <strong className="text-[#2b2a33]">Cmd+R</strong>.
                  </li>
                  <li>
                    First install only: on your iPhone/iPad open <strong className="text-[#2b2a33]">Settings -&gt; General -&gt; VPN &amp; Device Management</strong> and tap Trust. Free Apple IDs can double-click <code className="text-[#2b2a33]">mobile/refresh-ios-sideload.command</code> every 7 days for a 25-second refresh.
                  </li>
                </ol>
              </div>
            </div>
          )}
        </section>

        {/* RIGHT: Live Offline QR Card + Personal Mac Kit ZIP + Safari Add-to-Home-Screen Guide */}
        <aside className="lg:col-span-5 dw-dotted-sheet p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="m-0 text-base font-bold text-[#2b2a33]">
                Scan on iPhone or iPad Camera
              </h3>
              <p className="m-0 text-xs text-[#5d5560]">
                100% offline QR · never leaves your Mac
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadQrSvg}
              className="dw-btn min-h-[40px] py-1 px-2.5 text-xs shrink-0"
            >
              Save QR
            </button>
          </div>

          {/* Live Scannable Offline QR Card */}
          <div className="rounded-2xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] p-4 flex flex-col sm:flex-row items-center gap-4">
            <img
              src={qrDataUri}
              alt={`Offline QR code for ${targetUrl}`}
              data-testid="personal-device-qr"
              className="h-36 w-36 rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] shrink-0"
            />
            <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
              <div className="text-xs font-bold text-[#5d5560]">
                {config.preferredPath === 'cloud'
                  ? 'Private Cloud HTTPS Link'
                  : config.preferredPath === 'xcode'
                  ? 'Tailscale Safari Fallback Link'
                  : 'Private Tailscale HTTPS Link'}
              </div>
              <div
                data-testid="personal-target-url"
                className="text-xs font-mono font-bold text-[#2b2a33] break-all"
              >
                {targetUrl}
              </div>
              <button
                type="button"
                data-testid="copy-target-url"
                onClick={() => void copyCommand('target-url', targetUrl)}
                className="dw-btn dw-btn-sky min-h-[40px] py-1.5 px-3 text-xs w-full sm:w-auto"
              >
                {copiedId === 'target-url' ? 'Copied Link' : 'Copy HTTPS Link'}
              </button>
            </div>
          </div>

          {statusMessage && (
            <div
              data-testid="personal-kit-status"
              className="rounded-xl border-2 border-[#3f9b5f] bg-[#d6f0c2] p-3 text-xs font-bold text-[#2b2a33]"
            >
              {statusMessage}
            </div>
          )}

          {/* Primary Download CTA */}
          <button
            type="button"
            data-testid="download-personal-mac-kit"
            disabled={busy}
            onClick={handleDownloadPersonalKit}
            className="dw-btn dw-btn-leaf w-full min-h-[48px] py-3 px-4 text-sm"
          >
            <Pic name="export" size={20} />
            <span className="truncate">
              {busy
                ? 'Packaging Mac Kit...'
                : `Download Mac Companion Kit (${kitFiles.length} files .zip)`}
            </span>
          </button>

          {/* iPhone vs iPad Safari Install Cheat Sheet */}
          <div className="rounded-xl border border-[#2b2a33]/16 bg-[#fffaf0] p-3.5 space-y-2">
            <div className="text-xs font-bold text-[#2b2a33]">
              Install Full-Screen on Safari (No App Store Needed)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs text-[#5d5560]">
              <div>
                <div className="font-bold text-[#2b2a33]">On iPhone</div>
                <div>Open your HTTPS link in Safari, tap Share at the bottom center, then Add to Home Screen.</div>
              </div>
              <div>
                <div className="font-bold text-[#2b2a33]">On iPad</div>
                <div>Open your HTTPS link in Safari, tap Share in the top-right address bar, then Add to Home Screen.</div>
              </div>
            </div>
          </div>

          {/* Bundled Scripts Preview */}
          <div className="rounded-xl border border-[#2b2a33]/15 bg-[#fffaf0] p-3">
            <div className="text-xs font-bold text-[#2b2a33] mb-1.5">
              Included in Mac Companion ZIP ({kitFiles.length} files · Host {safeHost}:{safePort})
            </div>
            <div className="max-h-32 overflow-y-auto text-[11px] font-mono text-[#5d5560] space-y-0.5">
              {kitFiles.map(f => (
                <div key={f.path} className="truncate">
                  {f.path}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
