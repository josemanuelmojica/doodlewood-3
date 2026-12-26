import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { recipeFromSeed, sanitizeCraftRecipe } from './src/core/craftEngine.ts';
import {
  ANIMATION_PRESETS,
  buildAnimatedSvg,
  buildPlayableHtmlShow,
  buildPrintableCraftSheetHtml,
  buildSpriteSheetBundle,
  encodeAnimatedGif,
} from './src/core/exportEngine.ts';
import {
  parseLocalVaultSnapshot,
  summarizeVaultCounts,
} from './src/core/localMacVault.ts';
import { parseLocalNaturalLanguage } from './src/core/nlRouter.ts';
import {
  DEFAULT_WHITE_LABEL_CONFIG,
  buildReleaseKitZip,
  validateWhiteLabelConfig,
} from './src/core/releaseKitEngine.ts';
import type { AnimationPresetId, CraftRecipe, StationeryBookData, WhiteLabelConfig } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const BIND_HOST = process.env.BIND_HOST?.trim() || '127.0.0.1';
const isProd = process.env.NODE_ENV === 'production';

const LOCAL_VAULT_DIR = process.env.DOODLEWOOD_DATA_DIR?.trim()
  ? path.resolve(process.env.DOODLEWOOD_DATA_DIR.trim())
  : path.resolve(__dirname, '.doodlewood-data');
const LOCAL_VAULT_FILE = path.join(LOCAL_VAULT_DIR, 'vault.json');

function ensureVaultDir(): void {
  if (!fs.existsSync(LOCAL_VAULT_DIR)) {
    fs.mkdirSync(LOCAL_VAULT_DIR, { recursive: true });
  }
}

function readLocalVaultStatus() {
  if (!fs.existsSync(LOCAL_VAULT_FILE)) {
    return {
      available: true,
      vaultDir: '.doodlewood-data',
      vaultFile: '.doodlewood-data/vault.json',
      exists: false,
      updatedAt: null as string | null,
      sizeBytes: 0,
      counts: { profiles: 0, creations: 0, scenes: 0, customAssets: 0, mediaBlobs: 0 },
    };
  }
  try {
    const stat = fs.statSync(LOCAL_VAULT_FILE);
    const raw = JSON.parse(fs.readFileSync(LOCAL_VAULT_FILE, 'utf-8')) as unknown;
    const parsed = parseLocalVaultSnapshot(raw);
    return {
      available: true,
      vaultDir: '.doodlewood-data',
      vaultFile: '.doodlewood-data/vault.json',
      exists: true,
      updatedAt: parsed.ok ? parsed.snapshot.savedAt : stat.mtime.toISOString(),
      sizeBytes: stat.size,
      counts: parsed.ok
        ? summarizeVaultCounts(parsed.snapshot)
        : { profiles: 0, creations: 0, scenes: 0, customAssets: 0, mediaBlobs: 0 },
    };
  } catch {
    return {
      available: true,
      vaultDir: '.doodlewood-data',
      vaultFile: '.doodlewood-data/vault.json',
      exists: false,
      updatedAt: null as string | null,
      sizeBytes: 0,
      counts: { profiles: 0, creations: 0, scenes: 0, customAssets: 0, mediaBlobs: 0 },
    };
  }
}

function sanitizeRecipe(input: unknown): CraftRecipe {
  return sanitizeCraftRecipe(input);
}

function assertTrustedLocalOrigin(
  req: express.Request,
  res: express.Response,
  next: express.NextFunction
): void {
  const origin = req.headers.origin;
  if (!origin) {
    next();
    return;
  }
  try {
    const parsed = new URL(origin);
    const host = parsed.hostname.toLowerCase();
    const isTrusted =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '[::1]' ||
      host.endsWith('.ts.net');
    if (!isTrusted) {
      res.status(403).json({ error: 'Cross-origin access to Local Mac Vault is forbidden.' });
      return;
    }
    next();
  } catch {
    res.status(403).json({ error: 'Invalid Origin header.' });
  }
}

function sanitizePreset(input: unknown): AnimationPresetId {
  const valid = new Set(ANIMATION_PRESETS.map(p => p.id));
  return typeof input === 'string' && valid.has(input as AnimationPresetId)
    ? (input as AnimationPresetId)
    : 'hop';
}

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({ limit: '25mb' }));

  // Health & capabilities check (100% Google-free & Firebase-free)
  app.get('/api/health', (_req, res) => {
    const vaultStatus = readLocalVaultStatus();
    res.json({
      ok: true,
      googleFree: true,
      firebaseFree: true,
      localVaultAvailable: vaultStatus.available,
      localVaultExists: vaultStatus.exists,
      exports: ['gif', 'svg', 'html', 'spritesheet', 'printable', 'json', 'release-kit'],
      presets: ANIMATION_PRESETS.map(p => ({ id: p.id, label: p.label, defaultFps: p.defaultFps })),
      localLlmConfigured: Boolean(process.env.LOCAL_LLM_URL?.trim()),
    });
  });

  // 0. Local Mac Disk Vault (atomic local filesystem snapshot sync for Mac + iPhone + iPad)
  app.use('/api/local-vault', assertTrustedLocalOrigin);

  app.get('/api/local-vault/status', (_req, res) => {
    res.json(readLocalVaultStatus());
  });

  app.get('/api/local-vault', (_req, res) => {
    if (!fs.existsSync(LOCAL_VAULT_FILE)) {
      res.status(404).json({ error: 'No Mac Disk Vault snapshot saved yet.' });
      return;
    }
    try {
      const raw = fs.readFileSync(LOCAL_VAULT_FILE, 'utf-8');
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.send(raw);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Could not read local vault file.' });
    }
  });

  app.post('/api/local-vault', (req, res) => {
    const parsed = parseLocalVaultSnapshot(req.body);
    if (!parsed.ok) {
      res.status(400).json({ error: parsed.error });
      return;
    }
    try {
      ensureVaultDir();
      const serialized = JSON.stringify(parsed.snapshot, null, 2);
      const tmpPath = `${LOCAL_VAULT_FILE}.tmp`;
      fs.writeFileSync(tmpPath, serialized, 'utf-8');
      fs.renameSync(tmpPath, LOCAL_VAULT_FILE);
      const sizeBytes = Buffer.byteLength(serialized, 'utf-8');
      res.json({
        ok: true,
        savedAt: parsed.snapshot.savedAt,
        sizeBytes,
        vaultFile: '.doodlewood-data/vault.json',
        counts: summarizeVaultCounts(parsed.snapshot),
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to write Mac Disk Vault.' });
    }
  });

  // 1. Binary Animated GIF export (zero external binaries)
  app.post('/api/export/gif', (req, res) => {
    try {
      const recipe = sanitizeRecipe(req.body?.recipe);
      const preset = sanitizePreset(req.body?.preset);
      const fps = Number(req.body?.fps) || 8;
      const gifBytes = encodeAnimatedGif(recipe, preset, fps);
      const safeName = recipe.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'doodlewood';
      res.setHeader('Content-Type', 'image/gif');
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}-${preset}.gif"`);
      res.send(Buffer.from(gifBytes));
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'GIF export failed' });
    }
  });

  // 2. Standalone Animated SVG export
  app.post('/api/export/svg', (req, res) => {
    try {
      const recipe = sanitizeRecipe(req.body?.recipe);
      const preset = sanitizePreset(req.body?.preset);
      const fps = Number(req.body?.fps) || 8;
      const svg = buildAnimatedSvg(recipe, preset, fps);
      const safeName = recipe.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'doodlewood';
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:");
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}-${preset}.svg"`);
      res.send(svg);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'SVG export failed' });
    }
  });

  // 3. Standalone Playable Offline HTML Storybook / Puppet Show export
  app.post('/api/export/html', (req, res) => {
    try {
      const recipe = sanitizeRecipe(req.body?.recipe);
      const preset = sanitizePreset(req.body?.preset);
      const fps = Number(req.body?.fps) || 8;
      const title = typeof req.body?.title === 'string' ? req.body.title : recipe.name;
      const book = (req.body?.book ?? null) as StationeryBookData | null;
      const html = buildPlayableHtmlShow(title, recipe, preset, fps, book);
      const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'doodlewood-show';
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:");
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}-playable.html"`);
      res.send(html);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'HTML export failed' });
    }
  });

  // 4. Sprite Sheet SVG + Keyframe JSON Manifest export
  app.post('/api/export/spritesheet', (req, res) => {
    try {
      const recipe = sanitizeRecipe(req.body?.recipe);
      const preset = sanitizePreset(req.body?.preset);
      const fps = Number(req.body?.fps) || 8;
      const bundle = buildSpriteSheetBundle(recipe, preset, fps);
      res.json(bundle);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Sprite sheet export failed' });
    }
  });

  // 5. Printable Cut-Out Paper Doll & Folded Zine Sheet export
  app.post('/api/export/printable', (req, res) => {
    try {
      const recipe = sanitizeRecipe(req.body?.recipe);
      const title = typeof req.body?.title === 'string' ? req.body.title : recipe.name;
      const book = (req.body?.book ?? null) as StationeryBookData | null;
      const html = buildPrintableCraftSheetHtml(title, recipe, book);
      const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'doodlewood-sheet';
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'; style-src 'unsafe-inline'; img-src data:");
      res.setHeader('Content-Disposition', `attachment; filename="${safeName}-printable.html"`);
      res.send(html);
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Printable export failed' });
    }
  });

  // 5b. Full-App Release Kit ZIP archive (Mac Local, Tailscale, Capacitor, Tauri, Electron, Docker, Cloudflare, Store Kit)
  app.post('/api/export/release-kit', (req, res) => {
    try {
      const incoming = (req.body?.config ?? {}) as Partial<WhiteLabelConfig>;
      const merged: WhiteLabelConfig = {
        ...DEFAULT_WHITE_LABEL_CONFIG,
        ...incoming,
        platforms: {
          ...DEFAULT_WHITE_LABEL_CONFIG.platforms,
          ...(incoming.platforms ?? {}),
        },
      };
      const check = validateWhiteLabelConfig(merged);
      if (!check.valid) {
        res.status(400).json({ error: check.errors[0] || 'Invalid white-label configuration.' });
        return;
      }
      const kit = buildReleaseKitZip(merged);
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${kit.slug}-release-kit.zip"`);
      res.setHeader('X-Release-File-Count', String(kit.fileCount));
      res.send(Buffer.from(kit.zipBytes));
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Release kit packaging failed' });
    }
  });

  // 6. 100% Local & Vendor-Agnostic Natural-Language Command Interpreter
  // Uses built-in offline studio parser first, plus optional user-hosted OpenAI-compatible local LLM (e.g., Ollama on Mac)
  app.post('/api/nl/interpret', async (req, res) => {
    const command = typeof req.body?.command === 'string' ? req.body.command.trim() : '';
    const activeRoute = typeof req.body?.activeRoute === 'string' ? req.body.activeRoute : 'home';
    if (!command) {
      res.status(400).json({ error: 'Command text is required.' });
      return;
    }

    const local = parseLocalNaturalLanguage(command);
    if (local.matched) {
      res.json({ actions: local.actions, reply: local.reply });
      return;
    }

    const localLlmUrl = (process.env.LOCAL_LLM_URL || '').trim().replace(/\/+$/, '');
    const localLlmModel = (process.env.LOCAL_LLM_MODEL || 'llama3.2').trim();
    if (localLlmUrl && /^https?:\/\//i.test(localLlmUrl)) {
      try {
        const llmRes = await fetch(`${localLlmUrl}/chat/completions`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: localLlmModel,
            temperature: 0.2,
            messages: [
              {
                role: 'system',
                content:
                  'You are the local offline Doodlewood craft studio helper. Reply warmly in one short plain sentence without emojis, suggesting a studio room (Craft Box, Diorama Studio, Story Stage, Music Room, Print Studio, Books, Origami, or Stickers).',
              },
              {
                role: 'user',
                content: `Active screen: ${activeRoute}. User said: "${command}"`,
              },
            ],
          }),
        });
        if (llmRes.ok) {
          const data = (await llmRes.json()) as {
            choices?: { message?: { content?: string } }[];
          };
          const reply = data.choices?.[0]?.message?.content?.trim();
          if (reply) {
            res.json({ actions: [], reply });
            return;
          }
        }
      } catch {
        // Fall through cleanly to offline guidance
      }
    }

    res.json({
      actions: [],
      reply:
        'Try an offline studio command like "Make a felt frog", "Open Diorama Studio", "Switch to Birch desk", "Fold a fox", or "Open Music Room".',
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: false,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  httpServer.listen(PORT, BIND_HOST, () => {
    console.log(`Doodlewood local offline studio listening on http://${BIND_HOST}:${PORT}`);
  });
}

startServer();
