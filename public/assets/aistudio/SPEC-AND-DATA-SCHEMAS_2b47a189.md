# Doodlewood Data Schemas & Storage Contract

Use these exact data shapes so the frontend works seamlessly with either a single-origin backend (`/api/...`) or a pure-browser `IndexedDB` adapter in environments like Replit, Bolt, or Lovable.

## 1. Core Types (from `apps/ipad-pwa/src/api.ts` & `src/art/strokes.ts`)

```ts
export type Mode = "pal" | "critter" | "world";

export interface Joint {
  name: string;   // 16 joints: root, hip, torso, neck, left/right shoulder/elbow/hand/hip/knee/foot
  x: number;
  y: number;
}

export interface Rig {
  eyes: { x: number; y: number; r: number }[];
  ground: { x: number; y: number };
  center: { x: number; y: number };
}

export interface Sprite {
  url: string;
  frames: number;
  frame_w: number;
  frame_h: number;
  cols: number;
  rows: number;
  fps: number;
  loop: boolean;
  motion: string;
  stand?: { top: number; bottom: number };
}

export interface Creation {
  id: string;                            // 12-char lowercase hex id
  kind: Mode;
  name: string;                          // trimmed, max 24 chars, plain text
  status: "building" | "ready" | "error";
  thumb_url: string | null;
  cutout_url: string | null;
  size: [number, number] | null;
  job_id: string | null;
  sprites?: Record<string, Sprite>;      // Pal motions: idle, walk, wave, jump, dance
  joints?: Joint[];
  joint_source?: string;                 // "pose" | "guess" | "user"
  texture_url?: string | null;
  texture_size?: [number, number];
  rig?: Rig;
  level?: Level;                         // present when kind === "world"
  drawing_url?: string | null;
}

export interface SceneInfo {
  id: string;                            // 12-char lowercase hex id
  name: string;
  created_at: number;
  type?: string | null;                  // "song" | "sheet" | "drill" | "flip" | "track" | "theatre" | "puppet" | "stopmotion" | null (stage/world story)
}

export interface Scene extends SceneInfo {
  data: Record<string, unknown>;
}
```

## 2. Studio Feature Payloads (`Scene.data`)

- **Sketch Pad (`dw-sketch` draft):**
  ```ts
  export interface Dot { x: number; y: number; p: number; }
  export type Fold = 1 | 2 | 4;
  export interface Stroke { colour: string; size: number; rub: boolean; fold: Fold; dots: Dot[]; }
  export interface Sketch { v: 1; strokes: Stroke[]; } // bounds: PAGE { w: 900, h: 1200 }, MAX_STROKES: 300, MAX_DOTS: 1500
  ```
- **Beat Garden (`type: "song"`):** `{ type: "song", pattern: { v: 1, steps: 4|8|16, tempo, scale, voice, notes: Cell[][], drums: Cell[][] } }`
- **Song Book (`type: "sheet"`):** `{ type: "sheet", score: { v: 1, tempo: 50..180, notes: { p: number | null, d: 1|2|3|4|6|8 }[] } }`
- **Field Show (`type: "drill"`):** `{ type: "drill", drill: { ... }, tuneId?: string }`
- **Flip Book (`type: "flip"`):** `{ type: "flip", fps: 4|8|12, pages: Sketch[] }` (`2..24` pages)
- **Paths (`type: "track"`):** `{ type: "track", creationId?: string, points: { x: number; y: number }[], loop: boolean }`
- **Pose Theatre (`type: "theatre"`):** `{ type: "theatre", creationIds: string[], cadenceMs: number }`
- **Jointed Puppet (`type: "puppet"`):** `{ type: "puppet", actorId: string, pins: { id: string; x: number; y: number; parent: string | null }[] }`
- **Stop-Motion Film (`type: "stopmotion"`):** `{ type: "stopmotion", filmId: string, fps: number, frameCount: number }` (JPEG frames kept out of scene JSON on disk at `/api/films/{fid}/{idx}.jpg`, max 1024px longest side, EXIF stripped).

## 3. Portable `StorageBackend` Interface (Replit / Browser Adapter)

If running inside a serverless/browser-only tool (Bolt / Lovable), implement this interface over `IndexedDB` + in-memory session PIN; on Replit, implement it against relative `/api/...` routes served on the same origin as the built PWA:

```ts
export interface StorageBackend {
  health(): Promise<{ ok: boolean; has_pin: boolean }>;
  uploadCapture(blob: Blob, mode: Mode, isDrawn: boolean): Promise<Capture>;
  createCreation(captureId: string, kind: Mode, name: string): Promise<Creation>;
  listCreations(): Promise<Creation[]>;
  getCreation(id: string): Promise<Creation>;
  renameCreation(id: string, name: string): Promise<Creation>;
  deleteCreation(id: string): Promise<void>;      // requires unlocked parent PIN
  listScenes(): Promise<SceneInfo[]>;
  getScene(id: string): Promise<Scene>;
  saveScene(name: string, data: Record<string, unknown>): Promise<SceneInfo>;
  deleteScene(id: string): Promise<void>;         // requires unlocked parent PIN; cascades film frames
  unlockParent(pin: string): Promise<boolean>;
  // Stop-motion frames kept separate from scene JSON:
  createFilm(): Promise<{ film_id: string }>;
  uploadFilmFrame(filmId: string, index: number, jpegBlob: Blob): Promise<{ url: string }>;
  getFilmFrameUrl(filmId: string, index: number): string;
}
```
