# Master Prompt: Build Doodlewood (Portable Edition)

Copy and paste the prompt below into Replit Agent, Bolt.new, Lovable, Cursor, or Claude Code to start building Doodlewood cleanly from scratch. Attach or include `DESIGN-TOKENS.json`, `SPEC-AND-DATA-SCHEMAS.md`, and `REPLIT-CONFIG.md` in your project context if your tool supports file attachments.

---

```text
Build "Doodlewood", a calm, offline-first creative studio web app for children (ages 5 to 9) inspired by cut construction paper lying on a kraft-paper desk.

CORE PHILOSOPHY: A STUDIO, NOT A SCHOOL
- There are NO scores, NO streaks, NO badges, NO levels to fail, and NO red X error marks.
- Never tell a child their drawing is wrong. Every screen uses short, warm words for ages 5 to 9, with zero em dashes anywhere in UI text.
- Kid-safety rules are strict:
  1. Offline-first / self-contained: NO external fonts, NO external CDNs, NO analytics, NO accounts/logins, NO ads, NO outbound links (`target="_blank"`), and NO third-party network requests (`connect-src 'self'`).
  2. Never store or publish real photos of children or personal names across any cloud service.
  3. Destructive actions (delete, export/print out of app, studio settings) sit behind a Grown-ups PIN gate (4 to 8 digits, unlocked only in memory for the active session).
  4. Opening `/` and returning to `/` must not write tracking keys to `localStorage` or `sessionStorage`.

VISUAL LANGUAGE & TYPOGRAPHY (DO NOT REDESIGN)
- Desk background: warm kraft paper (`#c9a274`) with a procedural inline data-URI SVG fractal-noise fibre texture.
- Inner screens: dotted off-white drawing paper (`#f7f1e1`) with tight directional drop shadows (`--lift: rgba(74, 48, 22, 0.42)`), torn/scissor-cut clip-paths rendered on `::before` pseudo-elements so `filter: drop-shadow(...)` follows the cut edges, and translucent masking tape tabs (`rgba(255, 243, 196, 0.82)`).
- Colours (flat opaque cut paper):
  - Ink `#2b2a33`, Soft `#5d5560`, Paper `#f7f1e1`, Cream `#fffaf0`, Wood `#f3d9b0`
  - Leaf `#3f9b5f` (dark `#2c7646`), Berry `#e2574c`, Sky `#3d8fd6`, Sun `#f4b63f`, Plum `#8a5fbf`, Grey `#b9b4c4`
- Typography (system fonts only, zero webfont downloads):
  - Headings, buttons, logos: `"American Typewriter", Rockwell, Georgia, serif`
  - Body text: `"Avenir Next", "Gill Sans", "Trebuchet MS", system-ui, sans-serif`
- Pictures: ALL UI icons must be original flat geometric paper-cutout SVGs on a `48x48` viewBox (`pic(name)`). Do NOT use emoji anywhere in the UI (keep only real musical notation symbols like treble clef/sharps/flats/naturals on sheet music staves).

CALM SWITCH (`isCalm()` + `<html class="calm">`)
- Prominent Calm toggle on Home (`data-testid="calm"`), remembered locally only when toggled.
- When Calm is ON:
  - Disable CSS animations and transitions (`.calm * { animation: none !important; transition: none !important; }`).
  - Stop all self-running animations: line boil stays at frame 0, Critter/Pal idle breathing and auto-blinking stop, music beat-hops and auto-glide stop, tilt light offsets reset to `0px`, and UI paper sound effects stay silent.
  - Timed modes (such as 10-second Quick Draw) switch automatically to an untimed child-paced `"Next pose"` mode.

ARCHITECTURE & PORTABILITY RULES
- Frontend: TypeScript + Vite + Phaser 3 (for interactive Critter/Pal/World stages) + Canvas 2D + SVG + Web Audio API.
- Put ALL pure game math, stroke logic, music transposition, boil noise, level parsing, and motion curves into pure dependency-free modules (`src/game/*.ts`, `src/art/*.ts`) covered by Vitest unit tests (`*.test.ts`).
- Put screens into `src/screens/*.ts`, each importing its own isolated feature CSS file (keep `src/style.css` small).
- Expose deterministic inspection hooks on `window.__dw` (e.g. `fps`, `boilFrame`, `sketch`, `flip`, `beats`, `sheet`, `look`, `beatHops`) for automated verification.
- Single-origin serving: if using a Python FastAPI backend (port 5000 on Replit), serve both `/api/...` and the built `dist/` bundle from the same origin using ONLY relative `/api/...` fetch paths (never hardcode `localhost:PORT`). Also structure API calls behind a clean `StorageBackend` adapter so it can swap cleanly to browser `IndexedDB` if deployed as a pure static PWA.

COMPLETE STUDIO CAPABILITIES (Build incrementally via Stage 1 to Stage 8)
1. **Home Desk**: Cut-letter "Doodlewood" logo with gently swaying paper leaf (still in Calm), doors to make Pals / Critters / Worlds / Sketch Pad / Flip Book / Quick Draw / Stop Motion / Music Room / Looking Shelf / Grown-ups, plus "My shelf" (taped creation cards) and "Stories and songs".
2. **Sketch Pad & Line Boil**: Finger/Pencil drawing with 9 paint pots, 3 brush sizes, eraser, 2x/4x mirror fold, undo, hold-to-clear (`700ms` safety hold), plus stepped 3-fps seeded line boil (`max 1.5px at 1024px`, off while drawing, unboiled before export, `data-testid="boil"`, 50+ fps at 200 strokes).
3. **Flip Book**: 2 to 24 pages, onion-skin ghost layer of previous page, 4 / 8 / 12 fps stepped playback, save/reopen and PIN delete.
4. **Photo/Drawing-to-Alive Stage (No PyTorch/CUDA needed)**:
   - Paper background cleaner + brush cutout fixer.
   - **Critter**: Vertical strip mesh warp with squash/stretch, wobble, drag-to-bend, tap-to-hop, auto-blinking eyes that track the pointer.
   - **Pal**: Automatic heuristic 16-joint silhouette rig + drag-joint fixer + real-time 2D skeleton walk/wave/jump/dance animations.
   - **Marker Worlds**: Colour-threshold level parser (black = ground, green = bounce, red = hazard, blue = goal flag) + reachability check + playable 2D platformer + "My tune" / Remix handoff to Beat Garden.
5. **Music Room (7 rooms)**: Beat Garden step sequencer (`4/8/16` steps, scales & synthesized Web Audio voices), Song Book (SVG staff, key transposition, retrograde/inversion, built-in starter & Looking Shelf tunes, round playback, print sheet), Field Show marching band drill, Glide continuous pitch ribbon canvas, Spin forward/backward turntable, Ears pitch quiz, Voice Loops ephemeral microphone looper. Add subtle beat-synced note hops & band sway (`0` under Calm).
6. **Looking Shelf**: Public-domain art cards on cut-paper backgrounds, curated colour palettes, 10 colour lessons, interactive Colour Mixer, child-friendly reading controls (`A-` / `A+` size buttons and plain-letters dyslexia-friendly font toggle), and Looking Shelf tunes that open directly in Song Book.
7. **Playable Motion Studios**:
   - **Paths**: Draw a dotted track (spacing sets speed), drop any creation along curved arcs, save `type: "track"` scenes.
   - **Pose Theatre**: Combine 2+ non-world creations into a stepped squash-and-bob pose swap theatre with anchored feet.
   - **Jointed Puppets**: Cut-out pin puppet builder launched from `"Make puppet"` (`data-testid="open-puppet"`) on Pal/Critter play stage; drag limbs with damped spring swing.
   - **Quick Draw**: Fat-marker 10-second gesture strip (stepped in JS, switches to untimed `"Next pose"` under Calm).
   - **Stop-Motion Camera**: Door `"Stop Motion"` (`data-testid="new-stopmotion"`) on Home; capture photos or canvas snaps with ghost onion-skin overlay and playback; store JPEG frames (<= 1024px, EXIF stripped) externally on disk (`/api/films/...`) with cascade delete rather than stuffing base64 blobs into scene JSON.
8. **Paper Micro-Motion, Tilt Light & Gentle Rewards**: Tactile press sink, card lift, tape peel, stepped screen page turn, passive `deviceorientation` tilt light updating `--light-x` / `--light-y` (`0px` in Calm), and soft non-scoring celebrations when new work arrives.

Start now by confirming the project folder layout and building Stage 1 (Design Tokens, Cut-Paper CSS Shell, Procedural SVG Icon Kit, Home Desk, Calm Switch, Single-Origin Server + Storage Adapter, and Health/Safety Tests). Keep responses concise and report what tests pass after Stage 1.
```
