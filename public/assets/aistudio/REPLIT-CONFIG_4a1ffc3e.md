# Replit Configuration & Portable Setup Guide

Use these trimmed configurations in a Replit workspace so builds stay fast, single-origin, and free of Mac-only dependencies (`conda`, PyTorch, TorchServe, CoreMIDI).

## 1. `.replit` (Single-Origin FastAPI + Built Vite App on Port 5000)

```toml
modules = ["python-3.11", "nodejs-20"]
run = "cd apps/ipad-pwa && npm run build && cd ../.. && uvicorn services.studio.app:create_app --factory --host 0.0.0.0 --port 5000"

[nix]
channel = "stable-24_05"

[deployment]
build = ["sh", "-c", "cd apps/ipad-pwa && npm ci && npm run build"]
run = ["sh", "-c", "uvicorn services.studio.app:create_app --factory --host 0.0.0.0 --port 5000"]

[[ports]]
localPort = 5000
externalPort = 80
```

In development (`npm run dev` on `:5173`), Vite proxies `/api` to FastAPI; in production / Replit Webview (`0.0.0.0:5000`), FastAPI serves `apps/ipad-pwa/dist/` directly on the **exact same origin** as `/api/*`, eliminating CORS and ensuring `connect-src 'self'` CSP works cleanly.

## 2. Portable `requirements.txt` (Replit Python Backend)

Trimmed from `services/studio/requirements.txt` (`python-rtmidi` removed because Replit Linux containers have no CoreMIDI audio device):

```txt
fastapi==0.115.6
uvicorn==0.34.0
python-multipart==0.0.20
numpy==2.2.1
opencv-contrib-python-headless==4.10.0.84
pillow==11.1.0
reportlab==4.2.5
pyyaml==6.0.2
httpx==0.28.1
pytest==8.3.4
```

## 3. Portable `apps/ipad-pwa/package.json`

Matches the Doodlewood PWA dependencies (`phaser`, `vite`, `typescript`, `vitest`):

```json
{
  "name": "doodlewood-ipad",
  "version": "0.1.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc --noEmit && vite build",
    "test:unit": "vitest run"
  },
  "dependencies": {
    "phaser": "3.90.0"
  },
  "devDependencies": {
    "typescript": "5.7.2",
    "vite": "6.0.7",
    "vitest": "2.1.8"
  }
}
```

## 4. `apps/ipad-pwa/vite.config.ts` (Key Rules)

- Set `base: "/"` and `build: { outDir: "dist", emptyOutDir: true, chunkSizeWarningLimit: 2000, sourcemap: false }`.
- Keep `server.proxy: { "/api": "http://127.0.0.1:5000" }` (matching Replit's port 5000).
- If generating a Service Worker manifest (`sw.js`), compute the file list inside Vite's `writeBundle` hook (reading actual written files in `outDir`), never in `generateBundle`, so CSS-only empty chunks pruned by Vite never leave missing URLs in `SHELL_FILES`.

## 5. Pure-Browser Option (Zero Python / Bolt / Lovable)

If deploying in a JS-only builder (Bolt, Lovable, v0, static Replit):
- Keep the exact `src/game/*.ts` and `src/art/*.ts` modules and `DESIGN-TOKENS.json`.
- Replace `/api/...` calls in `src/api.ts` with a `StorageBackend` backed by `IndexedDB` (storing cutout blobs, creation metadata, scenes, and stop-motion film frames in separate object stores).
- Implement paper background removal and silhouette bounding/joint guessing on an offscreen HTML5 `<canvas>` (`getImageData` luminance threshold + connected-component bounding boxes) instead of OpenCV/FastAPI.

## 6. Verification Checklist Before Sharing Your Replit App

1. `npm run test:unit` and `npx tsc --noEmit` exit `0`.
2. Network panel shows **zero external host requests** (no Google Fonts, no analytics, no CDNs).
3. CSP header includes `default-src 'self'; img-src 'self' blob: data:; media-src 'self' blob:; connect-src 'self'`.
4. First load of `/` writes zero keys to `localStorage` / `sessionStorage`.
5. Toggle **Calm** on Home: line boil holds at frame `0`, tilt light offsets stay `0px`, Critter/Pal idle breathing stops, Beat/Sheet note hops hold at `0`, Quick Draw enters untimed `"Next pose"` mode, and UI paper sounds remain silent.
6. Delete and export routes/buttons ask for the parent PIN first.
