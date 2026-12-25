import React, { useState } from 'react';
import { assetUrl } from '../core/assetUrl';
import { Pic } from '../data/icons';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  showGuideFallback?: boolean;
  className?: string;
  onOpenDeviceSetup?: () => void;
}

export function PWAInstallButton({
  compact = false,
  showGuideFallback = false,
  className = '',
  onOpenDeviceSetup,
}: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, isIPad, deviceEnv, install } = usePWAInstall();
  const [guideOpen, setGuideOpen] = useState(false);

  if (isInstalled) return null;
  if (!isInstallable && !isIOS && !showGuideFallback) return null;

  async function handleClick() {
    if (isInstallable) {
      await install();
      return;
    }
    setGuideOpen(true);
  }

  const buttonLabel = compact
    ? isIPad
      ? 'Install on iPad'
      : isIOS
      ? 'Install on iPhone'
      : 'Install App'
    : 'Install Doodlewood App';

  return (
    <>
      <button
        type="button"
        data-testid="pwa-install-btn"
        onClick={() => void handleClick()}
        className={`dw-btn dw-btn-sky ${compact ? 'min-h-[40px] py-1.5 px-3 text-xs' : 'text-sm'} ${className}`}
      >
        <Pic name="export" size={compact ? 16 : 18} />
        <span>{buttonLabel}</span>
      </button>

      {guideOpen && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-[#2b2a33]/55 p-4 no-print"
          role="dialog"
          aria-modal="true"
          aria-label="Install Doodlewood on iPhone, iPad, or Mac"
          data-testid="pwa-install-guide"
          onClick={() => setGuideOpen(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="dw-dotted-sheet w-full max-w-md p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-2 border-b-2 border-dashed border-[#2b2a33]/18 pb-2.5">
              <div className="flex items-center gap-2.5">
                <img
                  src={assetUrl('pwa-192x192.png')}
                  alt="Doodlewood icon"
                  className="h-10 w-10 rounded-xl border-2 border-[#2b2a33]/20"
                />
                <div>
                  <h2 className="m-0 text-lg font-bold text-[#2b2a33]">
                    {isIPad
                      ? 'Install on iPad'
                      : isIOS
                      ? 'Install on iPhone'
                      : 'Install Doodlewood'}
                  </h2>
                  <p className="m-0 text-xs text-[#5d5560]">
                    Full-screen offline craft studio with your saved shelf
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="dw-btn min-h-[38px] py-1 px-2.5 text-xs"
              >
                Close
              </button>
            </div>

            {deviceEnv.isPlainLanHttp && (
              <div className="rounded-xl border-2 border-[#e2574c] bg-[#ffebe8] p-3 text-xs font-bold text-[#8a231c]">
                Plain LAN HTTP detected. Open Doodlewood via Tailscale HTTPS or Private Cloud HTTPS so Safari enables full offline caching, camera cutouts, and microphone voiceovers.
              </div>
            )}

            {isIPad ? (
              <ol className="m-0 pl-5 space-y-2 text-sm text-[#2b2a33]">
                <li>
                  In Safari on iPad, tap the <strong>Share</strong> icon in the <strong>top-right address bar</strong>.
                </li>
                <li>
                  Tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong>Add</strong> to launch Doodlewood full-screen with Apple Pencil &amp; touch support.
                </li>
              </ol>
            ) : isIOS ? (
              <ol className="m-0 pl-5 space-y-2 text-sm text-[#2b2a33]">
                <li>
                  In Safari on iPhone, tap the <strong>Share</strong> icon at the <strong>bottom center toolbar</strong>.
                </li>
                <li>
                  Scroll down and tap <strong>Add to Home Screen</strong>.
                </li>
                <li>
                  Tap <strong>Add</strong> to launch Doodlewood full-screen like a native studio.
                </li>
              </ol>
            ) : (
              <ol className="m-0 pl-5 space-y-2 text-sm text-[#2b2a33]">
                <li>
                  <strong>macOS Safari (Sonoma &amp; Sequoia):</strong> In the top menu bar click <strong>File -&gt; Add to Dock...</strong> to install Doodlewood as a standalone Mac app.
                </li>
                <li>
                  <strong>macOS Chrome, Edge, or Brave:</strong> Click the <strong>Install App</strong> icon on the right side of the address bar.
                </li>
                <li>
                  All 10 studio fonts, artwork, Print Studio, and exports are bundled locally with zero Google or Firebase dependencies. To also install on <strong>iPhone &amp; iPad</strong>, open Mac Device Setup below.
                </li>
              </ol>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              {onOpenDeviceSetup ? (
                <button
                  type="button"
                  data-testid="open-device-setup-from-install"
                  onClick={() => {
                    setGuideOpen(false);
                    onOpenDeviceSetup();
                  }}
                  className="dw-btn dw-btn-sky min-h-[42px] py-1.5 px-3 text-xs"
                >
                  iPhone &amp; iPad Mac Setup
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="dw-btn dw-btn-leaf min-h-[42px] py-1.5 px-4 text-xs"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
