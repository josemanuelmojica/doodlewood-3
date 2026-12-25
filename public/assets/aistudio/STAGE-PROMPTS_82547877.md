# Stage-by-Stage Build Prompts

Run these prompts one at a time after `MASTER-PROMPT.md` so each piece builds cleanly with passing unit and browser checks.

---

## Stage 1: Cut-Paper Shell, Icons, Home Desk & Calm Switch

```text
Implement Stage 1 of Doodlewood:
1. Apply all tokens from `DESIGN-TOKENS.json` into `src/style.css`: kraft desk background with SVG fractalNoise grain, dotted paper `.page:not(.home)`, clip-path scissor edges on `::before` with `drop-shadow`, masking tape styling, system font stacks (`--head` and `--text`, zero font files), and `.calm * { animation: none !important; transition: none !important; }`.
2. Create `src/art/paper.ts` (seeded deterministic subtle tilt angles and torn edge clip-paths) and `src/art/icons.ts` (flat 48x48 geometric paper cutout SVGs via `iconSvg(name)` and `<span class="pic">` helper `pic(name)`). Ensure ZERO emoji anywhere.
3. Implement `src/ui.ts` (`h()`, `clear()`, `go()`, `topBar()`, `isCalm()`, `setCalm()`, `dialog()`, `askName()`, `confirmBox()`, `parentGate()`, `toast()`, `hooks()` on `window.__dw`).
4. Implement `src/main.ts` hash router and `src/screens/home.ts`: cut-letter "Doodlewood" logo with gentle leaf sway (stopped when Calm), Calm toggle (`data-testid="calm"`), Grown-ups button (`data-testid="grownups"`), creation mode doors, and "My shelf" + "Stories and songs" sections.
5. Set up the single-origin backend (FastAPI serving `/api/health`, `/api/creations`, `/api/scenes`, `/api/parent`, plus `dist/` static files on `0.0.0.0:5000` with CSP headers `default-src 'self'; connect-src 'self'`).
Verify: zero console errors, zero outside requests, zero `localStorage` writes on initial `/`, and Vitest tests for `paper.ts` and `icons.ts` pass.
```

---

## Stage 2: Sketch Pad, 3-FPS Line Boil & Flip Book

```text
Implement Stage 2:
1. Create `src/art/strokes.ts` + `strokes.test.ts`: 9 paint pots, 3 brush sizes, pressure smoothing, eraser (`rub`), 2x/4x mirror (`fold`), stroke/dot caps, `withStroke`, `undo`, and `cleanSketch` validation.
2. Create `src/game/boil.ts` + `boil.test.ts`: pure deterministic seeded nudge `boilStroke(points, frame, seed, width)` capped at `1.5px` at `1024px` wide, `boilFrameIndex(elapsedMs, paused)` stepping `0, 1, 2` at 3 fps (always `0` when paused), keeping frame 0 exact and stroke endpoints fixed.
3. Build `src/screens/draw.ts` + `src/boil.css`: canvas Sketch Pad with pointer/pen/palm-rejection, hold-to-clear (`700ms`, keyboard Space/Enter accessible), 3-frame offscreen canvas boil cache so 200 boiled strokes still hold >= 50 fps, `data-testid="boil"` toggle, `hooks().boilFrame`, pause boil while drawing or under Calm, and force clean frame-0 redraw before `toBlob()` on Wake Up.
4. Build `src/game/flipbook.ts` + `flipbook.test.ts` and `src/screens/flip.ts` + `flip.css`: 2 to 24 pages, onion-skin ghost overlay of previous page, 4 / 8 / 12 fps stepped play, draft persistence, save/reopen via `/api/scenes` (`type: "flip"`), `"New book"` reset, and PIN-gated delete.
Verify with unit tests (including 200 strokes x 50 frames benchmark) and browser tests for drawing, mirroring, boil stepping, Calm pause, and flip playback.
```

---

## Stage 3: Paper Cleaner, Cutout Fixer, Critter Stage & 2D Jointed Pal Stage

```text
Implement Stage 3 (portable client/Python image pipeline, zero PyTorch/CUDA):
1. Capture upload & Paper Cleaner (`POST /api/captures` & `POST /api/captures/drawn`): adaptive luminance/contrast cleanup turning photographed marker/pencil drawings on white paper into crisp transparent RGBA cutouts (leaving `uploadedDrawn` Sketch Pad PNGs intact).
2. Fix Cutout Screen (`#/fix/:id`): touch/mouse brush erase & restore mask editor (`BRUSH`), mode switch (`Pal` / `Critter` / `World`), name dialog, and immediate creation readiness.
3. **Critter Stage** (`src/game/warp.ts` + `warp.test.ts`, `src/game/stage.ts` `CritterScene`, `src/screens/play.ts`):
   - Vertical strip mesh warp (`COLS=8`, `ROWS=14`) with springy `CritterBody` (hop, wiggle, squish, dance, drag-to-bend, tap-to-hop).
   - Auto-blinking eyes following pointer, stopped breathing/blinking under Calm.
   - Stepped 3-fps interior mesh boil + taped creation preview thumbnail (`.boil-thumb`), toggleable via `data-testid="boil"`, off under Calm.
4. **Pal Stage** (`src/game/bones.ts`, `#/bones/:id` joint fixer, `PalScene` in `stage.ts`):
   - 16-joint humanoid skeleton guessed automatically from silhouette bounding/PCA geometry (`write_guessed_annotation`) with drag-handle adjustment on `#/bones/:id`.
   - Real-time 2D articulated sprite/mesh puppet renderer in `PalScene` supporting `walk`, `wave`, `jump`, `dance`, `idle` at >= 50 fps, with idle breathing stopped under Calm.
Verify >= 50 fps on 1024x768 Critter and Pal stages and full round-trip photo -> fix -> save -> reopen.
```

---

## Stage 4: Playable Marker Worlds

```text
Implement Stage 4:
1. Build pure level parser + reachability checker (`src/game/platformer.ts` + `platformer.test.ts`): convert drawn World images into grid platforms (black/dark ink = solid ground, green = bounce pad, red = soft reset hazard, blue = goal flag) and compute `reachable` + friendly `warnings` (e.g. `goal_unreachable` without failing/punishing).
2. Build `WorldScene` (`src/game/world.ts`) playable with on-screen touch pads (`pad-left`, `pad-right`, `pad-jump`) and arrow keys/Space, supporting Dot or any saved Pal/Critter hero (`#/play/:worldId/:heroId`), win banner (`"You made it!"`), and `Record` / replay story saving (`type: "world"`).
3. Wire `"My tune"` (`levelTune` in `src/game/tune.ts`) and `"Remix"` (`#/music/world/:id`) so terrain heights convert directly into a playable melody in Beat Garden.
Verify reachability warning on impossible levels, smooth hero platforming, and World-to-Music remix.
```

---

## Stage 5: Music Room (7 Rooms + Beat Motion)

```text
Implement Stage 5:
1. Build `src/game/music.ts`, `src/game/score.ts`, `src/game/drill.ts`, `src/game/sound.ts` + full unit test suites:
   - Scales, voices, Web Audio synthesis (`unlock()`, zero sound when muted; paper sounds silent under Calm).
   - Notation validation, key transposition, retrograde/inversion, and valid `SCORE_LENGTHS` (`1, 2, 3, 4, 6, 8`).
   - Band formation interpolation with minimum spacing safety checks.
2. Build Music Room hub and 7 rooms in `src/screens/music.ts`, `songbook.ts`, `fieldshow.ts`:
   - **Beat Garden**: loop grid (Note, Double `••`, Maybe `?`), 4/8/16 steps, tempo, live pads, Box of Sounds, save `type: "song"`.
   - **Song Book**: interactive SVG treble staff with Concert / Bb Trumpet view, built-in tunes + Looking Shelf tune import (`dw-sheet-import`), transpose, flip/reverse, Round friend playback, printable sheet (`print`), save `type: "sheet"`. Wrap note heads in `<g transform="rotate(... x y)">` around `(x, y)` for safe WebKit transforms.
   - **Field Show**: page-by-page marching formation designer + playback synced to a saved tune (`type: "drill"`).
   - **Glide**: continuous slide-pitch ribbon canvas (stops auto-scroll under Calm).
   - **Spin**: scrubbable vinyl disc forwards/backwards.
   - **Ears**: gentle no-punishment pitch listening game.
   - **Voice Loops**: in-memory microphone chopper/looper (nothing persisted/uploaded).
3. Add beat-synced visual motion (`beatHops` exposed in `hooks()`, notes hop on beat in Song Book / Beat Garden, marchers bob in step in Field Show, strictly `0` under Calm).
Verify all music unit tests + browser specs for Beat Garden, Song Book, Field Show, Glide, Spin, Ears, and beat motion.
```

---

## Stage 6: Looking Shelf & Accessible Learning Controls

```text
Implement Stage 6:
1. Bundle a local public-domain art + colour-lesson + traditional tune dataset (`public/look/library.json` with verified metadata, clean child-safe descriptions, cropped detail swatches, pigment colour names, and pre-validated Song Book tunes).
2. Build `src/screens/look.ts` + `src/look.css` wrapped in `<main class="page look-page look-root">` (clean unmount without leaking classes onto `#app`):
   - **Reading accessibility controls** required on reading views: `A-` / `A+` text size buttons (with disabled bounds) and `"Plain letters"` (`aria-pressed`) toggle for dyslexia-friendly sans typography + generous line height.
   - **Works & Colour Lessons**: browse artworks, inspect pigment swatches, navigate lesson -> work -> Back to the exact lesson, and play interactive **Colour Mixer**.
   - **Tunes for the Song Book**: `"Open in Song Book"` button storing tune payload in `dw-sheet-import` and navigating directly to `#/music/sheet`.
3. Add Service Worker (`sw.js`) split caching: core shell cache + lazy `/look/` cache hydrated during `activate` (never blocking `install`), with manifest built strictly from final files on disk.
Verify reading controls, mixer interaction, lesson Back flow, Song Book handoff, and offline Service Worker parity.
```

---

## Stage 7: Paths, Pose Theatre, Jointed Puppets, Quick Draw & Stop-Motion Camera

```text
Implement Stage 7 (creative animation studios):
1. **Paths** (`src/game/paths.ts` + `src/screens/paths.ts` + `src/paths.css`): route `/track/(scene|[a-f0-9]{12})(?:/([a-f0-9]{12}))?`; child draws a dotted stroke (point spacing controls speed, interpolated along smooth arcs), drops a saved creation along the track, toggles loop, saves `type: "track"` to shelf (`home.ts`, `grownups.ts`). Also accessible from `play.ts`.
2. **Pose Swap Theatre** (`src/game/theatre.ts` + `src/screens/theatre.ts` + `src/theatre.css`): pick 2+ ready non-world creations (`status === "ready" && kind !== "world" && cutout_url`), anchor feet cleanly at the ground baseline, cycle poses in stepped animation with squash-on-landing and oval shadow (handle `< 2` creations kindly without errors).
3. **Jointed Pin Puppets** (`src/game/puppet.ts` + `src/screens/puppet.ts` + `src/puppet.css`): launched via `"Make puppet"` button (`data-testid="open-puppet"`) on Pal/Critter `play.ts` stage; drop brass-brad pins to hinge segments, drag any limb and let connected parts swing with damped spring physics (halted under Calm).
4. **Quick Draw** (`src/game/quickdraw.ts` + `src/screens/quickdraw.ts` + `src/quickdraw.css`): ~7-line fat-marker gesture warmup with a 10-second paper timer strip stepped in JS (never CSS transitions). Under Calm, switch automatically to untimed child-paced `"Next pose"` mode. Preserve zero `localStorage` writes on `/`.
5. **Stop-Motion Camera** (`src/game/stopmotion.ts` + `src/screens/stopmotion.ts` + `src/stopmotion.css` + backend `stopmotion.py`):
   - Door `"Stop Motion"` (`data-testid="new-stopmotion"`) on `home.ts`.
   - Webcam (`getUserMedia`) + file-photo fallback + translucent ghost overlay of previous frame.
   - Backend routes `POST /api/films`, `POST /api/films/{fid}/frames`, `GET /api/films/{fid}/{idx}.jpg` resizing to <= 1024px and stripping EXIF metadata, storing JPEGs outside scene JSON so `/api/scenes` `MAX_SCENE_BYTES = 400_000` is never exceeded, with cascade delete when a `type: "stopmotion"` scene is deleted.
Verify unit tests and WebKit E2E tests for every mode under normal and Calm states.
```

---

## Stage 8: Paper Micro-Motion, Passive Tilt Light, Rewards, Grown-ups PIN & Final Audit

```text
Implement Stage 8:
1. **Paper Motion & Tilt Light** (`src/game/paperMotion.ts` + `paperMotion.test.ts`, `src/paper-motion.css`):
   - Tactile press sink (`scale(0.97)` + tighter shadow), stepped corner lift, tape peel, and screen page turn (150-250ms ease-out for press only; stepped everywhere else).
   - Passive `deviceorientation` listener (no blocking permission modal) setting CSS custom properties `--light-x` and `--light-y` clamped cleanly; immediately forced to `0px` and listener paused when `isCalm()` is true.
2. **Gentle Rewards Without Scores** (`src/game/rewards.ts` + `rewards.css`): tiny celebratory confetti/streamer or friendly wave when a tune finishes or new creation lands on shelf, strictly silent/still under Calm and without breaking existing `canvas` baseline snapshots.
3. **Grown-ups Drawer & Safety Verification** (`src/screens/grownups.ts`, `src/screens/device.ts`): PIN setup/unlock/lock, creation/scene/flip/stopmotion deletion behind PIN, export controls, hardware/browser capability self-check screen.
4. Run full verification:
   - All Vitest unit tests (`npm run test:unit`) & TypeScript (`tsc --noEmit`).
   - CSP + no external requests + no cookies + zero `localStorage` writes on initial `/` load + PIN gate checks.
   - Zero em dashes (`U+2014`) and zero emoji across all UI strings and JSON data.
   - Mobile/tablet responsive layout (`@media (max-width: 768px)` and `1024x768` iPad landscape).
```
