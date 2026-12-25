export type CreationKind = 'critter' | 'pal' | 'world';
export type Mode = CreationKind;

export type Brush = 'fine' | 'marker' | 'crayon';
export type Fold = 1 | 2 | 4;
export type PlayMode = 'normal' | 'calm';

export interface Dot {
  x: number;
  y: number;
  p: number;
}

export interface Stroke {
  colour: string;
  size: number;
  rub: boolean;
  fold: Fold;
  dots: Dot[];
}

export interface PlacedStamp {
  id: string;
  stampId: string;
  x: number;
  y: number;
  scale: number;
  rotation: number;
}

export interface Sketch {
  v: 1;
  w?: number;
  h?: number;
  fold?: Fold;
  strokes: Stroke[];
  stamps?: PlacedStamp[];
}

export interface RigEye {
  x: number;
  y: number;
  r: number;
}

export interface CritterRig {
  eyes: RigEye[];
  ground: { x: number; y: number };
  center: { x: number; y: number };
}

export interface Joint {
  name: string;
  x: number;
  y: number;
}

export interface LevelPlatform {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'solid' | 'bounce' | 'hazard' | 'goal';
}

export interface Level {
  width: number;
  height: number;
  spawn: { x: number; y: number };
  reachable: boolean;
  warnings: string[];
  platforms: LevelPlatform[];
}

export type CraftMaterialId =
  | 'mulberry'
  | 'corrugated'
  | 'felt'
  | 'kraft'
  | 'tissue'
  | 'gold_foil'
  | 'glitter'
  | 'linen'
  | 'washi_polka'
  | 'washi_stripe'
  | 'cork'
  | 'blueprint';

export type CraftBodyId =
  | 'frog'
  | 'owl'
  | 'bot'
  | 'bear'
  | 'fox'
  | 'bunny'
  | 'cat'
  | 'whale'
  | 'monster'
  | 'sprite'
  | 'bird'
  | 'hedgehog';

export type CraftEyeId =
  | 'googly'
  | 'googly_wide'
  | 'button'
  | 'paper_dots'
  | 'sleepy'
  | 'star_cut'
  | 'glasses'
  | 'wink'
  | 'big_bright'
  | 'patch';

export type CraftMouthId =
  | 'smile'
  | 'beak'
  | 'cat_w'
  | 'surprised'
  | 'tooth'
  | 'stitched'
  | 'whistle'
  | 'grin';

export type CraftHeadgearId =
  | 'none'
  | 'crown'
  | 'party_hat'
  | 'leaf_sprout'
  | 'yarn_tuft'
  | 'bow'
  | 'antenna'
  | 'acorn_cap';

export type CraftAccessoryId =
  | 'none'
  | 'scarf'
  | 'bowtie'
  | 'cape'
  | 'pocket_patch'
  | 'wings'
  | 'satchel'
  | 'guitar';

export type CraftPartSlot =
  | 'headgear'
  | 'eyes'
  | 'mouth'
  | 'cheeks'
  | 'accessory'
  | 'leftArm'
  | 'rightArm'
  | 'leftFoot'
  | 'rightFoot';

export interface CraftPartTransform {
  dx: number;
  dy: number;
  scale?: number;
  rotation?: number;
}

export type CustomMoveMotion =
  | 'hop'
  | 'wiggle'
  | 'spin'
  | 'flutter'
  | 'stomp'
  | 'zoom'
  | 'bow'
  | 'float';

export type CustomMoveSound =
  | 'marimba'
  | 'boing'
  | 'chime'
  | 'pluck'
  | 'fanfare'
  | 'footsteps';

export interface CustomCharacterMove {
  id: string;
  name: string;
  motion: CustomMoveMotion;
  height: number; // 0..60 px bounce/lift
  tilt: number; // 0..35 deg wiggle/lean
  speed: number; // 1..3 multiplier
  squash: number; // 0..25 % squash-and-stretch
  sound: CustomMoveSound;
}

export interface CraftRecipe {
  seed: number; // 1..6000+
  name: string;
  body: CraftBodyId;
  material: CraftMaterialId;
  primaryColor: string;
  accentColor: string;
  eyes: CraftEyeId;
  mouth: CraftMouthId;
  headgear: CraftHeadgearId;
  accessory: CraftAccessoryId;
  stitched: boolean;
  brassBrads: boolean;
  customOverlayUrl?: string;
  hiddenParts?: CraftPartSlot[];
  partOffsets?: Partial<Record<CraftPartSlot, CraftPartTransform>>;
  headgearColor?: string;
  accessoryColor?: string;
  cheekColor?: string;
  customMoves?: CustomCharacterMove[];
}

export interface PoppedBead {
  id: string;
  side: 'left' | 'right';
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  resting: boolean;
}

export interface CraftDebris {
  id: string;
  kind: 'glitter' | 'felt_fuzz' | 'cardboard_flute' | 'yarn_scrap' | 'button' | 'paper_snip' | 'wire_nub';
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  color: string;
  size: number;
}

export interface CutSeam {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  material: CraftMaterialId;
  effect: string;
}

export interface MaterialPhysicsState {
  cuts: CutSeam[];
  poppedEyes: { left: boolean; right: boolean };
  looseBeads: PoppedBead[];
  debris: CraftDebris[];
  detachedLimbs: { left: boolean; right: boolean };
  detachedHeadgear: boolean;
  foldedSymmetry: boolean;
  lastEventMessage: string | null;
}

export type DeskThemeId = 'kraft' | 'birch' | 'sage' | 'linen' | 'cork' | 'midnight';
export type FontThemeId =
  | 'storybook'
  | 'sketchbook'
  | 'printshop'
  | 'clay'
  | 'letterpress'
  | 'accessible'
  | 'rounded'
  | 'editorial'
  | 'marker';
export type FontScaleId = 'normal' | 'large' | 'xl';

export interface StudioPreferences {
  deskTheme: DeskThemeId;
  customDeskUrl: string | null;
  deskWarmth: number; // -20..20
  deskGrain: number; // 0..100
  fontTheme: FontThemeId;
  fontScale: FontScaleId;
  voiceReadback: boolean;
  showOneTapChips: boolean;
}

export type StationeryTemplateId =
  | 'field_journal'
  | 'schoolhouse_ruled'
  | 'pressed_flower'
  | 'starlight_scrapbook'
  | 'blueprint_grid'
  | 'gingham_zine'
  | 'watercolour_deckle'
  | 'corrugated_popup';

export interface StationeryPage {
  id: string;
  heading: string;
  caption: string;
  stickers: { id: string; src: string; label: string; x: number; y: number; scale: number; rotation: number }[];
  sketch?: Sketch;
  voiceoverMediaId?: string;
}

export interface StationeryBookData {
  type: 'book';
  templateId: StationeryTemplateId;
  subtitle: string;
  coverCharacterUrl?: string;
  pages: StationeryPage[];
}

export interface CustomAsset {
  id: string;
  name: string;
  category: 'character' | 'prop' | 'backdrop' | 'texture';
  material: CraftMaterialId;
  dataUrl: string;
  createdAt: number;
  ownerProfileId?: string;
}

export interface CraftPrompt {
  seed: number; // 1..12288
  code: string; // #DW-0001
  title: string;
  prompt: string;
  category: 'craft' | 'story' | 'book' | 'music' | 'animate';
  character: CraftBodyId;
  material: CraftMaterialId;
  stationery: StationeryTemplateId;
  actionHint: string;
  targetRoute: RouteName;
}

export interface AdventureBundle {
  worldId: string;
  deskTheme: DeskThemeId;
  characterBody: CraftBodyId;
  material: CraftMaterialId;
  eyes: CraftEyeId;
  stationery: StationeryTemplateId;
  scissorTwist: string;
  animationPreset: AnimationPresetId;
  storyTitle: string;
}

export type AnimationPresetId =
  | 'boil'
  | 'hop'
  | 'flutter'
  | 'wave'
  | 'parade'
  | 'popup'
  | 'spin';

export interface Creation {
  id: string;
  kind: CreationKind;
  name: string;
  status: 'ready';
  thumb_url: string;
  cutout_url: string;
  size: [number, number];
  rig?: CritterRig;
  joints?: Joint[];
  joint_source?: 'guess' | 'user';
  level?: Level;
  sketch?: Sketch;
  craftRecipe?: CraftRecipe;
  customMoves?: CustomCharacterMove[];
  starter?: boolean;
  accent?: string;
  ownerProfileId?: string;
}

export type CellState = 0 | 1 | 2 | 3;

export interface BeatPattern {
  v: 1;
  steps: 4 | 8 | 16;
  tempo: number;
  scale: 'pentatonic' | 'major' | 'warm';
  voice: 'marimba' | 'kalimba' | 'flute' | 'pluck';
  notes: CellState[][];
  drums: CellState[][];
}

export interface ScoreNote {
  p: number | null;
  d: 1 | 2 | 3 | 4 | 6 | 8;
}

export interface Score {
  v: 1;
  tempo: number;
  notes: ScoreNote[];
}

export interface FlipBookData {
  type: 'flip';
  fps: 4 | 8 | 12;
  pages: Sketch[];
}

export interface SongSceneData {
  type: 'song';
  pattern: BeatPattern;
}

export interface SheetSceneData {
  type: 'sheet';
  score: Score;
}

export interface StageActor {
  uid: string;
  creationId: string;
  x: number;
  y: number;
  scale: number;
  flip: boolean;
  speech?: string;
}

export interface StageRecordingFrame {
  t: number;
  actors: { uid: string; x: number; y: number }[];
}

export type DioramaSkyId =
  | 'photo_meadow'
  | 'photo_night'
  | 'photo_ocean'
  | 'photo_treehouse'
  | 'photo_alpine'
  | 'photo_lantern'
  | 'photo_sunset'
  | 'paper_morning'
  | 'paper_sunset'
  | 'paper_twilight'
  | 'paper_mint';

export type DioramaLightingId = 'morning' | 'golden' | 'twilight' | 'lantern';

export type DioramaToolId =
  | 'move'
  | 'scissors'
  | 'tear'
  | 'crease'
  | 'pin_punch'
  | 'fuzz_brush';

export type DioramaGlueId =
  | 'none'
  | 'glue_stick'
  | 'wet_glue'
  | 'washi_tape'
  | 'foam_spacer'
  | 'brass_brad'
  | 'yarn_hanger';

export type DioramaTerrainKind =
  | 'mountains'
  | 'snow_peaks'
  | 'rolling_hills'
  | 'water_river'
  | 'ocean_waves'
  | 'forest_ridge'
  | 'cloud_bank'
  | 'foreground_foliage';

export interface DioramaTerrainLayer {
  id: string;
  kind: DioramaTerrainKind;
  label: string;
  material: CraftMaterialId;
  color: string;
  accentColor: string;
  plane: 'far' | 'mid' | 'front';
  yOffset: number; // percentage from top (20..92)
  heightPct: number; // 18..55
  tornEdge: boolean;
  creased: boolean;
  fuzzLevel: number; // 0..2
  foamElevated: boolean;
  cuts: { x: number; y: number }[];
}

export type DioramaPropKind =
  | 'felt_pine'
  | 'oak_tree'
  | 'cardboard_cottage'
  | 'paper_mountain'
  | 'origami_boat'
  | 'glowing_lantern'
  | 'yarn_cloud'
  | 'felt_toadstool'
  | 'wooden_bridge'
  | 'campfire'
  | 'paper_sun'
  | 'crescent_moon'
  | 'waterfall'
  | 'meadow_bush'
  | 'stone_boulder'
  | 'picket_fence'
  | 'lily_pad'
  | 'windmill'
  | 'paper_bird'
  | 'star_bunting'
  | 'paper_hot_air_balloon'
  | 'felt_rainbow'
  | 'origami_crane'
  | 'cardboard_lighthouse';

export type DioramaWeatherId =
  | 'clear'
  | 'snowflakes'
  | 'raindrops'
  | 'autumn_leaves'
  | 'fireflies';

export interface DioramaProp {
  id: string;
  kind: DioramaPropKind;
  label: string;
  material: CraftMaterialId;
  color: string;
  accentColor: string;
  x: number; // 0..760 stage coords
  y: number; // 0..430 stage coords
  scale: number;
  rotation: number;
  flip: boolean;
  plane: 'far' | 'mid' | 'front';
  glue: DioramaGlueId;
  tornEdge: boolean;
  creased: boolean;
  snipped: boolean;
  fuzzLevel: number; // 0..2
  glowing: boolean;
  buoyant: 'float' | 'sink' | 'drift';
  anchorX?: number;
  anchorY?: number;
  // Live tabletop physics
  vx: number;
  vy: number;
  angleVel: number;
  resting: boolean;
  inWater: boolean;
  stuckCrumbs: number;
  customImageUrl?: string;
}

export interface DioramaPinhole {
  id: string;
  x: number; // 0..760
  y: number; // 0..430
  r: number;
  warm: boolean;
}

export interface DioramaDebris {
  id: string;
  kind: 'felt_fuzz' | 'paper_scrap' | 'cardboard_flute' | 'glitter' | 'yarn_strand' | 'water_drop';
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  rotation: number;
  stuckToPropId?: string;
}

export interface DioramaSceneData {
  type: 'diorama';
  skyId: DioramaSkyId;
  lighting: DioramaLightingId;
  backlightGlow: number; // 0..100
  breeze: number; // 0..100
  gravityEnabled: boolean;
  weather?: DioramaWeatherId;
  layers: DioramaTerrainLayer[];
  props: DioramaProp[];
  pinholes: DioramaPinhole[];
}

export interface StoryStageData {
  type: 'stage';
  backdropId: string;
  actors: StageActor[];
  props: PlacedStamp[];
  frames: StageRecordingFrame[];
  diorama?: DioramaSceneData;
  voiceoverMediaId?: string;
}

export type SoundInstrument = 'marimba' | 'flute' | 'chime' | 'pluck';
export type SoundShapeKind = 'circle' | 'triangle' | 'line';

export interface SoundShape {
  id: string;
  instrument: SoundInstrument;
  colour: string;
  kind: SoundShapeKind;
  dots: { x: number; y: number }[];
  cx: number;
  cy: number;
  minX: number;
  maxX: number;
}

export interface BandChannel {
  id: string;
  name: string;
  animal: 'frog' | 'owl' | 'fox' | 'bird';
  colour: string;
  enabled: boolean;
  steps: number[];
}

export interface SceneInfo {
  id: string;
  name: string;
  created_at: number;
  type: 'song' | 'sheet' | 'flip' | 'stage' | 'book' | 'diorama' | 'track' | 'theatre' | 'puppet';
  starter?: boolean;
  ownerProfileId?: string;
}

export interface Scene extends SceneInfo {
  data: Record<string, unknown>;
}

export type RouteName =
  | 'home'
  | 'ideas'
  | 'craftbox'
  | 'diorama'
  | 'books'
  | 'adventure'
  | 'export'
  | 'sketch'
  | 'flip'
  | 'play'
  | 'stage'
  | 'soundpaint'
  | 'band'
  | 'music'
  | 'look'
  | 'quickdraw'
  | 'origami'
  | 'stickers'
  | 'grownups';

export interface AppRoute {
  name: RouteName;
  param?: string;
  sub?: string;
}

export interface DrawingStencil {
  id: string;
  title: string;
  hint: string;
  recommendedFold: Fold;
  category: 'critter' | 'pal' | 'world' | 'craft';
  paths: { x: number; y: number }[][];
}

export interface StarterIdea {
  id: string;
  title: string;
  prompt: string;
  category: 'draw' | 'animate' | 'music' | 'story' | 'craft';
  inspiredBy: string;
  doorColor: string;
  icon: string;
  targetRoute: RouteName;
  targetParam?: string;
}

export interface LookingArtwork {
  id: string;
  title: string;
  maker: string;
  year: string;
  imageUrl: string;
  story: string;
  tryThis: string;
  swatches: { name: string; hex: string }[];
  backdropEligible?: boolean;
}

export interface ColourLesson {
  id: string;
  title: string;
  summary: string;
  artworkId: string;
  leftHex: string;
  leftName: string;
  rightHex: string;
  rightName: string;
  tip: string;
}

export interface TraditionalTune {
  id: string;
  title: string;
  origin: string;
  story: string;
  score: Score;
}

export type CloudDriverId = 'local' | 'local_mac' | 'cloudflare' | 'firebase';

export interface CloudSyncConfig {
  driver: CloudDriverId;
  firebaseProjectId: string;
  cloudflareWorkerUrl: string;
  autoSyncEnabled: boolean;
  lastSyncedAt: number | null;
}

export interface GrownUpSafetyConfig {
  allowKidMicrophone: boolean;
  allowKidCamera: boolean;
  allowCraftPackImport: boolean;
}

export interface WhiteLabelPlatforms {
  ios: boolean;
  android: boolean;
  desktopTauri: boolean;
  desktopElectron: boolean;
  webDocker: boolean;
  cloudflareEdge: boolean;
  firebaseCloud: boolean;
}

export interface WhiteLabelConfig {
  appName: string;
  tagline: string;
  bundleId: string;
  primaryInkHex: string;
  splashPaperHex: string;
  accentHex: string;
  privacyContactEmail: string;
  kidsSafeMode: boolean;
  cloudTarget: CloudDriverId;
  platforms: WhiteLabelPlatforms;
}

export type PersonalDevicePathId = 'tailscale' | 'cloud' | 'xcode';

export interface PersonalDeviceConfig {
  preferredPath: PersonalDevicePathId;
  tailscaleHost: string;
  localPort: number;
  cloudUrl: string;
  cloudProvider: 'cloudflare' | 'static_host' | 'firebase';
  autoStartOnMacLogin: boolean;
  appleTeamType: 'free' | 'developer';
}

export interface MakerStats {
  creationsCount: number;
  cutsCount: number;
  dioramasCount: number;
  moviesRecorded: number;
  booksMade: number;
  packsShared: number;
  voiceoversRecorded: number;
  cutoutsImported: number;
  origamiFolded?: number;
  stickersPressed?: number;
  weatherChanged?: number;
}

export interface MakerProfile {
  id: string;
  name: string;
  avatarBody: CraftBodyId;
  avatarColor: string;
  ribbonColor: string;
  createdAt: number;
  earnedBadgeIds: string[];
  completedChallengeDates: string[];
  completedLessonIds?: string[];
  stats: MakerStats;
}

export type CraftBadgeCategory =
  | 'craft'
  | 'scissors'
  | 'diorama'
  | 'stage'
  | 'book'
  | 'daily'
  | 'export'
  | 'voice'
  | 'origami'
  | 'sticker';

export interface CraftBadge {
  id: string;
  title: string;
  description: string;
  category: CraftBadgeCategory;
  color: string;
  criteriaKey: keyof MakerStats | 'challenges';
  targetCount: number;
}

export interface DailyCraftChallenge {
  dateKey: string;
  seed: number;
  title: string;
  prompt: string;
  season: 'spring' | 'summer' | 'autumn' | 'winter';
  recommendedRoute: RouteName;
  material: CraftMaterialId;
  character: CraftBodyId;
  rewardLabel: string;
}

export type SeasonalPackId =
  | 'spring_meadow'
  | 'summer_tidepool'
  | 'autumn_lantern'
  | 'winter_snowglobe'
  | 'starlight_observatory'
  | 'rainbow_carnival';

export type OrigamiModelId = 'boat' | 'fox' | 'crane' | 'frog' | 'star' | 'tulip';

export type OrigamiPaperId =
  | 'washi_teal'
  | 'sun_foil'
  | 'mulberry_berry'
  | 'kraft_warm'
  | 'sky_tissue'
  | 'meadow_linen';

export type StickerShapeId =
  | 'scallop'
  | 'postage'
  | 'wax_seal'
  | 'starburst'
  | 'ticket'
  | 'felt_heart';

export type StickerEmblemId =
  | 'star'
  | 'leaf'
  | 'frog'
  | 'crown'
  | 'moon'
  | 'rainbow'
  | 'acorn'
  | 'paper_plane'
  | 'heart'
  | 'butterfly';

export interface SeasonalShadowboxPack {
  id: SeasonalPackId;
  title: string;
  seasonLabel: string;
  tagline: string;
  palette: [string, string, string];
  dioramaTemplate: DioramaSceneData;
}

export type MediaBlobKind = 'voiceover_audio' | 'photo_cutout' | 'story_video' | 'custom_audio';

export interface MediaBlobRecord {
  id: string;
  kind: MediaBlobKind;
  mimeType: string;
  label: string;
  durationMs?: number;
  ownerProfileId?: string;
  linkedEntityId?: string;
  createdAt: number;
  byteSize: number;
  dataUrl: string;
}

export interface CraftPackArchive {
  format: 'doodlewood-pack-v1';
  packId: string;
  title: string;
  authorName: string;
  description: string;
  createdAt: string;
  checksum: string;
  creations: Creation[];
  scenes: Scene[];
  customAssets: CustomAsset[];
}

export interface FullStudioBackup {
  format: 'doodlewood-backup-v1';
  exportedAt: string;
  appVersion: string;
  preferences: StudioPreferences;
  whiteLabelConfig: WhiteLabelConfig;
  profiles: MakerProfile[];
  activeProfileId: string;
  creations: Creation[];
  scenes: Scene[];
  customAssets: CustomAsset[];
  safety: GrownUpSafetyConfig;
  cloudConfig: CloudSyncConfig;
  mediaBlobs?: MediaBlobRecord[];
}

export interface MusicLessonNote {
  p: number | null; // semitones from Middle C (C4 = 0), null = rest
  d: 1 | 2 | 3 | 4 | 6 | 8; // 1 = eighth, 2 = quarter, 3 = dotted quarter, 4 = half, 6 = dotted half, 8 = whole
  lyric?: string;
  solfege?: string;
  rhythm?: string;
  finger?: number;
}

export type MusicLessonStage =
  | 'Rhythm & Steady Beat'
  | 'Silence & Rests'
  | 'Treble Staff & Solfège'
  | 'Pentatonic & Major'
  | 'Rounds & Performance';

export interface MusicLesson {
  id: string;
  lessonNumber: number;
  stage: MusicLessonStage;
  title: string;
  songTitle: string;
  origin: string;
  conceptSummary: string;
  practiceTip: string;
  timeSignature: '4/4' | '3/4';
  tempo: number;
  keyLabel: string;
  notes: MusicLessonNote[];
}

export type PrintStudioMode =
  | 'sheet_music'
  | 'music_worksheet'
  | 'paper_doll'
  | 'coloring_page'
  | 'storybook_sheet';

export type PrintPaperSize = 'letter' | 'a4' | 'card_5x7';

export interface PrintStudioConfig {
  mode: PrintStudioMode;
  paperSize: PrintPaperSize;
  orientation: 'portrait' | 'landscape';
  inkMode: 'full_color' | 'ink_saver_outline';
  showNoteLetters: boolean;
  showSolfege: boolean;
  showRhythmSyllables: boolean;
  showFingerNumbers: boolean;
  showPianoGuide: boolean;
  showCutLines: boolean;
  showBradDots: boolean;
  includeWardrobeSet: boolean;
  copiesPerPage: 1 | 2;
  customHeaderTitle: string;
  studentName: string;
}


