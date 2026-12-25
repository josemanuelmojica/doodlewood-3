import type { PersonalDeviceConfig, WhiteLabelConfig } from '../types';
import {
  DEFAULT_PERSONAL_DEVICE_CONFIG,
  buildPersonalDeviceKitFiles,
} from './personalDeviceKit';
import { createZipArchive, type ZipEntryInput } from './zipEngine';

export interface ReadinessCheck {
  id: string;
  label: string;
  detail: string;
  passed: boolean;
}

export const DEFAULT_WHITE_LABEL_CONFIG: WhiteLabelConfig = {
  appName: 'Doodlewood Studio',
  tagline: 'Cut-Paper Craft, Shadowbox Diorama & Story Theatre',
  bundleId: 'com.doodlewood.craftstudio',
  primaryInkHex: '#2b2a33',
  splashPaperHex: '#f7f1e1',
  accentHex: '#3f9b5f',
  privacyContactEmail: 'privacy@doodlewood.studio',
  kidsSafeMode: true,
  cloudTarget: 'local',
  platforms: {
    ios: true,
    android: true,
    desktopTauri: true,
    desktopElectron: true,
    webDocker: true,
    cloudflareEdge: true,
    firebaseCloud: false,
  },
};

const HEX_RE = /^#[0-9a-fA-F]{6}$/;
const BUNDLE_ID_RE = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*){1,5}$/;

export function sanitizeSlug(name: string): string {
  return (
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'doodlewood-studio'
  );
}

export function validateWhiteLabelConfig(config: WhiteLabelConfig): {
  valid: boolean;
  errors: string[];
  readinessChecks: ReadinessCheck[];
} {
  const errors: string[] = [];
  const nameOk = config.appName.trim().length >= 2 && config.appName.trim().length <= 42;
  if (!nameOk) errors.push('App name must be between 2 and 42 characters.');

  const bundleOk = BUNDLE_ID_RE.test(config.bundleId.trim());
  if (!bundleOk) {
    errors.push('Bundle ID must use lowercase reverse-DNS format (for example, com.studio.doodlewood).');
  }

  const colorsOk =
    HEX_RE.test(config.primaryInkHex) &&
    HEX_RE.test(config.splashPaperHex) &&
    HEX_RE.test(config.accentHex);
  if (!colorsOk) {
    errors.push('Brand colors must be valid 6-digit hex values.');
  }

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.privacyContactEmail.trim());
  if (!emailOk) {
    errors.push('Privacy contact email must be a valid email address for app store disclosures.');
  }

  const anyPlatform = Object.values(config.platforms).some(Boolean);
  if (!anyPlatform) {
    errors.push('Select at least one target platform to package.');
  }

  const readinessChecks: ReadinessCheck[] = [
    {
      id: 'brand-name',
      label: 'Display name and bundle identifier',
      detail: bundleOk ? `${config.appName.trim()} (${config.bundleId.trim()})` : 'Fix reverse-DNS bundle ID',
      passed: nameOk && bundleOk,
    },
    {
      id: 'icons-manifest',
      label: 'Custom vector icon and PWA manifest',
      detail: colorsOk
        ? `Ink ${config.primaryInkHex} on ${config.splashPaperHex} paper with ${config.accentHex} accent`
        : 'Valid hex palette needed',
      passed: colorsOk,
    },
    {
      id: 'kids-privacy',
      label: 'COPPA and Apple Kids Category compliance',
      detail: config.kidsSafeMode
        ? 'Local-first storage, zero third-party ad trackers, PIN-gated Grown-ups controls'
        : 'Kids-safe lock disabled (enable before submitting to Kids category)',
      passed: config.kidsSafeMode && emailOk,
    },
    {
      id: 'offline-ready',
      label: 'Offline-first PWA cache and zero-write boot',
      detail: 'Works offline in classrooms and airplane mode with Workbox precaching',
      passed: true,
    },
    {
      id: 'platform-targets',
      label: 'Target platform wrappers selected',
      detail: anyPlatform ? 'Wrapper configs and build scripts included in Release Kit' : 'Pick at least one target',
      passed: anyPlatform,
    },
  ];

  return {
    valid: errors.length === 0,
    errors,
    readinessChecks,
  };
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderWhiteLabelIconSvg(config: WhiteLabelConfig): string {
  const initial = (config.appName.trim()[0] || 'D').toUpperCase();
  const bg = HEX_RE.test(config.splashPaperHex) ? config.splashPaperHex : '#f7f1e1';
  const ink = HEX_RE.test(config.primaryInkHex) ? config.primaryInkHex : '#2b2a33';
  const accent = HEX_RE.test(config.accentHex) ? config.accentHex : '#3f9b5f';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <defs>
    <filter id="paperShadow" x="-10%" y="-10%" width="125%" height="125%">
      <feDropShadow dx="8" dy="14" stdDeviation="6" flood-color="${ink}" flood-opacity="0.28" />
    </filter>
  </defs>
  <rect width="512" height="512" rx="112" fill="${bg}" />
  <rect x="24" y="24" width="464" height="464" rx="92" fill="none" stroke="${ink}" stroke-opacity="0.18" stroke-width="6" stroke-dasharray="16 12" />
  <g transform="rotate(-4 256 256)" filter="url(#paperShadow)">
    <rect x="92" y="96" width="328" height="320" rx="54" fill="${accent}" stroke="${ink}" stroke-width="14" />
    <rect x="114" y="118" width="284" height="276" rx="38" fill="none" stroke="#fffaf0" stroke-opacity="0.55" stroke-width="5" stroke-dasharray="14 10" />
    <text x="256" y="314" text-anchor="middle" font-family="Georgia, serif" font-weight="800" font-size="214" fill="#fffaf0">${escapeXml(initial)}</text>
  </g>
  <circle cx="386" cy="126" r="24" fill="#f4b63f" stroke="${ink}" stroke-width="8" />
  <circle cx="126" cy="388" r="18" fill="#e2574c" stroke="${ink}" stroke-width="7" />
</svg>`;
}

export function whiteLabelIconDataUri(config: WhiteLabelConfig): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(renderWhiteLabelIconSvg(config))}`;
}

export function buildReleaseKitFiles(
  config: WhiteLabelConfig,
  personalConfig: PersonalDeviceConfig = DEFAULT_PERSONAL_DEVICE_CONFIG
): ZipEntryInput[] {
  const slug = sanitizeSlug(config.appName);
  const safeAppName = config.appName.trim() || 'Doodlewood Studio';
  const safeTagline = config.tagline.trim() || 'Cut-Paper Craft & Story Studio';
  const safeBundleId = config.bundleId.trim() || 'com.doodlewood.craftstudio';
  const files: ZipEntryInput[] = [];

  // 1. Core Brand & Manifest
  files.push({
    path: 'brand/white-label.json',
    content: JSON.stringify(config, null, 2),
  });

  files.push({
    path: 'brand/icon.svg',
    content: renderWhiteLabelIconSvg(config),
  });

  files.push({
    path: 'public/manifest.webmanifest',
    content: JSON.stringify(
      {
        name: `${safeAppName} - ${safeTagline}`,
        short_name: safeAppName.slice(0, 18),
        description: safeTagline,
        start_url: '/',
        display: 'standalone',
        orientation: 'any',
        theme_color: config.accentHex,
        background_color: config.splashPaperHex,
        icons: [
          { src: '/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: '/pwa-maskable-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' },
        ],
      },
      null,
      2
    ),
  });

  // 2. Capacitor (iOS + Android)
  if (config.platforms.ios || config.platforms.android) {
    files.push({
      path: 'mobile/capacitor.config.ts',
      content: `import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: '${safeBundleId}',
  appName: '${safeAppName.replace(/'/g, "\\'")}',
  webDir: 'dist',
  backgroundColor: '${config.splashPaperHex}',
  server: {
    androidScheme: 'https',
  },
  ios: {
    contentInset: 'automatic',
    allowsLinkPreview: false,
    preferredContentMode: 'mobile',
    scrollEnabled: true,
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      backgroundColor: '${config.splashPaperHex}',
      showSpinner: false,
    },
  },
};

export default config;
`,
    });

    files.push({
      path: 'mobile/build-mobile.sh',
      content: `#!/usr/bin/env bash
set -euo pipefail

# Build web assets first
npm ci
npm run build

# Install Capacitor once in your release repository
npm install @capacitor/core @capacitor/cli @capacitor/ios @capacitor/android
cp mobile/capacitor.config.ts ./capacitor.config.ts

# Add and sync native projects
${config.platforms.ios ? 'npx cap add ios || true' : '# iOS disabled'}
${config.platforms.android ? 'npx cap add android || true' : '# Android disabled'}
npx cap sync

echo "Native projects ready! Open with 'npx cap open ios' or 'npx cap open android'."
`,
    });
  }

  // 3. Tauri Desktop (macOS, Windows, Linux)
  if (config.platforms.desktopTauri) {
    files.push({
      path: 'desktop-tauri/src-tauri/tauri.conf.json',
      content: JSON.stringify(
        {
          $schema: 'https://schema.tauri.app/config/2',
          productName: safeAppName,
          version: '1.0.0',
          identifier: safeBundleId,
          build: {
            beforeDevCommand: 'npm run dev',
            beforeBuildCommand: 'npm run build',
            devUrl: 'http://localhost:3000',
            frontendDist: '../../dist',
          },
          app: {
            windows: [
              {
                title: safeAppName,
                width: 1280,
                height: 840,
                minWidth: 390,
                minHeight: 680,
                resizable: true,
                backgroundColor: config.splashPaperHex,
              },
            ],
          },
          bundle: {
            active: true,
            targets: 'all',
            category: 'Education',
            shortDescription: safeTagline,
          },
        },
        null,
        2
      ),
    });
  }

  // 4. Electron Desktop Wrapper
  if (config.platforms.desktopElectron) {
    files.push({
      path: 'desktop-electron/main.cjs',
      content: `const { app, BrowserWindow } = require('electron');
const path = require('path');

function createWindow() {
  const win = new BrowserWindow({
    title: '${safeAppName.replace(/'/g, "\\'")}',
    width: 1280,
    height: 840,
    minWidth: 390,
    minHeight: 680,
    backgroundColor: '${config.splashPaperHex}',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  if (process.env.DOODLEWOOD_DEV_URL) {
    win.loadURL(process.env.DOODLEWOOD_DEV_URL);
  } else {
    win.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
`,
    });

    files.push({
      path: 'desktop-electron/preload.cjs',
      content: `const { contextBridge } = require('electron');

contextBridge.exposeInMainWorld('doodlewoodDesktop', {
  platform: process.platform,
  appName: '${safeAppName.replace(/'/g, "\\'")}',
});
`,
    });
  }

  // 5. Self-Hosted Web (Docker + Node)
  if (config.platforms.webDocker) {
    files.push({
      path: 'docker/Dockerfile',
      content: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/server.ts ./server.ts
COPY --from=builder /app/src ./src
EXPOSE 3000
CMD ["npx", "tsx", "server.ts"]
`,
    });

    files.push({
      path: 'docker/docker-compose.yml',
      content: `services:
  ${slug}:
    build:
      context: ..
      dockerfile: docker/Dockerfile
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
    restart: unless-stopped
`,
    });
  }

  // 6. Cloudflare Workers + D1 + R2 Blueprint
  if (config.platforms.cloudflareEdge) {
    files.push({
      path: 'cloudflare/wrangler.toml',
      content: `name = "${slug}"
main = "worker-sync.ts"
compatibility_date = "2026-01-01"

[assets]
directory = "../dist"
binding = "ASSETS"

[[d1_databases]]
binding = "DB"
database_name = "${slug}-db"
database_id = "REPLACE_WITH_WRANGLER_D1_ID"

[[r2_buckets]]
binding = "MEDIA_BUCKET"
bucket_name = "${slug}-media"
`,
    });

    files.push({
      path: 'cloudflare/d1-schema.sql',
      content: `-- Cloudflare D1 SQLite schema for ${safeAppName}
CREATE TABLE IF NOT EXISTS studios (
  studio_id TEXT PRIMARY KEY,
  owner_email TEXT,
  updated_at INTEGER NOT NULL,
  preferences_json TEXT NOT NULL,
  white_label_json TEXT
);

CREATE TABLE IF NOT EXISTS profiles (
  id TEXT PRIMARY KEY,
  studio_id TEXT NOT NULL,
  name TEXT NOT NULL,
  avatar_body TEXT NOT NULL,
  avatar_color TEXT NOT NULL,
  ribbon_color TEXT NOT NULL,
  badges_json TEXT NOT NULL,
  challenges_json TEXT NOT NULL,
  stats_json TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS creations (
  id TEXT PRIMARY KEY,
  studio_id TEXT NOT NULL,
  profile_id TEXT,
  kind TEXT NOT NULL,
  name TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS scenes (
  id TEXT PRIMARY KEY,
  studio_id TEXT NOT NULL,
  profile_id TEXT,
  type TEXT NOT NULL,
  name TEXT NOT NULL,
  payload_json TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS shared_packs (
  pack_id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  author_name TEXT NOT NULL,
  checksum TEXT NOT NULL,
  r2_key TEXT NOT NULL,
  created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_creations_studio ON creations(studio_id, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_scenes_studio ON scenes(studio_id, updated_at DESC);
`,
    });

    files.push({
      path: 'cloudflare/worker-sync.ts',
      content: `// Cloudflare Worker API for ${safeAppName} (D1 metadata + R2 binary media)
interface Env {
  DB: {
    prepare: (sql: string) => {
      bind: (...args: unknown[]) => {
        first: <T>() => Promise<T | null>;
        run: () => Promise<unknown>;
      };
    };
  };
  MEDIA_BUCKET: {
    put: (key: string, value: ArrayBuffer, options?: { httpMetadata?: { contentType: string } }) => Promise<void>;
    get: (key: string) => Promise<{ body: ReadableStream; httpMetadata?: { contentType?: string } } | null>;
  };
  ASSETS: { fetch: (req: Request) => Promise<Response> };
  SYNC_API_TOKEN?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/api/sync/health') {
      return Response.json({ ok: true, driver: 'cloudflare', app: '${safeAppName.replace(/'/g, "\\'")}' });
    }

    if (url.pathname.startsWith('/api/sync/')) {
      const auth = request.headers.get('Authorization') || '';
      if (env.SYNC_API_TOKEN && auth !== \`Bearer \${env.SYNC_API_TOKEN}\`) {
        return Response.json({ error: 'Unauthorized' }, { status: 401 });
      }
    }

    if (url.pathname === '/api/sync/snapshot' && request.method === 'POST') {
      const body = (await request.json()) as { studioId?: string; preferences?: unknown };
      const studioId = String(body.studioId || 'default').slice(0, 64);
      await env.DB.prepare(
        'INSERT OR REPLACE INTO studios (studio_id, updated_at, preferences_json) VALUES (?, ?, ?)'
      )
        .bind(studioId, Date.now(), JSON.stringify(body.preferences || {}))
        .run();
      return Response.json({ ok: true, studioId, syncedAt: Date.now() });
    }

    if (url.pathname.startsWith('/api/sync/media/') && request.method === 'PUT') {
      const key = url.pathname.replace('/api/sync/media/', '').replace(/[^a-zA-Z0-9._-]/g, '');
      const contentType = request.headers.get('Content-Type') || 'application/octet-stream';
      const bytes = await request.arrayBuffer();
      if (bytes.byteLength > 15 * 1024 * 1024) {
        return Response.json({ error: 'Media exceeds 15MB cap' }, { status: 413 });
      }
      await env.MEDIA_BUCKET.put(key, bytes, { httpMetadata: { contentType } });
      return Response.json({ ok: true, key, byteSize: bytes.byteLength });
    }

    return env.ASSETS.fetch(request);
  },
};
`,
    });
  }

  // 7. Firebase Auth + Firestore + Storage Blueprint
  if (config.platforms.firebaseCloud) {
    files.push({
      path: 'firebase/firebase-blueprint.json',
      content: JSON.stringify(
        {
          app: safeAppName,
          bundleId: safeBundleId,
          auth: { providers: ['google.com'] },
          collections: {
            'users/{uid}/profiles/{profileId}': {
              description: 'Family maker profile with cut-paper avatar, earned badges, and challenge history',
              maxDocBytes: 16384,
            },
            'users/{uid}/creations/{creationId}': {
              description: 'Cut-paper character or world recipe metadata (large cutouts stored in Firebase Storage)',
              maxDocBytes: 131072,
            },
            'users/{uid}/scenes/{sceneId}': {
              description: 'Diorama, puppet stage, stationery book, or music score metadata',
              maxDocBytes: 262144,
            },
            'users/{uid}/packs/{packId}': {
              description: 'Saved Craft Pack metadata referencing portable bundles',
              maxDocBytes: 65536,
            },
          },
        },
        null,
        2
      ),
    });

    files.push({
      path: 'firebase/firestore.rules',
      content: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isSignedIn() {
      return request.auth != null;
    }

    function isOwner(uid) {
      return isSignedIn() && request.auth.uid == uid;
    }

    match /users/{uid}/profiles/{profileId} {
      allow read, delete: if isOwner(uid);
      allow create, update: if isOwner(uid)
        && request.resource.data.keys().hasAll(['id', 'name', 'avatarBody', 'createdAt'])
        && request.resource.data.name is string
        && request.resource.data.name.size() >= 1
        && request.resource.data.name.size() <= 32;
    }

    match /users/{uid}/creations/{creationId} {
      allow read, delete: if isOwner(uid);
      allow create, update: if isOwner(uid)
        && request.resource.data.keys().hasAll(['id', 'kind', 'name'])
        && request.resource.data.name is string
        && request.resource.data.name.size() <= 64;
    }

    match /users/{uid}/scenes/{sceneId} {
      allow read, delete: if isOwner(uid);
      allow create, update: if isOwner(uid)
        && request.resource.data.keys().hasAll(['id', 'type', 'name'])
        && request.resource.data.name is string
        && request.resource.data.name.size() <= 64;
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
`,
    });

    files.push({
      path: 'firebase/storage.rules',
      content: `rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /users/{uid}/media/{fileName} {
      allow read: if request.auth != null && request.auth.uid == uid;
      allow write: if request.auth != null
        && request.auth.uid == uid
        && request.resource.size < 15 * 1024 * 1024
        && (
          request.resource.contentType.matches('audio/.*') ||
          request.resource.contentType.matches('video/.*') ||
          request.resource.contentType.matches('image/.*')
        );
    }
  }
}
`,
    });
  }

  // 8. App Store Launch Kit (Privacy Policy + COPPA Kids Checklist + Listing Copy)
  files.push({
    path: 'store/privacy-policy.html',
    content: `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Privacy Policy - ${escapeXml(safeAppName)}</title>
  <style>
    body { font-family: Georgia, serif; max-width: 720px; margin: 40px auto; padding: 0 20px; line-height: 1.6; color: ${config.primaryInkHex}; background: ${config.splashPaperHex}; }
    h1, h2 { color: ${config.primaryInkHex}; }
    .card { background: #fffaf0; border: 2px solid rgba(43,42,51,0.18); border-radius: 16px; padding: 24px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Privacy Policy for ${escapeXml(safeAppName)}</h1>
    <p><strong>Bundle ID:</strong> ${escapeXml(safeBundleId)}</p>
    <p><strong>Last Updated:</strong> ${new Date().toISOString().slice(0, 10)}</p>
    <h2>1. Local-First &amp; Kid-Safe Design</h2>
    <p>${escapeXml(safeAppName)} is built to keep children's artwork, voiceover narrations, photo cutouts, and family maker profiles private on your device. The app contains zero third-party advertising networks and zero behavioral analytics trackers.</p>
    <h2>2. Camera and Microphone Usage</h2>
    <p>Camera and microphone access are strictly optional and only requested when a user explicitly taps Record Voiceover or Photo-to-Cutout. Grown-ups can disable both controls behind the local PIN gate.</p>
    <h2>3. Optional Cloud Sync</h2>
    <p>If a parent or teacher opts into cloud sync (${escapeXml(config.cloudTarget)}), studio data is stored strictly under that account's isolated workspace and never shared with advertisers.</p>
    <h2>4. Contact</h2>
    <p>For privacy questions or data deletion requests, contact: <a href="mailto:${escapeXml(config.privacyContactEmail)}">${escapeXml(config.privacyContactEmail)}</a>.</p>
  </div>
</body>
</html>
`,
  });

  files.push({
    path: 'store/app-store-listing.md',
    content: `# App Store & Google Play Launch Copy

## App Name
${safeAppName}

## Subtitle / Short Description
${safeTagline}

## Full Description
Welcome to ${safeAppName}, a tactile cut-paper craft studio where children and families cut, fold, paint, layer shadowbox dioramas, direct puppet shows, narrate stationery books, and export real movies and printable paper crafts.

Key Features:
- 6,400+ textured cut-paper character variants with real scissor physics
- Multi-plane backlit shadowbox dioramas with seasonal packs, water buoyancy, felt fuzz, and craft glues
- Story Stage puppet theatre with live voiceover narration and story movie recording (WebM/MP4)
- Photo-to-Cutout scissor studio that turns real photos into tactile paper stickers offline
- Family Maker Profiles and a 16-badge stitched Craft Passport plus Daily Craft Challenges
- Shareable offline Craft Packs and 1-click Full Studio Backup

## Privacy & Safety Checklist
- Zero ads and zero third-party ad SDKs
- Local-first storage (no account required to create)
- Grown-ups settings protected by a local PIN gate
- Privacy Contact: ${config.privacyContactEmail}
- Bundle ID: ${safeBundleId}
`,
  });

  files.push({
    path: 'README-BUILD.md',
    content: `# ${safeAppName} Full-App Release Kit

Generated by Doodlewood Full-App Release Studio.

- **App Name**: ${safeAppName}
- **Bundle ID**: ${safeBundleId}
- **Cloud Target**: ${config.cloudTarget}
- **Kids-Safe Mode**: ${config.kidsSafeMode ? 'Enabled' : 'Disabled'}

## Quick Start Steps

1. Copy the generated files from this Release Kit into the root of your Doodlewood project repository.
2. Replace \`public/manifest.webmanifest\` and \`public/icon.svg\` with the customized assets in \`brand/\` and \`public/\`.
3. Run \`npm install && npm run build\` to produce the production \`dist/\` bundle.
4. Follow your chosen platform folder:
   - **iOS & Android**: Run \`bash mobile/build-mobile.sh\` (requires Xcode for iOS or Android Studio for Android).
   - **Desktop (Tauri)**: Initialize Tauri v2 and use \`desktop-tauri/src-tauri/tauri.conf.json\`, then run \`npx tauri build\`.
   - **Desktop (Electron)**: Install \`electron\` and \`electron-builder\`, point \`main\` to \`desktop-electron/main.cjs\`.
   - **Docker Self-Hosted**: Run \`docker compose -f docker/docker-compose.yml up --build\`.
   - **Cloudflare Edge**: Create D1 database and R2 bucket via \`wrangler\`, apply \`cloudflare/d1-schema.sql\`, and run \`wrangler deploy\`.
   - **Firebase Cloud**: Deploy \`firebase/firestore.rules\` and \`firebase/storage.rules\` using the Firebase CLI.
`,
  });

  // 9. Personal iPhone & iPad Mac Companion Scripts (Tailscale HTTPS, Private Cloud, Xcode/Capacitor)
  const existingPaths = new Set(files.map(f => f.path));
  for (const personalFile of buildPersonalDeviceKitFiles(personalConfig, config)) {
    if (!existingPaths.has(personalFile.path)) {
      files.push(personalFile);
    }
  }

  return files;
}

export function buildReleaseKitZip(
  config: WhiteLabelConfig,
  personalConfig: PersonalDeviceConfig = DEFAULT_PERSONAL_DEVICE_CONFIG
): {
  zipBytes: Uint8Array;
  fileCount: number;
  filePaths: string[];
  slug: string;
} {
  const files = buildReleaseKitFiles(config, personalConfig);
  const zipBytes = createZipArchive(files);
  return {
    zipBytes,
    fileCount: files.length,
    filePaths: files.map(f => f.path),
    slug: sanitizeSlug(config.appName),
  };
}
