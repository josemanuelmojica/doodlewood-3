import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { cutEdgeClipPath, mixPigments, paperTilt } from './paper';
import { boilFrameIndex, boilStroke } from './boil';
import { cleanSketch, emptySketch, expandMirrorDots, undoStroke, withStroke } from './strokes';
import { classifySoundShape, invertScore, levelToBeatPattern, reverseScore, transposeScore } from './music';
import { checkLevelReachability, createHero, guessSkeleton, stepHero } from './platformer';
import type { Level } from '../types';
import {
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redoHistory,
  resetHistory,
  undoHistory,
} from './history';
import { FOLEY_SOUNDS, QUICK_SPEECH_LINES } from './foleyEngine';
import { getPropVisualUri } from './storyVideoEngine';
import {
  BODY_RIGS,
  CRAFT_BODIES,
  CRAFT_CATALOG_SIZE,
  CRAFT_PART_SLOTS,
  CUSTOM_MOVE_MOTIONS,
  TOTAL_COMBINATORIAL_VARIANTS,
  createEmptyPhysicsState,
  evaluateCustomMoveFrame,
  evaluateScissorCut,
  getBodyRig,
  getDefaultMovesForBody,
  getPartHitRegions,
  recipeFromSeed,
  renderCraftSvg,
  renderPartThumbnailUri,
  stepCraftPhysics,
} from './craftEngine';
import {
  CRAFT_ADVENTURE_CHAPTERS,
  TOTAL_PROMPT_COUNT,
  promptFromSeed,
  queryPrompts,
} from './promptsEngine';
import {
  buildAnimatedSvg,
  buildPlayableHtmlShow,
  buildPrintableCraftSheetHtml,
  buildSpriteSheetBundle,
  encodeAnimatedGif,
} from './exportEngine';
import { parseLocalNaturalLanguage } from './nlRouter';
import {
  DIORAMA_PROP_CATALOG,
  DIORAMA_SKIES,
  DIORAMA_TERRAIN_CATALOG,
  DIORAMA_WEATHER_MODES,
  applyGlueToProp,
  applyToolToProp,
  createDioramaProp,
  createStarterDiorama,
  createTerrainLayer,
  getWaterSurfaceY,
  pokeSkyPinhole,
  renderDioramaPropSvg,
  renderTerrainLayerSvg,
  stepDioramaPhysics,
} from './dioramaEngine';
import {
  ORIGAMI_MODELS,
  ORIGAMI_PAPERS,
  buildPrintableOrigamiPatternHtml,
  origamiToDataUri,
  renderOrigamiStepSvg,
} from './origamiEngine';
import {
  DEFAULT_STICKER_SPEC,
  STICKER_EMBLEMS,
  STICKER_PALETTES,
  STICKER_SHAPES,
  buildPrintableStickerSheetHtml,
  renderStickerSvg,
  stickerToDataUri,
} from './stickerEngine';
import {
  MOBILE_BOTTOM_TABS,
  STUDIO_ROOM_TIERS,
  getMobileTabForRoute,
  getRoomTierInfo,
  getRoomsByTier,
  isMobileWidth,
} from './mobileTiers';
import { crc32, createZipArchive } from './zipEngine';
import {
  DEFAULT_WHITE_LABEL_CONFIG,
  buildReleaseKitFiles,
  buildReleaseKitZip,
  renderWhiteLabelIconSvg,
  validateWhiteLabelConfig,
} from './releaseKitEngine';
import { generateQrMatrix, qrCodeDataUri, renderQrSvg } from './qrEngine';
import {
  DEFAULT_PERSONAL_DEVICE_CONFIG,
  buildPersonalDeviceKitFiles,
  buildPersonalDeviceKitZip,
  buildPersonalTargetUrl,
  classifyDeviceEnvironment,
  normalizeCloudUrl,
  normalizeTailscaleHost,
  sanitizeLocalPort,
} from './personalDeviceKit';
import {
  computePackChecksum,
  createCraftPack,
  createFullStudioBackup,
  estimateMediaBlobsBytes,
  parseFullStudioBackup,
  validateAndParseCraftPack,
} from './craftPackEngine';
import {
  MUSIC_LESSONS,
  durationToRhythmSyllable,
  getMusicLessonById,
  lessonToScore,
  pitchToNoteMeta,
  renderSheetMusicSvg,
  scoreToLessonNotes,
} from './musicLessonsEngine';
import {
  DEFAULT_PRINT_STUDIO_CONFIG,
  PAPER_SPECS,
  buildPrintStudioDocumentHtml,
} from './printStudioEngine';
import {
  buildCreationFromImportedProject,
  buildSafeSvgAssetFromText,
  classifyImportFile,
  formatByteSize,
  parseAnyStudioJson,
  validateAudioFileMeta,
} from './importHubEngine';
import {
  CRAFT_BADGES,
  DEFAULT_MAKER_PROFILES,
  createMakerProfile,
  evaluateEarnedBadges,
  getDailyCraftChallenge,
  incrementMakerStat,
} from './passportEngine';
import {
  buildLocalVaultSnapshot,
  parseLocalVaultSnapshot,
  summarizeVaultCounts,
} from './localMacVault';
import { SEASONAL_SHADOWBOX_PACKS, getSeasonalShadowboxPack } from './seasonalPacks';
import { DEFAULT_CLOUD_SYNC_CONFIG, createStorageAdapter } from './storageAdapter';
import { STARTER_CREATIONS, STARTER_SCENES } from '../data/starters';
import { DEFAULT_PREFS, DEFAULT_SAFETY_CONFIG } from '../storage';

test('paper helpers produce deterministic tilt and valid scissor clip paths', () => {
  const t1 = paperTilt('mossy-frog');
  const t2 = paperTilt('mossy-frog');
  assert.equal(t1, t2);
  assert.ok(t1 >= -2.5 && t1 <= 2.5);
  const clip = cutEdgeClipPath('mossy-frog');
  assert.ok(clip.startsWith('polygon(') && clip.endsWith(')'));
});

test('mixPigments produces leafy green from sky blue and warm sun yellow', () => {
  const mixed = mixPigments('#3d8fd6', '#f4b63f', 0.5);
  assert.ok(mixed.hex.startsWith('#') && mixed.hex.length === 7);
  assert.ok(['Garden Leaf', 'Mossy Sprout', 'Pond Teal'].includes(mixed.name));
});

test('line boil keeps frame 0 exact, endpoints fixed, and stays within 1.5px at 1024px', () => {
  assert.equal(boilFrameIndex(1000, true), 0);
  assert.equal(boilFrameIndex(0, false), 0);
  assert.equal(boilFrameIndex(340, false), 1);
  assert.equal(boilFrameIndex(700, false), 2);
  assert.equal(boilFrameIndex(1020, false), 0);

  const pts = [
    { x: 10, y: 10 },
    { x: 50, y: 40 },
    { x: 120, y: 80 },
    { x: 200, y: 90 },
  ];
  const f0 = boilStroke(pts, 0, 42, 1024);
  assert.deepEqual(f0, pts);

  const f1 = boilStroke(pts, 1, 42, 1024);
  assert.deepEqual(f1[0], pts[0]);
  assert.deepEqual(f1[3], pts[3]);
  for (let i = 1; i < pts.length - 1; i++) {
    assert.ok(Math.abs(f1[i].x - pts[i].x) <= 1.5001);
    assert.ok(Math.abs(f1[i].y - pts[i].y) <= 1.5001);
  }
});

test('line boil handles 200 strokes x 50 frames well within interactive budget', () => {
  const sample = Array.from({ length: 12 }, (_, i) => ({ x: i * 20, y: 100 + i * 5 }));
  const start = performance.now();
  for (let f = 0; f < 50; f++) {
    const frame = (f % 3) as 0 | 1 | 2;
    for (let s = 0; s < 200; s++) {
      boilStroke(sample, frame, s, 1024);
    }
  }
  const elapsed = performance.now() - start;
  assert.ok(elapsed < 800, `Expected fast boil compute, got ${elapsed.toFixed(1)}ms`);
});

test('strokes mirror fold, undo, and cleanSketch validation work accurately', () => {
  const dots = [{ x: 100, y: 80, p: 0.5 }, { x: 140, y: 120, p: 0.7 }];
  assert.equal(expandMirrorDots(dots, 1, 900, 720).length, 1);
  assert.equal(expandMirrorDots(dots, 2, 900, 720).length, 2);
  assert.equal(expandMirrorDots(dots, 4, 900, 720).length, 4);
  assert.equal(expandMirrorDots(dots, 2, 900, 720)[1][0].x, 800);

  let sk = emptySketch();
  sk = withStroke(sk, { colour: '#3f9b5f', size: 12, rub: false, fold: 2, dots });
  assert.equal(sk.strokes.length, 1);
  sk = undoStroke(sk);
  assert.equal(sk.strokes.length, 0);

  const cleaned = cleanSketch({ strokes: [{ colour: '#2b2a33', size: 999, rub: false, fold: 4, dots }] });
  assert.equal(cleaned.strokes[0].size, 48);
});

test('music transformations, shape classification, and world-to-tune remix work', () => {
  const score = { v: 1 as const, tempo: 100, notes: [{ p: 0, d: 2 as const }, { p: 4, d: 2 as const }, { p: 7, d: 4 as const }] };
  assert.equal(transposeScore(score, 2).notes[0].p, 2);
  assert.equal(reverseScore(score).notes[0].p, 7);
  assert.equal(invertScore(score).notes[1].p, -4);

  // Circle loop
  const circle = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 23) * Math.PI * 2;
    return { x: 200 + Math.cos(a) * 50, y: 200 + Math.sin(a) * 50 };
  });
  assert.equal(classifySoundShape(circle), 'circle');

  // Straight line
  const line = Array.from({ length: 12 }, (_, i) => ({ x: 50 + i * 25, y: 180 }));
  assert.equal(classifySoundShape(line), 'line');

  const level: Level = {
    width: 720,
    height: 400,
    spawn: { x: 40, y: 260 },
    reachable: true,
    warnings: [],
    platforms: [
      { x: 20, y: 320, w: 220, h: 24, kind: 'solid' },
      { x: 280, y: 260, w: 120, h: 24, kind: 'bounce' },
      { x: 480, y: 150, w: 120, h: 28, kind: 'goal' },
    ],
  };
  const pat = levelToBeatPattern(level);
  assert.equal(pat.steps, 8);
  assert.ok(pat.notes.some(row => row.some(c => c > 0)));
});

test('platformer reachability and 16-joint skeleton generator work accurately', () => {
  const reachableLevel: Level = {
    width: 720,
    height: 400,
    spawn: { x: 40, y: 270 },
    reachable: true,
    warnings: [],
    platforms: [
      { x: 20, y: 320, w: 240, h: 24, kind: 'solid' },
      { x: 300, y: 260, w: 140, h: 24, kind: 'bounce' },
      { x: 460, y: 120, w: 70, h: 48, kind: 'goal' },
    ],
  };
  assert.equal(checkLevelReachability(reachableLevel).reachable, true);

  const impossibleLevel: Level = {
    ...reachableLevel,
    platforms: [
      { x: 20, y: 340, w: 120, h: 24, kind: 'solid' },
      { x: 600, y: 40, w: 60, h: 40, kind: 'goal' },
    ],
  };
  const check = checkLevelReachability(impossibleLevel);
  assert.equal(check.reachable, false);
  assert.ok(check.warnings.length > 0);

  const hero = createHero(reachableLevel);
  const moved = stepHero(hero, { left: false, right: true, jump: false }, reachableLevel, 0.03);
  assert.ok(moved.x > hero.x);

  const skel = guessSkeleton(300, 340);
  assert.equal(skel.length, 16);
});

test('craft box deterministically generates 6,400+ textured cut-paper variants', () => {
  assert.ok(CRAFT_CATALOG_SIZE >= 6000);
  assert.ok(TOTAL_COMBINATORIAL_VARIANTS > 1_000_000);
  const r1 = recipeFromSeed(1);
  const r1Again = recipeFromSeed(1);
  const r6400 = recipeFromSeed(6400);
  assert.deepEqual(r1, r1Again);
  assert.notEqual(r1.name, r6400.name);
  const svg = renderCraftSvg(r1);
  assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'));
  assert.ok(svg.includes('feTurbulence'), 'Craft SVG must include paper fiber filter');
});

test('scissor physics pops googly eye bead onto mat and spawns material debris', () => {
  const baseRecipe = {
    ...recipeFromSeed(42),
    material: 'glitter' as const,
    eyes: 'googly' as const,
  };
  const rigA = getBodyRig(baseRecipe.body);
  let phys = createEmptyPhysicsState();
  // Cut directly across left googly eye using exact body anatomy rig with length >= 22
  phys = evaluateScissorCut(
    baseRecipe,
    phys,
    { x1: rigA.eyeLeft.x - 22, y1: rigA.eyeLeft.y - 12, x2: rigA.eyeLeft.x + 22, y2: rigA.eyeLeft.y + 12 },
    999
  );
  assert.equal(phys.poppedEyes.left, true);
  assert.equal(phys.looseBeads.length, 1);
  assert.equal(phys.looseBeads[0].side, 'left');
  assert.ok(phys.debris.some(d => d.kind === 'glitter'), 'Glitter cardstock should shed sparkles');
  assert.ok((phys.lastEventMessage ?? '').toLowerCase().includes('pop'));

  // Simulate physics steps until the loose bead falls down and rolls to a stop on the mat floor
  const startY = phys.looseBeads[0].y;
  for (let i = 0; i < 200; i++) {
    phys = stepCraftPhysics(phys, 296);
  }
  assert.ok(phys.looseBeads[0].y > startY);
  assert.equal(phys.looseBeads[0].resting, true);

  // Also test stitched button eye snapping loose
  const buttonRecipe = {
    ...recipeFromSeed(17),
    material: 'corrugated' as const,
    eyes: 'button' as const,
  };
  const rigB = getBodyRig(buttonRecipe.body);
  const physBtn = evaluateScissorCut(
    buttonRecipe,
    createEmptyPhysicsState(),
    { x1: rigB.eyeRight.x - 22, y1: rigB.eyeRight.y - 12, x2: rigB.eyeRight.x + 22, y2: rigB.eyeRight.y + 12 },
    1001
  );
  assert.equal(physBtn.poppedEyes.right, true);
  assert.ok(physBtn.debris.some(d => d.kind === 'cardboard_flute'));
});

test('12,288 combinatorial prompt engine and 5-chapter Craft Adventure work deterministically', () => {
  assert.ok(TOTAL_PROMPT_COUNT >= 10_000);
  assert.equal(CRAFT_ADVENTURE_CHAPTERS.length, 5);
  const p1 = promptFromSeed(1);
  const p10000 = promptFromSeed(10_000);
  assert.equal(p1.code, '#DW-00001');
  assert.equal(p10000.code, '#DW-10000');
  assert.notEqual(p1.title, p10000.title);

  const byCode = queryPrompts('#DW-04321', 'all');
  assert.equal(byCode.totalMatched, 1);
  assert.equal(byCode.items[0].seed, 4321);

  const byFilter = queryPrompts('frog', 'craft', 0, 6);
  assert.ok(byFilter.totalMatched > 0);
  assert.ok(byFilter.items.length > 0);
});

test('backend export engine produces valid GIF89a binary, Animated SVG, Playable HTML, Sprite Sheet, and Printable Sheet', () => {
  const recipe = recipeFromSeed(108);
  const gif = encodeAnimatedGif(recipe, 'hop', 8);
  assert.ok(gif instanceof Uint8Array);
  assert.ok(gif.length > 200);
  const header = String.fromCharCode(...gif.slice(0, 6));
  assert.equal(header, 'GIF89a');
  assert.equal(gif[gif.length - 1], 0x3b, 'GIF must end with 0x3B trailer byte');

  const animSvg = buildAnimatedSvg(recipe, 'boil', 6);
  assert.ok(animSvg.includes('<svg') && animSvg.includes('@keyframes'));

  const htmlShow = buildPlayableHtmlShow('Forest Show', recipe, 'parade', 8);
  assert.ok(htmlShow.includes('<!doctype html>') && htmlShow.includes('Forest Show'));

  const sprites = buildSpriteSheetBundle(recipe, 'flutter', 8);
  assert.ok(sprites.spriteSvg.includes('<svg'));
  assert.ok(Array.isArray(sprites.manifest.frames) && sprites.manifest.frames.length > 0);

  const printable = buildPrintableCraftSheetHtml('Forest Friend', recipe);
  assert.ok(printable.includes('<!doctype html>') && printable.includes('Fold &amp; Glue Tab'));
});

test('natural-language accessibility router resolves studio commands accurately', () => {
  const deskCmd = parseLocalNaturalLanguage('switch desk to sage cutting mat and use rounded font');
  assert.equal(deskCmd.matched, true);
  assert.ok(deskCmd.actions.some(a => a.type === 'set_desk' && a.desk === 'sage'));
  assert.ok(deskCmd.actions.some(a => a.type === 'set_font' && a.font === 'rounded'));

  const craftCmd = parseLocalNaturalLanguage('make a wool felt owl with googly eyes');
  assert.equal(craftCmd.matched, true);
  assert.ok(
    craftCmd.actions.some(
      a => a.type === 'craft_character' && a.body === 'owl' && a.material === 'felt' && a.eyes === 'googly'
    )
  );

  const snipCmd = parseLocalNaturalLanguage('cut the googly eye with scissors');
  assert.equal(snipCmd.matched, true);
  assert.ok(snipCmd.actions.some(a => a.type === 'craft_snip' && a.target === 'eye'));

  const gifCmd = parseLocalNaturalLanguage('export an animated gif with hop dance');
  assert.equal(gifCmd.matched, true);
  assert.ok(gifCmd.actions.some(a => a.type === 'trigger_export' && a.format === 'gif'));

  const dioramaCmd = parseLocalNaturalLanguage('add mountains and water and origami boat with sketchbook font');
  assert.equal(dioramaCmd.matched, true);
  assert.ok(dioramaCmd.actions.some(a => a.type === 'set_font' && a.font === 'sketchbook'));
  assert.ok(
    dioramaCmd.actions.some(
      a =>
        a.type === 'diorama_build' &&
        a.addTerrains?.includes('mountains') &&
        a.addTerrains?.includes('water_river') &&
        a.addProps?.includes('origami_boat')
    )
  );
});

test('diorama engine builds multi-plane textured SVGs, tools, glues, buoyancy, gravity, and sticky wet glue', () => {
  assert.equal(DIORAMA_SKIES.length, 11);
  assert.equal(DIORAMA_TERRAIN_CATALOG.length, 8);
  assert.equal(DIORAMA_PROP_CATALOG.length, 24);
  assert.equal(DIORAMA_WEATHER_MODES.length, 5);

  const starter = createStarterDiorama('alpine_river');
  assert.ok(starter.layers.length >= 1);
  assert.ok(starter.props.length >= 4);
  const blankStarter = createStarterDiorama('blank_paper');
  assert.equal(blankStarter.layers.length, 3);

  // Verify textured SVG filters for terrain and felt/fuzzy props
  const waterLayer = starter.layers.find(l => l.kind === 'water_river');
  assert.ok(waterLayer, 'Alpine river starter must include a water_river layer');
  const terrainSvg = renderTerrainLayerSvg(waterLayer, 0.5);
  assert.ok(terrainSvg.includes('<svg') && terrainSvg.includes('feTurbulence'));

  const pine = createDioramaProp('felt_pine', 200, 120);
  const pineSvg = renderDioramaPropSvg(pine);
  assert.ok(pineSvg.includes('<svg') && pineSvg.includes('feTurbulence'));

  // Test Fuzz Brush tool fluffs felt and generates falling fuzz debris
  const fluffed = applyToolToProp(pine, 'fuzz_brush', 123);
  assert.equal(fluffed.prop.fuzzLevel, 2);
  assert.ok(fluffed.debris.length > 0 && fluffed.debris.every(d => d.kind === 'felt_fuzz'));

  // Test Glues: yarn_hanger anchors to top, wet_glue creates sticky glue spot
  const hung = applyGlueToProp(pine, 'yarn_hanger');
  assert.equal(hung.prop.glue, 'yarn_hanger');
  assert.equal(hung.prop.anchorX, pine.x);

  const glued = applyGlueToProp(createDioramaProp('cardboard_cottage', 300, 260), 'wet_glue');
  assert.equal(glued.prop.glue, 'wet_glue');

  // Test water buoyancy (origami_boat floats at water surface, stone_boulder sinks to floor)
  const riverOnly = {
    ...createStarterDiorama('blank_paper'),
    layers: [createTerrainLayer('water_river', { plane: 'front' })],
    props: [
      { ...createDioramaProp('origami_boat', 260, 140), glue: 'none' as const, resting: false },
      { ...createDioramaProp('stone_boulder', 420, 140), glue: 'none' as const, resting: false },
      glued.prop,
    ],
  };
  const waterY = getWaterSurfaceY(riverOnly.layers);
  assert.ok(waterY !== null);

  // Spawn debris right above the wet_glue cottage so it gets trapped
  let simScene = riverOnly;
  let simDebris: import('../types').DioramaDebris[] = [
    {
      id: 'd-test-1',
      x: 302,
      y: 256,
      vx: 0,
      vy: 1,
      size: 6,
      color: '#ffe17d',
      kind: 'glitter',
      rotation: 0,
    },
  ];
  for (let i = 0; i < 160; i++) {
    const step = stepDioramaPhysics(simScene, simDebris, i * 0.05);
    simScene = { ...simScene, props: step.props };
    simDebris = step.debris;
  }

  const boatAfter = simScene.props.find(p => p.kind === 'origami_boat')!;
  const boulderAfter = simScene.props.find(p => p.kind === 'stone_boulder')!;
  const cottageAfter = simScene.props.find(p => p.kind === 'cardboard_cottage')!;

  assert.ok(
    Math.abs(boatAfter.y - (waterY! + 4)) < 14,
    `Origami boat should float near waterY (${waterY}), got y=${boatAfter.y}`
  );
  assert.ok(
    boulderAfter.y > waterY! + 18,
    `Stone boulder should sink below waterY (${waterY}), got y=${boulderAfter.y}`
  );
  assert.ok(cottageAfter.stuckCrumbs >= 1, 'Wet craft glue should trap falling glitter/fuzz crumbs');

  // Pinhole star puncher
  const hole = pokeSkyPinhole(180, 75);
  assert.equal(hole.x, 180);
  assert.equal(hole.y, 75);
});

test('mobile segmentation registry covers all 18 studio rooms across Tier 1/2/3 and maps tabs accurately', () => {
  assert.equal(STUDIO_ROOM_TIERS.length, 18);
  const t1 = getRoomsByTier('tier1_core');
  const t2 = getRoomsByTier('tier2_lite');
  const t3 = getRoomsByTier('tier3_pro');
  assert.equal(t1.length, 9);
  assert.equal(t2.length, 4);
  assert.equal(t3.length, 5);
  assert.equal(t1.length + t2.length + t3.length, 18);

  assert.equal(getRoomTierInfo('craftbox')?.tier, 'tier1_core');
  assert.equal(getRoomTierInfo('origami')?.tier, 'tier1_core');
  assert.equal(getRoomTierInfo('stickers')?.tier, 'tier1_core');
  assert.equal(getRoomTierInfo('diorama')?.tier, 'tier2_lite');
  assert.equal(getRoomTierInfo('diorama')?.mobileLayout, 'bottom_sheet');
  assert.equal(getRoomTierInfo('flip')?.tier, 'tier3_pro');

  assert.equal(isMobileWidth(390), true);
  assert.equal(isMobileWidth(768), true);
  assert.equal(isMobileWidth(1024), false);

  assert.equal(MOBILE_BOTTOM_TABS.length, 5);
  assert.equal(getMobileTabForRoute('home'), 'home');
  assert.equal(getMobileTabForRoute('craftbox'), 'craftbox');
  assert.equal(getMobileTabForRoute('diorama'), 'diorama');
  assert.equal(getMobileTabForRoute('stage'), 'stage');
  assert.equal(getMobileTabForRoute('books'), 'more');
});

test('pure-TS zipEngine generates valid IEEE CRC-32 and PKZIP local, central, and EOCD records', () => {
  const helloBytes = new TextEncoder().encode('123456789');
  assert.equal(crc32(helloBytes), 0xcbf43926);

  const zip = createZipArchive([
    { path: 'README.md', content: 'Hello Doodlewood' },
    { path: 'nested/config.json', content: JSON.stringify({ ok: true }) },
  ]);
  const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
  // Local file header signature 0x04034b50
  assert.equal(view.getUint32(0, true), 0x04034b50);
  // End of Central Directory signature 0x06054b50 near tail
  const eocdOffset = zip.length - 22;
  assert.equal(view.getUint32(eocdOffset, true), 0x06054b50);
  assert.equal(view.getUint16(eocdOffset + 10, true), 2);
});

test('releaseKitEngine validates white-label branding and packages multi-platform ZIP archive', () => {
  const validCheck = validateWhiteLabelConfig(DEFAULT_WHITE_LABEL_CONFIG);
  assert.equal(validCheck.valid, true);
  assert.equal(validCheck.errors.length, 0);

  const badCheck = validateWhiteLabelConfig({
    ...DEFAULT_WHITE_LABEL_CONFIG,
    appName: 'A',
    bundleId: 'INVALID BUNDLE!',
    privacyContactEmail: 'not-an-email',
  });
  assert.equal(badCheck.valid, false);
  assert.ok(badCheck.errors.length >= 3);

  const iconSvg = renderWhiteLabelIconSvg(DEFAULT_WHITE_LABEL_CONFIG);
  assert.ok(iconSvg.includes('<svg') && iconSvg.includes(DEFAULT_WHITE_LABEL_CONFIG.accentHex));

  const files = buildReleaseKitFiles(DEFAULT_WHITE_LABEL_CONFIG);
  const paths = files.map(f => f.path);
  assert.ok(paths.includes('README-BUILD.md'));
  assert.ok(paths.includes('mobile/capacitor.config.ts'));
  assert.ok(paths.includes('desktop-tauri/src-tauri/tauri.conf.json'));
  assert.ok(paths.includes('desktop-electron/main.cjs'));
  assert.ok(paths.includes('docker/Dockerfile'));
  assert.ok(paths.includes('cloudflare/wrangler.toml'));
  assert.ok(!paths.includes('firebase/firestore.rules'), 'Default release kit should be Firebase-free');
  assert.ok(paths.includes('mac-local/install-and-run-mac.command'));
  assert.ok(paths.includes('store/privacy-policy.html'));

  const kit = buildReleaseKitZip(DEFAULT_WHITE_LABEL_CONFIG);
  assert.ok(kit.zipBytes.length > 5000);
  const view = new DataView(kit.zipBytes.buffer, kit.zipBytes.byteOffset, kit.zipBytes.byteLength);
  assert.equal(view.getUint32(0, true), 0x04034b50);
});

test('craftPackEngine signs deterministic checksums, rejects tampering, and roundtrips full studio backups', () => {
  const pack = createCraftPack({
    title: 'Mossy Woodland Friends',
    authorName: 'Maya',
    description: 'Two paper pals and a forest stage.',
    creations: STARTER_CREATIONS.slice(0, 2),
    scenes: STARTER_SCENES.slice(0, 1),
    customAssets: [],
  });
  assert.equal(pack.format, 'doodlewood-pack-v1');
  assert.equal(
    pack.checksum,
    computePackChecksum({
      title: pack.title,
      creations: pack.creations,
      scenes: pack.scenes,
      customAssets: pack.customAssets,
    })
  );

  const parsedOk = validateAndParseCraftPack(JSON.stringify(pack));
  assert.equal(parsedOk.ok, true);

  const tampered = { ...pack, title: 'Tampered Title' };
  const parsedBad = validateAndParseCraftPack(JSON.stringify(tampered));
  assert.equal(parsedBad.ok, false);

  const backup = createFullStudioBackup({
    preferences: DEFAULT_PREFS,
    profiles: DEFAULT_MAKER_PROFILES,
    activeProfileId: DEFAULT_MAKER_PROFILES[0].id,
    creations: STARTER_CREATIONS,
    scenes: STARTER_SCENES,
    customAssets: [],
    whiteLabelConfig: DEFAULT_WHITE_LABEL_CONFIG,
    safety: DEFAULT_SAFETY_CONFIG,
    cloudConfig: DEFAULT_CLOUD_SYNC_CONFIG,
  });
  const backupParsed = parseFullStudioBackup(JSON.stringify(backup));
  assert.equal(backupParsed.ok, true);
  if (backupParsed.ok) {
    assert.equal(backupParsed.backup.creations.length, STARTER_CREATIONS.length);
  }
});

test('passportEngine provides 20 stitched badges, unlocks achievements, and deterministic daily challenges', () => {
  assert.equal(CRAFT_BADGES.length, 20);

  const maya = createMakerProfile({
    id: 'maker-maya',
    name: 'Maya',
    avatarBody: 'fox',
    avatarColor: '#e2574c',
    ribbonColor: '#e2574c',
  });
  assert.equal(maya.earnedBadgeIds.length, 0);

  const afterSave = incrementMakerStat(maya, 'creationsCount', 1);
  assert.ok(afterSave.newlyUnlocked.some(b => b.id === 'first-cutout'));
  assert.ok(afterSave.profile.earnedBadgeIds.includes('first-cutout'));

  const afterOrigami = incrementMakerStat(afterSave.profile, 'origamiFolded', 1);
  assert.ok(afterOrigami.newlyUnlocked.some(b => b.id === 'origami-folder'));

  const afterStickers = incrementMakerStat(afterOrigami.profile, 'stickersPressed', 3);
  assert.ok(afterStickers.newlyUnlocked.some(b => b.id === 'sticker-press'));
  assert.ok(afterStickers.newlyUnlocked.some(b => b.id === 'studio-collector'));

  const afterWeather = incrementMakerStat(afterStickers.profile, 'weatherChanged', 1);
  assert.ok(afterWeather.newlyUnlocked.some(b => b.id === 'weather-weaver'));

  const withChallenge = evaluateEarnedBadges({
    ...afterWeather.profile,
    completedChallengeDates: ['2026-12-08'],
  });
  assert.ok(withChallenge.newlyUnlocked.some(b => b.id === 'daily-stamp-1'));

  const d1 = getDailyCraftChallenge(new Date(2026, 9, 15));
  const d2 = getDailyCraftChallenge(new Date(2026, 9, 15));
  assert.deepEqual(d1, d2);
  assert.equal(d1.season, 'autumn');
  assert.equal(d1.dateKey, '2026-10-15');
});

test('seasonalPacks supplies 6 multi-plane shadowbox worlds and storageAdapter supports local, local_mac, and cloudflare', async () => {
  assert.equal(SEASONAL_SHADOWBOX_PACKS.length, 6);
  for (const pack of SEASONAL_SHADOWBOX_PACKS) {
    assert.ok(pack.dioramaTemplate.layers.length >= 3);
    assert.ok(pack.dioramaTemplate.props.length >= 5);
    assert.equal(getSeasonalShadowboxPack(pack.id).id, pack.id);
  }

  const localAdapter = createStorageAdapter(DEFAULT_CLOUD_SYNC_CONFIG);
  assert.equal(localAdapter.describe().ready, true);
  assert.equal((await localAdapter.testConnection()).ok, true);

  const macAdapter = createStorageAdapter({ ...DEFAULT_CLOUD_SYNC_CONFIG, driver: 'local_mac' });
  assert.equal(macAdapter.describe().ready, true);
  assert.ok(macAdapter.describe().label.includes('Mac Local Disk Vault'));

  const cfUnconfigured = createStorageAdapter({ ...DEFAULT_CLOUD_SYNC_CONFIG, driver: 'cloudflare' });
  assert.equal(cfUnconfigured.describe().ready, false);
  assert.equal((await cfUnconfigured.testConnection()).ok, false);
});

test('origamiEngine renders 6 models across 5 steps and builds printable folding sheets', () => {
  assert.equal(ORIGAMI_MODELS.length, 6);
  assert.equal(ORIGAMI_PAPERS.length, 6);
  for (const m of ORIGAMI_MODELS) {
    assert.equal(m.steps.length, 5);
    const step0 = renderOrigamiStepSvg(m.id, 'washi_teal', 0);
    const step4 = renderOrigamiStepSvg(m.id, 'sun_foil', 4);
    assert.ok(step0.startsWith('<svg') && step0.includes('</svg>'));
    assert.ok(step4.startsWith('<svg') && step4.includes('</svg>'));
    assert.notEqual(step0, step4);
  }
  const uri = origamiToDataUri('crane', 'mulberry_berry', 4);
  assert.ok(uri.startsWith('data:image/svg+xml;charset=utf-8,'));
  const html = buildPrintableOrigamiPatternHtml('fox', 'kraft_warm');
  assert.ok(html.includes('<!doctype html>') && html.includes('Origami Fox'));
});

test('stickerEngine renders 6 shapes x 10 emblems with foil/stitch and builds 12-up printable sticker sheet', () => {
  assert.equal(STICKER_SHAPES.length, 6);
  assert.equal(STICKER_EMBLEMS.length, 10);
  assert.equal(STICKER_PALETTES.length, 8);
  const svg = renderStickerSvg({
    ...DEFAULT_STICKER_SPEC,
    shape: 'postage',
    emblem: 'butterfly',
    label: 'CRAFT MAIL',
    foilSheen: true,
    deckleEdge: true,
  });
  assert.ok(svg.startsWith('<svg') && svg.includes('CRAFT MAIL') && svg.includes('st-foil-'));
  const uri = stickerToDataUri(DEFAULT_STICKER_SPEC);
  assert.ok(uri.startsWith('data:image/svg+xml;charset=utf-8,'));
  const sheet = buildPrintableStickerSheetHtml([DEFAULT_STICKER_SPEC]);
  assert.ok(sheet.includes('<!doctype html>') && (sheet.match(/class="cell"/g)?.length ?? 0) === 12);
});

test('nlRouter resolves origami, stickers, cut-paper weather, and 4 new diorama props', () => {
  const orig = parseLocalNaturalLanguage('fold a fox in origami');
  assert.equal(orig.matched, true);
  assert.ok(orig.actions.some(a => a.type === 'navigate' && a.route === 'origami' && a.param === 'fox'));

  const stk = parseLocalNaturalLanguage('open sticker workshop');
  assert.equal(stk.matched, true);
  assert.ok(stk.actions.some(a => a.type === 'navigate' && a.route === 'stickers'));

  const wx = parseLocalNaturalLanguage('make it snow with a lighthouse and hot air balloon and felt rainbow');
  assert.equal(wx.matched, true);
  assert.ok(
    wx.actions.some(
      a =>
        a.type === 'diorama_build' &&
        a.weather === 'snowflakes' &&
        a.addProps?.includes('cardboard_lighthouse') &&
        a.addProps?.includes('paper_hot_air_balloon') &&
        a.addProps?.includes('felt_rainbow')
    )
  );
});

test('history engine supports bounded push, undo, redo, branch clearing, and reset', () => {
  let h = createHistory('v0', 5);
  assert.equal(canUndo(h), false);
  assert.equal(canRedo(h), false);

  h = pushHistory(h, 'v1');
  h = pushHistory(h, 'v2');
  assert.equal(h.present, 'v2');
  assert.equal(canUndo(h), true);
  assert.equal(canRedo(h), false);

  h = undoHistory(h);
  assert.equal(h.present, 'v1');
  assert.equal(canRedo(h), true);

  h = redoHistory(h);
  assert.equal(h.present, 'v2');
  assert.equal(canRedo(h), false);

  // Branching clears future stack
  h = undoHistory(h);
  h = pushHistory(h, 'v2b');
  assert.equal(h.present, 'v2b');
  assert.equal(canRedo(h), false);

  // Max depth bound enforced
  for (let i = 0; i < 12; i++) {
    h = pushHistory(h, `step-${i}`);
  }
  assert.equal(h.past.length, 5);

  h = resetHistory('fresh', 10);
  assert.equal(h.present, 'fresh');
  assert.equal(h.past.length, 0);
});

test('foleyEngine exposes 8 offline theater effects and puppet quick speech lines', () => {
  assert.equal(FOLEY_SOUNDS.length, 8);
  const ids = new Set(FOLEY_SOUNDS.map(s => s.id));
  assert.equal(ids.size, 8);
  assert.ok(ids.has('boing') && ids.has('chime') && ids.has('applause') && ids.has('fanfare'));
  assert.ok(QUICK_SPEECH_LINES.length >= 6);
});

test('storyVideoEngine getPropVisualUri respects customImageUrl cutouts and customized diorama props', () => {
  const customProp = createDioramaProp('cardboard_cottage', 200, 180, {
    label: 'My Sticker',
    customImageUrl: 'data:image/png;base64,iVBORw0KGgo=',
  });
  assert.equal(getPropVisualUri(customProp), 'data:image/png;base64,iVBORw0KGgo=');

  const styledProp = createDioramaProp('felt_pine', 240, 200, {
    color: '#e2574c',
    creased: true,
  });
  const uri = getPropVisualUri(styledProp);
  assert.ok(uri.startsWith('data:image/svg+xml;utf8,'));
  assert.ok(decodeURIComponent(uri).includes('#e2574c'));
});

test('all 12 craft body rigs keep cheeks symmetrically centered inside face bounds and landmarks in SVG bounds', () => {
  assert.equal(CRAFT_BODIES.length, 12);
  for (const body of CRAFT_BODIES) {
    const rig = BODY_RIGS[body.id];
    assert.ok(rig, `Missing BODY_RIGS entry for ${body.id}`);
    const [minX, maxX] = rig.faceBoundsAtCheekY;
    assert.ok(minX < maxX, `${body.id} faceBoundsAtCheekY invalid`);
    if (rig.cheekLeft && rig.cheekRight) {
      const mid = (rig.cheekLeft.x + rig.cheekRight.x) / 2;
      assert.ok(
        Math.abs(mid - rig.faceCenterX) <= 1,
        `${body.id} cheeks off-center: mid=${mid} vs faceCenterX=${rig.faceCenterX}`
      );
      assert.equal(rig.cheekLeft.y, rig.cheekRight.y, `${body.id} cheeks Y mismatch`);
      assert.ok(
        rig.cheekLeft.x - rig.cheekR >= minX - 2,
        `${body.id} left cheek escapes face minX (${rig.cheekLeft.x - rig.cheekR} < ${minX})`
      );
      assert.ok(
        rig.cheekRight.x + rig.cheekR <= maxX + 2,
        `${body.id} right cheek escapes face maxX (${rig.cheekRight.x + rig.cheekR} > ${maxX})`
      );
    } else if (rig.cheekLeft) {
      // Single-side profile body (e.g., whale)
      assert.ok(rig.cheekLeft.x - rig.cheekR >= minX - 2 && rig.cheekLeft.x + rig.cheekR <= maxX + 2);
    }
    assert.ok(rig.headgear.x >= 40 && rig.headgear.x <= 260);
    assert.ok(rig.headgear.y >= 10 && rig.headgear.y <= 140);
    assert.ok(rig.mouth.y >= 90 && rig.mouth.y <= 230);
    assert.ok(rig.neckY >= 120 && rig.neckY <= 235);
  }
});

test('craftBox plucking, part offsets, harmonized crown/cape rendering, and thumbnails work cleanly', () => {
  const recipe = {
    ...recipeFromSeed(1),
    body: 'frog' as const,
    headgear: 'crown' as const,
    accessory: 'cape' as const,
    headgearColor: '#d9534f',
    accessoryColor: '#2d7d63',
    cheekColor: '#ff77aa',
    partOffsets: {
      headgear: { dx: 6, dy: -4, scale: 1.15, rotation: 8 },
    },
  };
  const svgFull = renderCraftSvg(recipe);
  assert.ok(svgFull.includes('#d9534f'), 'Custom crown color should render in crown art');
  assert.ok(svgFull.includes('#2d7d63'), 'Custom cape color should render in cape art');
  assert.ok(svgFull.includes('#ff77aa'), 'Custom cheek color should render in cheeks art');
  assert.ok(svgFull.includes('Golden brass cape clasp'), 'Cape should include front golden clasp');
  assert.ok(svgFull.includes('rotate(8)'), 'Part offset rotation should be applied');

  // Pluck headgear, accessory, and cheeks off
  const pluckedRecipe = {
    ...recipe,
    hiddenParts: ['headgear', 'accessory', 'cheeks'] as import('../types').CraftPartSlot[],
  };
  const svgPlucked = renderCraftSvg(pluckedRecipe);
  assert.ok(!svgPlucked.includes('#d9534f'), 'Plucked headgear should be omitted from SVG');
  assert.ok(!svgPlucked.includes('#2d7d63'), 'Plucked cape should be omitted from SVG');
  assert.ok(!svgPlucked.includes('#ff77aa'), 'Plucked cheeks should be omitted from SVG');
  assert.ok(!svgPlucked.includes('Golden brass cape clasp'), 'Plucked cape front clasp should be omitted');

  const regions = getPartHitRegions(pluckedRecipe);
  assert.equal(regions.length, CRAFT_PART_SLOTS.length);
  assert.equal(regions.find(r => r.slot === 'headgear')?.attached, false);
  assert.equal(regions.find(r => r.slot === 'accessory')?.attached, false);
  assert.equal(regions.find(r => r.slot === 'cheeks')?.attached, false);
  assert.equal(regions.find(r => r.slot === 'eyes')?.attached, true);

  for (const slot of CRAFT_PART_SLOTS) {
    const thumb = renderPartThumbnailUri(recipe, slot.id);
    assert.ok(
      thumb.startsWith('data:image/svg+xml;charset=utf-8,'),
      `Thumbnail for ${slot.id} should be SVG data URI`
    );
  }
});

test('custom character moves evaluate bounded finite transforms and starters include editable craft recipes', () => {
  const defaultMoves = getDefaultMovesForBody('frog');
  assert.ok(defaultMoves.length >= 3);

  for (const motion of CUSTOM_MOVE_MOTIONS) {
    const move = { ...defaultMoves[0], motion: motion.id, height: 42, tilt: 16, squash: 18, speed: 2 as const };
    for (const phase of [0, 0.25, 0.5, 0.75]) {
      const frame = evaluateCustomMoveFrame(move, phase);
      assert.ok(Number.isFinite(frame.translateX) && Math.abs(frame.translateX) < 120);
      assert.ok(Number.isFinite(frame.translateY) && Math.abs(frame.translateY) < 120);
      assert.ok(Number.isFinite(frame.rotateDeg) && Math.abs(frame.rotateDeg) <= 365);
      assert.ok(Number.isFinite(frame.scaleX) && frame.scaleX > 0.3 && frame.scaleX < 2.2);
      assert.ok(Number.isFinite(frame.scaleY) && frame.scaleY > 0.3 && frame.scaleY < 2.2);
    }
  }

  const starterCharacters = STARTER_CREATIONS.filter(c => c.kind !== 'world');
  assert.equal(starterCharacters.length, 5);
  for (const starter of starterCharacters) {
    assert.ok(starter.craftRecipe, `Starter ${starter.name} should have an editable craftRecipe`);
    assert.ok((starter.customMoves?.length ?? 0) >= 3, `Starter ${starter.name} should have default customMoves`);
    const svg = renderCraftSvg(starter.craftRecipe!);
    assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'));
  }
});

test('qrEngine generates deterministic ISO QR matrices with valid finder patterns and crisp SVG', () => {
  const shortQr = generateQrMatrix('https://mac.ts.net');
  assert.equal(shortQr.size, 21 + (shortQr.version - 1) * 4);
  assert.equal(shortQr.modules.length, shortQr.size);

  // Verify 7x7 top-left finder pattern border & 3x3 center
  for (let i = 0; i < 7; i++) {
    assert.equal(shortQr.modules[0][i], true);
    assert.equal(shortQr.modules[6][i], true);
    assert.equal(shortQr.modules[i][0], true);
    assert.equal(shortQr.modules[i][6], true);
  }
  assert.equal(shortQr.modules[3][3], true);
  assert.equal(shortQr.modules[1][1], false);

  const longUrl = 'https://doodlewood-mac-studio.tail123456.ts.net/export/devices';
  const longQr = generateQrMatrix(longUrl);
  assert.ok(longQr.version >= 3 && longQr.size >= 29);

  const svg = renderQrSvg(longUrl);
  assert.ok(svg.startsWith('<svg') && svg.includes('shape-rendering="crispEdges"') && svg.includes('<path d="M'));
  assert.ok(qrCodeDataUri(longUrl).startsWith('data:image/svg+xml;charset=utf-8,'));
});

test('personalDeviceKit detects iPadOS 13+ desktop Safari, warns on plain LAN HTTP, and builds Mac Tailscale/Cloud/Xcode ZIP', () => {
  // iPadOS 13+ Safari reports Macintosh UA + maxTouchPoints > 1
  const ipadEnv = classifyDeviceEnvironment({
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Safari/605.1.15',
    platform: 'MacIntel',
    maxTouchPoints: 5,
    protocol: 'https:',
    hostname: 'studio.tail1234.ts.net',
    isSecureContext: true,
    hasServiceWorker: true,
    hasMediaDevices: true,
  });
  assert.equal(ipadEnv.deviceKind, 'ipad');
  assert.equal(ipadEnv.isIPad, true);
  assert.equal(ipadEnv.isIOS, true);
  assert.equal(ipadEnv.isPlainLanHttp, false);
  assert.equal(ipadEnv.mediaDevicesSupported, true);

  // Plain LAN HTTP on iPhone should flag isPlainLanHttp and disable mediaDevicesSupported
  const lanPhone = classifyDeviceEnvironment({
    userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148 Safari/604.1',
    maxTouchPoints: 5,
    protocol: 'http:',
    hostname: '192.168.1.42',
    isSecureContext: false,
    hasMediaDevices: true,
  });
  assert.equal(lanPhone.deviceKind, 'iphone');
  assert.equal(lanPhone.isIPhone, true);
  assert.equal(lanPhone.isPlainLanHttp, true);
  assert.equal(lanPhone.mediaDevicesSupported, false);

  assert.equal(normalizeTailscaleHost('https://My-Mac.Tail99.ts.net:3000/home'), 'my-mac.tail99.ts.net');
  assert.equal(sanitizeLocalPort(80), 1024);
  assert.equal(sanitizeLocalPort(3456), 3456);
  assert.equal(normalizeCloudUrl('doodlewood.pages.dev/'), 'https://doodlewood.pages.dev');

  const customPersonal = {
    ...DEFAULT_PERSONAL_DEVICE_CONFIG,
    tailscaleHost: 'studio-mac.tail42ab.ts.net',
    localPort: 3100,
    preferredPath: 'tailscale' as const,
  };
  assert.equal(buildPersonalTargetUrl(customPersonal), 'https://studio-mac.tail42ab.ts.net');

  const kitFiles = buildPersonalDeviceKitFiles(customPersonal, DEFAULT_WHITE_LABEL_CONFIG);
  const paths = kitFiles.map(f => f.path);
  assert.equal(kitFiles.length, 11);
  assert.ok(paths.includes('mac-local/install-and-run-mac.command'));
  assert.ok(paths.includes('mac-local/build-static-pwa.command'));
  assert.ok(paths.includes('tailscale/start-doodlewood-tailscale.command'));
  assert.ok(paths.includes('tailscale/stop-doodlewood-tailscale.command'));
  assert.ok(paths.includes('tailscale/com.doodlewood.studio.plist'));
  assert.ok(paths.includes('personal-cloud/deploy-cloudflare.sh'));
  assert.ok(paths.includes('personal-cloud/functions/api/nl/interpret.ts'));
  assert.ok(!paths.includes('personal-cloud/deploy-firebase.sh'), 'Mac kit must be Firebase-free');
  assert.ok(paths.includes('mobile/setup-ios-xcode-mac.sh'));
  assert.ok(paths.includes('mobile/refresh-ios-sideload.command'));
  assert.ok(paths.includes('mobile/ios-info-plist-snippet.xml'));
  assert.ok(paths.includes('PERSONAL-IPHONE-IPAD-GUIDE.md'));

  const startScript = kitFiles.find(f => f.path === 'tailscale/start-doodlewood-tailscale.command')!;
  assert.ok(typeof startScript.content === 'string' && startScript.content.includes('studio-mac.tail42ab.ts.net'));
  assert.ok(typeof startScript.content === 'string' && startScript.content.includes('PORT="3100"'));

  const cfFunc = kitFiles.find(f => f.path === 'personal-cloud/functions/api/nl/interpret.ts')!;
  assert.ok(typeof cfFunc.content === 'string' && cfFunc.content.includes('onRequestPost'));
  assert.ok(!String(cfFunc.content).includes('googleapis.com'), 'Cloudflare function must be Google-free');

  const refreshScript = kitFiles.find(f => f.path === 'mobile/refresh-ios-sideload.command')!;
  assert.ok(typeof refreshScript.content === 'string' && refreshScript.content.includes('cap sync ios'));

  const zip = buildPersonalDeviceKitZip(customPersonal, DEFAULT_WHITE_LABEL_CONFIG);
  const view = new DataView(zip.zipBytes.buffer, zip.zipBytes.byteOffset, zip.zipBytes.byteLength);
  assert.equal(view.getUint32(0, true), 0x04034b50);

  // All-in-One Release Kit should also include the personal Mac Local, Tailscale, Cloudflare & Xcode files
  const fullKitPaths = buildReleaseKitFiles(DEFAULT_WHITE_LABEL_CONFIG, customPersonal).map(f => f.path);
  assert.ok(fullKitPaths.includes('mac-local/install-and-run-mac.command'));
  assert.ok(fullKitPaths.includes('tailscale/start-doodlewood-tailscale.command'));
  assert.ok(fullKitPaths.includes('personal-cloud/functions/api/nl/interpret.ts'));
  assert.ok(fullKitPaths.includes('mobile/refresh-ios-sideload.command'));
});

test('musicLessonsEngine provides 8 progressive Kodaly/Orff lessons and engraves crisp treble staff SVG', () => {
  assert.equal(MUSIC_LESSONS.length, 8);
  const stages = new Set(MUSIC_LESSONS.map(l => l.stage));
  assert.ok(
    stages.has('Rhythm & Steady Beat') &&
      stages.has('Treble Staff & Solfège') &&
      stages.has('Rounds & Performance')
  );

  const cMeta = pitchToNoteMeta(0);
  assert.equal(cMeta.letter, 'C');
  assert.equal(cMeta.solfege, 'Do');
  assert.equal(cMeta.staffStep, 0);

  assert.equal(durationToRhythmSyllable(2, false), 'Ta');
  assert.equal(durationToRhythmSyllable(1, false), 'Ti');
  assert.equal(durationToRhythmSyllable(4, false), 'Ta-a');
  assert.equal(durationToRhythmSyllable(2, true), 'Sh');

  for (const lesson of MUSIC_LESSONS) {
    assert.ok(lesson.notes.length >= 8, `Lesson ${lesson.id} should have at least 8 notes`);
    const score = lessonToScore(lesson);
    assert.equal(score.notes.length, lesson.notes.length);
    const back = scoreToLessonNotes(score);
    assert.equal(back.length, lesson.notes.length);
  }

  const hotCross = getMusicLessonById('lesson-1-hot-cross-buns');
  const svg = renderSheetMusicSvg(hotCross.notes, {
    title: hotCross.songTitle,
    subtitle: hotCross.origin,
    timeSignature: hotCross.timeSignature,
    tempo: hotCross.tempo,
    showNoteLetters: true,
    showSolfege: true,
    showRhythmSyllables: true,
    showFingerNumbers: true,
    includeBlankPracticeStaves: 2,
  });
  assert.ok(svg.includes('<svg') && svg.includes('</svg>'));
  assert.ok(svg.includes('Hot Cross Buns'));
  assert.ok(svg.includes('Mi') && svg.includes('Re') && svg.includes('Do'));
});

test('printStudioEngine builds valid print HTML for all 5 modes and respects Letter, A4, and 5x7 @page rules', () => {
  const lesson = MUSIC_LESSONS[0];
  const recipe = recipeFromSeed(42);
  const book = {
    type: 'book' as const,
    templateId: 'field_journal' as const,
    subtitle: 'Meadow Storybook',
    pages: [
      { id: 'p1', heading: 'Chapter 1', caption: 'Mossy Frog walked across the river.', stickers: [] },
    ],
  };

  assert.equal(PAPER_SPECS.letter.cssPageSize, 'letter');
  assert.equal(PAPER_SPECS.a4.cssPageSize, 'A4');
  assert.equal(PAPER_SPECS.card_5x7.cssPageSize, '5in 7in');

  const sheetHtml = buildPrintStudioDocumentHtml(
    { ...DEFAULT_PRINT_STUDIO_CONFIG, mode: 'sheet_music', paperSize: 'a4', orientation: 'landscape', studentName: 'Ava' },
    { lesson }
  );
  assert.ok(sheetHtml.includes('size: A4 landscape;'));
  assert.ok(sheetHtml.includes('Ava'));
  assert.ok(sheetHtml.includes('Hot Cross Buns'));

  const worksheetHtml = buildPrintStudioDocumentHtml(
    { ...DEFAULT_PRINT_STUDIO_CONFIG, mode: 'music_worksheet', inkMode: 'ink_saver_outline', paperSize: 'letter' },
    { lesson }
  );
  assert.ok(worksheetHtml.includes('Every Good Boy Does Fine') || worksheetHtml.includes('F-A-C-E'));

  const dollHtml = buildPrintStudioDocumentHtml(
    { ...DEFAULT_PRINT_STUDIO_CONFIG, mode: 'paper_doll', paperSize: 'card_5x7' },
    { recipe }
  );
  assert.ok(dollHtml.includes('size: 5in 7in portrait;'));
  assert.ok(dollHtml.includes('Fold') || dollHtml.includes('Wardrobe'));

  const coloringHtml = buildPrintStudioDocumentHtml(
    { ...DEFAULT_PRINT_STUDIO_CONFIG, mode: 'coloring_page', inkMode: 'ink_saver_outline' },
    { recipe }
  );
  assert.ok(coloringHtml.includes('<svg') && coloringHtml.includes('Color-Your-Own Character Sheet'));

  const bookHtml = buildPrintStudioDocumentHtml(
    { ...DEFAULT_PRINT_STUDIO_CONFIG, mode: 'storybook_sheet' },
    { book: { title: 'Frog Story', data: book } }
  );
  assert.ok(bookHtml.includes('Frog Story') && bookHtml.includes('Chapter 1'));
});

test('importHubEngine classifies uploads, sanitizes SVGs, enforces 8MB audio cap, and roundtrips project JSON', () => {
  assert.equal(classifyImportFile('sketch.png', 'image/png'), 'image_cutout');
  assert.equal(classifyImportFile('vector.svg', 'image/svg+xml'), 'svg_asset');
  assert.equal(classifyImportFile('splash.mp3', 'audio/mpeg'), 'custom_audio');
  assert.equal(classifyImportFile('frog-project.json', 'application/json'), 'project_json');
  assert.equal(classifyImportFile('holiday.doodlepack.json', 'application/json'), 'craft_pack');
  assert.equal(classifyImportFile('full.doodlewood-backup.json', 'application/json'), 'full_backup');
  assert.equal(classifyImportFile('archive.exe', 'application/octet-stream'), 'unsupported');

  assert.equal(validateAudioFileMeta('bell.wav', 'audio/wav', 250_000).ok, true);
  assert.equal(validateAudioFileMeta('huge.mp3', 'audio/mpeg', 12 * 1024 * 1024).ok, false);
  assert.ok(formatByteSize(1536).includes('KB'));

  const safeSvg = buildSafeSvgAssetFromText(
    '<svg xmlns="http://www.w3.org/2000/svg" onclick="alert(1)"><script>evil()</script><circle cx="10" cy="10" r="8"/></svg>',
    'star.svg',
    'svg-test-1'
  );
  assert.equal(safeSvg.ok, true);
  if (safeSvg.ok) {
    const decoded = decodeURIComponent(safeSvg.asset.dataUrl);
    assert.ok(!decoded.includes('<script'));
    assert.ok(!decoded.includes('onclick='));
  }

  const projectJson = JSON.stringify({
    app: 'Doodlewood Craft Box Studio',
    title: 'Pocket Toad',
    recipe: recipeFromSeed(99),
    animation: { preset: 'hop', fps: 8 },
  });
  const parsed = parseAnyStudioJson(projectJson);
  assert.equal(parsed.kind, 'project_json');
  if (parsed.kind === 'project_json') {
    const creation = buildCreationFromImportedProject(parsed.project, 'cr-import-1', 'prof-1');
    assert.equal(creation.name, 'Pocket Toad');
    assert.equal(creation.craftRecipe?.seed, 99);
  }
});

test('craftPackEngine preserves portable mediaBlobs in FullStudioBackup and estimates byte size', () => {
  const sampleMedia = [
    {
      id: 'aud-1',
      kind: 'custom_audio' as const,
      label: 'Frog Ribbit',
      mimeType: 'audio/wav',
      dataUrl: 'data:audio/wav;base64,UklGRg==',
      durationMs: 1500,
      byteSize: 4096,
      createdAt: Date.now(),
    },
  ];
  assert.equal(estimateMediaBlobsBytes(sampleMedia), 4096);

  const backup = createFullStudioBackup({
    creations: STARTER_CREATIONS,
    scenes: STARTER_SCENES,
    customAssets: [],
    profiles: DEFAULT_MAKER_PROFILES,
    activeProfileId: DEFAULT_MAKER_PROFILES[0].id,
    preferences: DEFAULT_PREFS,
    whiteLabelConfig: DEFAULT_WHITE_LABEL_CONFIG,
    safety: DEFAULT_SAFETY_CONFIG,
    cloudConfig: DEFAULT_CLOUD_SYNC_CONFIG,
    mediaBlobs: sampleMedia,
  });
  assert.equal(backup.appVersion, '2.1.0');
  assert.equal(backup.mediaBlobs?.length, 1);

  const restored = parseFullStudioBackup(JSON.stringify(backup));
  assert.equal(restored.ok, true);
  if (restored.ok) {
    assert.equal(restored.backup.mediaBlobs?.length, 1);
    assert.equal(restored.backup.mediaBlobs?.[0].label, 'Frog Ribbit');
  }
});

test('localMacVault roundtrips studio snapshots and project runtime has zero Google/Firebase dependencies', () => {
  const snap = buildLocalVaultSnapshot({
    calm: true,
    preferences: DEFAULT_PREFS,
    profiles: DEFAULT_MAKER_PROFILES,
    creations: STARTER_CREATIONS,
    scenes: STARTER_SCENES,
    customAssets: [],
    deviceLabel: 'MacBook Pro',
  });
  assert.equal(snap.format, 'doodlewood-local-vault-v1');
  const counts = summarizeVaultCounts(snap);
  assert.equal(counts.creations, STARTER_CREATIONS.length);
  assert.equal(counts.scenes, STARTER_SCENES.length);

  const parsed = parseLocalVaultSnapshot(JSON.parse(JSON.stringify(snap)));
  assert.equal(parsed.ok, true);
  if (parsed.ok) {
    assert.equal(parsed.snapshot.calm, true);
    assert.equal(parsed.snapshot.deviceLabel, 'MacBook Pro');
  }
  assert.equal(parseLocalVaultSnapshot({ format: 'wrong' }).ok, false);

  const root = process.cwd();
  const indexHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf-8');
  assert.ok(!indexHtml.includes('fonts.googleapis.com'), 'index.html must not load Google Fonts CDN');
  assert.ok(!indexHtml.includes('fonts.gstatic.com'), 'index.html must not connect to fonts.gstatic.com');

  const viteCfg = fs.readFileSync(path.join(root, 'vite.config.ts'), 'utf-8');
  assert.ok(!viteCfg.includes('fonts.googleapis.com'), 'vite.config.ts must not cache Google Fonts CDN');
  assert.ok(viteCfg.includes('VitePWA'), 'vite.config.ts must configure offline VitePWA');

  const serverTs = fs.readFileSync(path.join(root, 'server.ts'), 'utf-8');
  assert.ok(!serverTs.includes('@google/genai'), 'server.ts must not depend on @google/genai');
  assert.ok(serverTs.includes('/api/local-vault'), 'server.ts must expose Local Mac Disk Vault API');

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf-8')) as {
    dependencies?: Record<string, string>;
  };
  assert.equal(pkg.dependencies?.firebase, undefined, 'package.json must not depend on firebase');
  assert.equal(pkg.dependencies?.['@google/genai'], undefined, 'package.json must not depend on @google/genai');
  assert.ok(pkg.dependencies?.['@fontsource/fraunces'], 'Local fonts must be bundled via @fontsource');
  assert.ok(fs.existsSync(path.join(root, 'mac-run-local.command')), 'Root Mac launcher script must exist');
});




test('security: sanitizes malicious CraftRecipe colors, overlay URLs, and SVG uploads', () => {
  const base = recipeFromSeed(7);
  const poisoned = {
    ...base,
    primaryColor: '" onload="alert(1)',
    cheekColor: '#fff" onclick="alert(2)',
    headgearColor: 'javascript:alert(3)',
    customOverlayUrl: '"/><img src=x onerror=alert(1)><a x="',
  };
  const svg = renderCraftSvg(poisoned);
  assert.ok(!svg.includes('onerror='));
  assert.ok(!svg.includes('onload='));
  assert.ok(!svg.includes('onclick='));
  assert.ok(!svg.includes('<img'));

  const svgUpload = buildSafeSvgAssetFromText(
    '<svg xmlns="http://www.w3.org/2000/svg"><foreignObject><body onload="alert(1)"></body></foreignObject><animate attributeName="href" values="javascript:alert(1)"/><use href="data:image/svg+xml;base64,PHNjcmlwdD4="/><circle cx="10" cy="10" r="5" onclick="alert(2)"/></svg>',
    'evil.svg',
    'asset-evil'
  );
  assert.equal(svgUpload.ok, true);
  if (svgUpload.ok) {
    const decoded = decodeURIComponent(svgUpload.asset.dataUrl);
    assert.ok(!/foreignObject/i.test(decoded));
    assert.ok(!/<animate/i.test(decoded));
    assert.ok(!/<use/i.test(decoded));
    assert.ok(!/onclick=/i.test(decoded));
    assert.ok(!/javascript:/i.test(decoded));
  }

  const imported = parseAnyStudioJson(
    JSON.stringify({
      title: 'Evil',
      recipe: {
        ...base,
        customOverlayUrl: '"/><script>alert(1)</script>',
        primaryColor: 'red" onmouseover="alert(1)',
      },
    })
  );
  assert.equal(imported.kind, 'project_json');
  if (imported.kind === 'project_json') {
    assert.equal(imported.project.recipe.customOverlayUrl, undefined);
    assert.equal(imported.project.recipe.primaryColor, recipeFromSeed(42).primaryColor);
  }
});
