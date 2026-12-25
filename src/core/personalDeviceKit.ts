import type { PersonalDeviceConfig, WhiteLabelConfig } from '../types';
import { createZipArchive, type ZipEntryInput } from './zipEngine';

export const DEFAULT_PERSONAL_DEVICE_CONFIG: PersonalDeviceConfig = {
  preferredPath: 'tailscale',
  tailscaleHost: 'my-mac.tail1234.ts.net',
  localPort: 3000,
  cloudUrl: 'https://doodlewood-studio.pages.dev',
  cloudProvider: 'cloudflare',
  autoStartOnMacLogin: true,
  appleTeamType: 'free',
};

export interface DeviceEnvironmentSnapshot {
  deviceKind: 'iphone' | 'ipad' | 'mac' | 'other';
  isIOS: boolean;
  isIPad: boolean;
  isIPhone: boolean;
  isTouchCapable: boolean;
  isStandalonePWA: boolean;
  isSecureContext: boolean;
  isLocalhost: boolean;
  isPlainLanHttp: boolean;
  serviceWorkerSupported: boolean;
  mediaDevicesSupported: boolean;
  origin: string;
}

/**
 * Pure, testable iOS/iPadOS/Mac environment classifier.
 * Correctly catches iPadOS 13+ desktop Safari (reports "Macintosh" UA with maxTouchPoints > 1).
 */
export function classifyDeviceEnvironment(input: {
  userAgent: string;
  platform?: string;
  maxTouchPoints?: number;
  protocol?: string;
  hostname?: string;
  origin?: string;
  isSecureContext?: boolean;
  standaloneMatch?: boolean;
  navigatorStandalone?: boolean;
  hasServiceWorker?: boolean;
  hasMediaDevices?: boolean;
}): DeviceEnvironmentSnapshot {
  const ua = input.userAgent || '';
  const platform = input.platform || '';
  const touchPoints = input.maxTouchPoints ?? 0;

  const isIPhone = /iPhone|iPod/i.test(ua);
  const isClassicIPad = /iPad/i.test(ua);
  const isIPadOSDesktop =
    !isIPhone &&
    (/Macintosh/i.test(ua) || platform === 'MacIntel') &&
    touchPoints > 1;
  const isIPad = isClassicIPad || isIPadOSDesktop;
  const isIOS = isIPhone || isIPad;
  const isMac = !isIOS && (/Macintosh|Mac OS X/i.test(ua) || /Mac/i.test(platform));

  const deviceKind: DeviceEnvironmentSnapshot['deviceKind'] = isIPhone
    ? 'iphone'
    : isIPad
    ? 'ipad'
    : isMac
    ? 'mac'
    : 'other';

  const protocol = input.protocol ?? 'https:';
  const hostname = (input.hostname ?? '').toLowerCase();
  const isLocalhost =
    hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1';
  const isSecureContext =
    typeof input.isSecureContext === 'boolean'
      ? input.isSecureContext
      : protocol === 'https:' || isLocalhost;
  const isPlainLanHttp = protocol === 'http:' && !isLocalhost;

  return {
    deviceKind,
    isIOS,
    isIPad,
    isIPhone,
    isTouchCapable: isIOS || touchPoints > 0,
    isStandalonePWA: Boolean(input.standaloneMatch || input.navigatorStandalone),
    isSecureContext,
    isLocalhost,
    isPlainLanHttp,
    serviceWorkerSupported: Boolean(input.hasServiceWorker),
    mediaDevicesSupported: Boolean(input.hasMediaDevices) && isSecureContext,
    origin: input.origin ?? '',
  };
}

export function normalizeTailscaleHost(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/\/.*$/, '')
    .replace(/:\d+$/, '')
    .replace(/[^a-z0-9.-]/g, '');
  return cleaned || 'my-mac.tail1234.ts.net';
}

export function sanitizeLocalPort(port: number): number {
  if (!Number.isFinite(port)) return 3000;
  return Math.max(1024, Math.min(65535, Math.round(port)));
}

export function normalizeCloudUrl(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, '');
  if (!trimmed) return 'https://doodlewood-studio.pages.dev';
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/\/+$/, '');
  }
  return `https://${trimmed.replace(/^\/+/, '').replace(/\/+$/, '')}`;
}

export function buildPersonalTargetUrl(config: PersonalDeviceConfig): string {
  if (config.preferredPath === 'cloud') {
    return normalizeCloudUrl(config.cloudUrl);
  }
  const host = normalizeTailscaleHost(config.tailscaleHost);
  return `https://${host}`;
}

export function buildTailscaleCommands(config: PersonalDeviceConfig): {
  serveBg: string;
  startDev: string;
  stopServe: string;
  statusCmd: string;
} {
  const port = sanitizeLocalPort(config.localPort);
  return {
    serveBg: `tailscale serve --bg ${port}`,
    startDev: `PORT=${port} NODE_ENV=production npx tsx server.ts`,
    stopServe: `tailscale serve --https=443 off`,
    statusCmd: `tailscale serve status`,
  };
}

export function buildPersonalDeviceKitFiles(
  personal: PersonalDeviceConfig,
  whiteLabel: WhiteLabelConfig
): ZipEntryInput[] {
  const host = normalizeTailscaleHost(personal.tailscaleHost);
  const port = sanitizeLocalPort(personal.localPort);
  const cloudUrl = normalizeCloudUrl(personal.cloudUrl);
  const safeAppName = whiteLabel.appName.trim() || 'Doodlewood Studio';
  const safeBundleId = whiteLabel.bundleId.trim() || 'com.doodlewood.craftstudio';
  const slug =
    safeAppName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 36) || 'doodlewood-studio';

  const files: ZipEntryInput[] = [];

  // 0a. One-click 100% Local Mac Offline PWA + Disk Vault Launcher
  files.push({
    path: 'mac-local/install-and-run-mac.command',
    content: `#!/usr/bin/env bash
set -euo pipefail

# Double-click on your Mac to build & run ${safeAppName} 100% locally (Zero Google, Zero Firebase)
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

PORT="${port}"

echo "============================================================"
echo "  ${safeAppName} — 100% Local Mac & Offline PWA Host"
echo "  Zero Google · Zero Firebase · All Fonts Bundled Locally"
echo "============================================================"

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js not found. Install via Homebrew: brew install node"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "Installing local dependencies..."
  npm ci || npm install
fi

echo "Building self-contained offline PWA bundle (dist/)..."
npm run build

echo ""
echo "Opening http://localhost:$PORT ..."
echo "Local Disk Vault path: $PROJECT_ROOT/.doodlewood-data/vault.json"
echo "Mac Safari PWA install: File -> Add to Dock..."
echo ""

(sleep 2 && open "http://localhost:$PORT" >/dev/null 2>&1 || true) &
NODE_ENV=production PORT="$PORT" npx tsx server.ts
`,
  });

  // 0b. Pure Static Offline PWA Builder for Mac
  files.push({
    path: 'mac-local/build-static-pwa.command',
    content: `#!/usr/bin/env bash
set -euo pipefail

# Builds a completely static, self-contained offline PWA in ./dist (zero backend required)
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

if [ ! -d "node_modules" ]; then
  npm ci || npm install
fi

npm run build
echo ""
echo "Built static offline PWA into ./dist with all 10 studio fonts and Workbox service worker."
echo "Preview locally with: npx vite preview --port ${port} --host"
`,
  });

  // 1. Double-clickable macOS Tailscale HTTPS launcher
  files.push({
    path: 'tailscale/start-doodlewood-tailscale.command',
    content: `#!/usr/bin/env bash
set -euo pipefail

# Double-click this file on your Mac (or run: bash tailscale/start-doodlewood-tailscale.command)
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

PORT="${port}"
TAILSCALE_HOST="${host}"

echo "=================================================="
echo "  ${safeAppName} — Personal Tailscale HTTPS Host"
echo "  100% Local Resources · Mac Disk Vault Enabled"
echo "=================================================="

if ! command -v node >/dev/null 2>&1; then
  echo "Node.js not found. Install via Homebrew: brew install node"
  exit 1
fi

if ! command -v tailscale >/dev/null 2>&1; then
  echo "Tailscale CLI not found in PATH."
  echo "Install Tailscale from https://tailscale.com/download/mac or: brew install --cask tailscale"
  exit 1
fi

if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..."
  npm ci || npm install
fi

if [ ! -d "dist" ]; then
  echo "Building production web bundle (dist/)..."
  npm run build
fi

echo "Publishing local port $PORT over private Tailscale HTTPS..."
tailscale serve --bg "$PORT" || {
  echo "Tip: Enable HTTPS Certificates in https://login.tailscale.com/admin/dns first."
  exit 1
}

echo ""
echo "Ready! Open this private HTTPS link on your iPhone or iPad Safari:"
echo "  https://$TAILSCALE_HOST"
echo ""
echo "Then tap Share -> Add to Home Screen for full-screen offline crafting."
echo "Use Grown-ups -> Mac Local Disk Vault to sync Mac, iPhone, and iPad directly to your Mac SSD."
echo "Press Ctrl+C to stop the studio server."
echo ""

NODE_ENV=production PORT="$PORT" npx tsx server.ts
`,
  });

  // 2. Clean stop script for macOS
  files.push({
    path: 'tailscale/stop-doodlewood-tailscale.command',
    content: `#!/usr/bin/env bash
set -euo pipefail

echo "Stopping Tailscale HTTPS proxy for ${safeAppName}..."
tailscale serve --https=443 off || tailscale serve reset || true
pkill -f "tsx server.ts" || true
echo "Stopped cleanly."
`,
  });

  // 3. macOS launchd LaunchAgent for automatic background startup on login
  files.push({
    path: 'tailscale/com.doodlewood.studio.plist',
    content: `<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>Label</key>
  <string>${safeBundleId}.tailscale-host</string>
  <key>ProgramArguments</key>
  <array>
    <string>/usr/bin/env</string>
    <string>npx</string>
    <string>tsx</string>
    <string>server.ts</string>
  </array>
  <key>WorkingDirectory</key>
  <string>/Users/YOUR_MAC_USERNAME/doodlewood</string>
  <key>EnvironmentVariables</key>
  <dict>
    <key>NODE_ENV</key>
    <string>production</string>
    <key>PORT</key>
    <string>${port}</string>
    <key>PATH</key>
    <string>/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin</string>
  </dict>
  <key>RunAtLoad</key>
  <true/>
  <key>KeepAlive</key>
  <true/>
  <key>StandardOutPath</key>
  <string>/tmp/doodlewood-studio.log</string>
  <key>StandardErrorPath</key>
  <string>/tmp/doodlewood-studio.err.log</string>
</dict>
</plist>
`,
  });

  // 4. Static HTTPS Deploy Script (Cloudflare Pages — zero Google, zero Firebase)
  files.push({
    path: 'personal-cloud/deploy-cloudflare.sh',
    content: `#!/usr/bin/env bash
set -euo pipefail

# Always-on HTTPS deploy to Cloudflare Pages (100% Google-free & Firebase-free)
npm ci || npm install
npm run build
npx wrangler pages deploy dist --project-name "${slug}"

echo ""
echo "Deployed! Open your Cloudflare HTTPS URL on iPhone & iPad Safari -> Share -> Add to Home Screen."
echo "Configured target URL: ${cloudUrl}"
`,
  });

  // 4b. Vendor-free optional Cloudflare Pages Function (supports any OpenAI-compatible LLM or offline fallback)
  files.push({
    path: 'personal-cloud/functions/api/nl/interpret.ts',
    content: `/**
 * Vendor-agnostic Cloudflare Pages Function for ${safeAppName}
 * Zero Google / Zero Firebase dependencies.
 * Optionally set LOCAL_LLM_URL (any OpenAI-compatible endpoint) + LOCAL_LLM_MODEL in Pages settings.
 */
interface Env {
  LOCAL_LLM_URL?: string;
  LOCAL_LLM_MODEL?: string;
}

export const onRequestPost = async (context: { request: Request; env: Env }): Promise<Response> => {
  const body = (await context.request.json().catch(() => ({}))) as {
    command?: string;
    activeRoute?: string;
  };
  const command = (body.command || '').trim();
  if (!command) {
    return new Response(JSON.stringify({ error: 'Command text is required.' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const endpointBase = (context.env.LOCAL_LLM_URL || '').trim().replace(/\\/+$/, '');
  if (endpointBase) {
    try {
      const res = await fetch(\`\${endpointBase}/chat/completions\`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: context.env.LOCAL_LLM_MODEL || 'llama3.2',
          temperature: 0.2,
          messages: [
            {
              role: 'system',
              content:
                'You are the Doodlewood craft studio helper. Reply warmly in 1 short plain sentence suggesting a studio room.',
            },
            {
              role: 'user',
              content: \`Active screen: \${body.activeRoute || 'home'}. User command: "\${command}".\`,
            },
          ],
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const reply = data.choices?.[0]?.message?.content?.trim();
        if (reply) {
          return new Response(JSON.stringify({ actions: [], reply }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          });
        }
      }
    } catch {
      // Fall through cleanly to offline response
    }
  }

  return new Response(
    JSON.stringify({
      actions: [],
      reply:
        'Try an offline studio command like "Make a felt frog", "Open Diorama Studio", "Open Music Room", or "Fold a fox".',
    }),
    { status: 200, headers: { 'Content-Type': 'application/json' } }
  );
};
`,
  });

  // 5. Native Xcode + Capacitor iPhone & iPad Setup Script for Mac
  files.push({
    path: 'mobile/setup-ios-xcode-mac.sh',
    content: `#!/usr/bin/env bash
set -euo pipefail

# Personal iPhone & iPad native build via Capacitor + Xcode on macOS (100% local bundle)
# Signing mode: ${personal.appleTeamType === 'developer' ? 'Apple Developer Program ($99/yr, 1-year & TestFlight)' : 'Free Personal Apple ID (re-sign in Xcode every 7 days)'}

npm ci || npm install
npm run build

npm install @capacitor/core @capacitor/cli @capacitor/ios

cat <<'EOF' > capacitor.config.ts
import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: '${safeBundleId}',
  appName: '${safeAppName.replace(/'/g, "\\'")}',
  webDir: 'dist',
  backgroundColor: '${whiteLabel.splashPaperHex}',
  ios: {
    contentInset: 'automatic',
    allowsLinkPreview: false,
    preferredContentMode: 'mobile',
    scrollEnabled: true,
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      backgroundColor: '${whiteLabel.splashPaperHex}',
      showSpinner: false,
    },
  },
};

export default config;
EOF

if [ ! -d "ios" ]; then
  npx cap add ios
fi
npx cap sync ios

PLIST="ios/App/App/Info.plist"
if [ -f "$PLIST" ] && command -v /usr/libexec/PlistBuddy >/dev/null 2>&1; then
  /usr/libexec/PlistBuddy -c "Add :NSCameraUsageDescription string '${safeAppName} uses the camera only when you choose Photo-to-Cutout to turn real photos into paper stickers.'" "$PLIST" 2>/dev/null || true
  /usr/libexec/PlistBuddy -c "Add :NSMicrophoneUsageDescription string '${safeAppName} uses the microphone only when you record voiceover narrations or use voice studio commands.'" "$PLIST" 2>/dev/null || true
  /usr/libexec/PlistBuddy -c "Add :NSPhotoLibraryAddUsageDescription string '${safeAppName} saves your exported cut-paper crafts, stickers, and story movies to Photos.'" "$PLIST" 2>/dev/null || true
fi

echo ""
echo "Opening Xcode..."
echo "In Xcode:"
echo "  1. Click App -> Signing & Capabilities -> pick your Apple Team."
echo "  2. Connect your iPhone or iPad (USB or Wi-Fi) and select it in the top toolbar."
echo "  3. Press Cmd+R (Run). On first install, trust your profile in iOS Settings -> General -> VPN & Device Management."
npx cap open ios
`,
  });

  // 6. Reference Info.plist privacy & iPad multitasking snippet
  files.push({
    path: 'mobile/ios-info-plist-snippet.xml',
    content: `<!-- Merge into ios/App/App/Info.plist if editing manually in Xcode -->
<key>NSCameraUsageDescription</key>
<string>${safeAppName} uses the camera only when you tap Photo-to-Cutout to turn real photos into paper stickers.</string>
<key>NSMicrophoneUsageDescription</key>
<string>${safeAppName} uses the microphone only when you record voiceovers or use voice accessibility commands.</string>
<key>NSPhotoLibraryAddUsageDescription</key>
<string>${safeAppName} saves your exported stop-motion animations, crafts, and movies.</string>
<key>UISupportedInterfaceOrientations~ipad</key>
<array>
  <string>UIInterfaceOrientationPortrait</string>
  <string>UIInterfaceOrientationPortraitUpsideDown</string>
  <string>UIInterfaceOrientationLandscapeLeft</string>
  <string>UIInterfaceOrientationLandscapeRight</string>
</array>
`,
  });

  // 6b. One-click Free Apple ID 7-day Sideload Refresh helper for Mac
  files.push({
    path: 'mobile/refresh-ios-sideload.command',
    content: `#!/usr/bin/env bash
set -euo pipefail

# Double-click on your Mac every 7 days if using a Free Personal Apple ID (takes ~25 seconds)
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
cd "$PROJECT_ROOT"

echo "Rebuilding ${safeAppName} and syncing Capacitor iOS project..."
npm run build
npx cap sync ios
echo "Opening Xcode — plug in your iPhone/iPad (or use Wi-Fi debugging) and press Cmd+R to refresh for 7 more days."
npx cap open ios
`,
  });

  // 7. Plain-English Local Mac, iPhone & iPad Guide (100% Google-Free & Firebase-Free)
  files.push({
    path: 'PERSONAL-IPHONE-IPAD-GUIDE.md',
    content: `# ${safeAppName} — 100% Local Mac, iPhone & iPad Guide (Google-Free & Firebase-Free)

All 10 studio fonts, cut-paper artwork, music lessons, Print Studio, and exports are bundled locally inside your Mac build and cached by the offline PWA service worker. Zero Google APIs, zero Firebase SDKs, and zero external font CDNs are required.

---

## Quick Start on Your Mac (Local Offline PWA + Local Disk Vault)
1. Double-click \`mac-local/install-and-run-mac.command\` (or run \`./mac-run-local.command\` from the project root).
2. Doodlewood builds locally and opens \`http://localhost:${port}\`.
3. Install it as a standalone Mac PWA:
   - **macOS Safari**: Click **File -> Add to Dock...**
   - **macOS Chrome / Edge**: Click the **Install App** icon in the address bar.
4. **Local Mac Disk Vault**: Open **Grown-ups -> Mac Local Disk Vault** to save and merge your studio directly to \`.doodlewood-data/vault.json\` on your Mac SSD.

---

## Path 1 (Recommended for iPhone & iPad): Tailscale HTTPS on Your Mac
- **Cost**: $0 (no Apple Developer account, no 7-day re-signing, no cloud database)
- **Sync**: Your Mac, iPhone, and iPad all read/write the same \`.doodlewood-data/vault.json\` on your Mac SSD over private Tailscale HTTPS!
- **URL**: \`https://${host}\`

### Steps
1. Install Tailscale on your **Mac**, **iPhone**, and **iPad** and sign in to the same tailnet.
2. In the Tailscale Admin Console (**DNS** tab), enable **MagicDNS** and **HTTPS Certificates**.
3. Run \`./tailscale/start-doodlewood-tailscale.command\` on your Mac.
4. Open \`https://${host}\` in **Safari** on your iPhone or iPad:
   - **iPhone**: Tap **Share** (bottom center) -> **Add to Home Screen** -> **Add**.
   - **iPad**: Tap **Share** (top-right address bar) -> **Add to Home Screen** -> **Add**.
5. *(Optional auto-start on Mac login)*: Edit \`YOUR_MAC_USERNAME\` in \`tailscale/com.doodlewood.studio.plist\`, copy it to \`~/Library/LaunchAgents/\`, and run \`launchctl load ~/Library/LaunchAgents/com.doodlewood.studio.plist\`.

---

## Path 2: Static Offline PWA Host (Works When Your Mac Sleeps)
- All Doodlewood exports (High-Res PNG, GIF, Animated SVG, Playable HTML, Sprite Sheets, and Sheet Music / Print Studio) run **100% locally in your browser**—no Node server required!
- **Cloudflare Pages**: Run \`bash personal-cloud/deploy-cloudflare.sh\` (free HTTPS at \`${cloudUrl}\`).
- **Any Static HTTPS Host** (Caddy, Nginx, Synology NAS, Netlify, GitHub Pages): Run \`./mac-local/build-static-pwa.command\` and upload the \`dist/\` folder.
- **Transferring Voiceovers & Custom Audio**: In **Craft Packs & Backup**, check **Include Voiceovers & Custom Audio Clips** to carry IndexedDB audio clips across devices.

---

## Path 3: Native iPhone & iPad App via Xcode + Capacitor on Mac
1. Make sure Xcode is installed from the Mac App Store.
2. Run \`bash mobile/setup-ios-xcode-mac.sh\` from your Doodlewood folder.
3. In Xcode, select **App -> Signing & Capabilities**, choose your Apple ID Team, connect your iPhone/iPad, and press **Cmd+R**.
4. **7-Day Free Apple ID Refresh**: Double-click \`mobile/refresh-ios-sideload.command\` on your Mac (takes ~25 seconds), or use **Path 1 (Tailscale HTTPS PWA)** for zero-expiry installs.
`,
  });

  return files;
}

export function buildPersonalDeviceKitZip(
  personal: PersonalDeviceConfig,
  whiteLabel: WhiteLabelConfig
): {
  zipBytes: Uint8Array;
  fileCount: number;
  filePaths: string[];
  filename: string;
} {
  const files = buildPersonalDeviceKitFiles(personal, whiteLabel);
  const zipBytes = createZipArchive(files);
  return {
    zipBytes,
    fileCount: files.length,
    filePaths: files.map(f => f.path),
    filename: 'doodlewood-mac-local-ios-kit.zip',
  };
}
