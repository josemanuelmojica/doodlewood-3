# Doodlewood Portable Kit (Replit / Lovable / Bolt / Cursor / Claude Code)

This folder contains everything you need to rebuild **Doodlewood** in a cloud sandbox or another AI coding tool (Replit Agent, Bolt.new, Lovable, Cursor, Claude Code) without needing Apple Silicon conda environments, PyTorch, TorchServe, Mesa OSPRay, or CoreMIDI.

## What Changes Outside the Mac Studio

On this Mac, Doodlewood uses a Python 3.8 + PyTorch + TorchServe sidecar for humanoid pose detection (`Pal`) and `python-rtmidi` for hardware MIDI keyboards. For Replit or browser-first rebuilds, the portable architecture preserves the **exact same visual look, kid-safety rules, Calm switch, and creative studio features** using lightweight components:

| Mac Studio Component | Portable / Replit Replacement |
|---|---|
| React-free Vanilla TS + Vite + Phaser 3 (`apps/ipad-pwa`) | Same TypeScript + Vite + Phaser 3 (or Canvas 2D + SVG) frontend |
| TorchServe humanoid pose model + OpenCV (`Pal`) | Heuristic torso/limb silhouette skeleton guesser (`heuristic_rig`) + interactive 16-joint drag fixer + 2D bone animation in browser |
| OpenCV paper cleaner & Flood-fill cutout | HTML5 Canvas adaptive threshold / luminance background remover + Brush Cutout Fixer |
| SQLite + FastAPI studio on `:8787` | Lightweight FastAPI (`0.0.0.0:5000`, single-origin static serving) OR pure-browser IndexedDB storage adapter |
| `python-rtmidi` Mac hardware MIDI bridge | Pure Web Audio synthesizers + computer keyboard / touch pads |
| PDF engraving (`reportlab`) & print cards | Client-side printable SVG / `@media print` sheet music and paper zines |

## Files in This Kit

1. [`MASTER-PROMPT.md`](MASTER-PROMPT.md): Complete Day-1 specification prompt to initialize the project in Replit Agent or any AI builder.
2. [`STAGE-PROMPTS.md`](STAGE-PROMPTS.md): 8 incremental copy-paste prompts to build the studio stage by stage without exceeding context limits.
3. [`DESIGN-TOKENS.json`](DESIGN-TOKENS.json): Exact colour palette, kraft paper SVG grain recipe, typography stacks, cut-paper shadows, and motion timings extracted from `apps/ipad-pwa/src/style.css`.
4. [`SPEC-AND-DATA-SCHEMAS.md`](SPEC-AND-DATA-SCHEMAS.md): Exact TypeScript interfaces (`Creation`, `Sketch`, `FlipBook`, `Pattern`, `Score`, `Drill`, `Track`, `Theatre`, `Puppet`, `StopMotionFilm`) and the portable `StorageBackend` adapter contract.
5. [`REPLIT-CONFIG.md`](REPLIT-CONFIG.md): Ready-to-use `.replit`, trimmed `requirements.txt`, `package.json`, and single-origin FastAPI + Vite dev/prod setup.

## How to Use in Replit Agent (Recommended Workflow)

1. Create a new **Python + Node (or Vite + FastAPI)** Repl (or upload `DESIGN-TOKENS.json`, `SPEC-AND-DATA-SCHEMAS.md`, and `REPLIT-CONFIG.md` into a `docs/` folder in the workspace).
2. Paste [`MASTER-PROMPT.md`](MASTER-PROMPT.md) into Replit Agent first. Ask it to scaffold the shell, single-origin server, `DESIGN-TOKENS.json` styles, and Stage 1 Home Desk first before adding heavy features.
3. Verify Stage 1 in the Replit Webview (especially kraft texture, cut-paper SVG icons, zero external network calls, and Calm switch).
4. Paste Stages 2 through 8 from [`STAGE-PROMPTS.md`](STAGE-PROMPTS.md) one at a time, testing unit tests (`vitest run`) and UI behavior after each stage.
5. Keep all `window.__dw` test hooks intact so automated Playwright or unit checks can verify FPS (>= 50 fps), line boil frame stepping (`boilFrame`), Calm mode stillness (`0px` light, `0` boil, muted paper sounds), and zero external requests.

## Hard Non-Negotiables to Keep in Every Tool

- **Kid-safe by default:** zero accounts, zero analytics/trackers, zero external CDNs/fonts/images, zero outbound links, strict CSP (`default-src 'self'`), and delete/export behind a 4-to-8 digit parent PIN.
- **Calm switch (`isCalm()` / `html.calm`):** must stop all self-running motion (idle breathing, auto-blinking, line boil, note hops, marquee/scroll, tilt light, automatic sound) and switch timed modes (like 10-second Quick Draw) to child-paced manual stepping (`"Next pose"`).
- **Cut-paper craft, zero emoji:** every icon is flat 48x48 geometric paper-cut SVG (`pic(name)`), zero font downloads, zero em dashes (`U+2014`) in UI copy.
- **No child photos or names stored/shared globally:** store creations strictly locally (Replit workspace DB or browser IndexedDB) and keep first-visit `/` free of unnecessary `localStorage` writes.
