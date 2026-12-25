import type {
  CraftBadge,
  CraftBodyId,
  CraftMaterialId,
  DailyCraftChallenge,
  MakerProfile,
  MakerStats,
  RouteName,
} from '../types';

export const EMPTY_MAKER_STATS: MakerStats = {
  creationsCount: 0,
  cutsCount: 0,
  dioramasCount: 0,
  moviesRecorded: 0,
  booksMade: 0,
  packsShared: 0,
  voiceoversRecorded: 0,
  cutoutsImported: 0,
  origamiFolded: 0,
  stickersPressed: 0,
  weatherChanged: 0,
};

export const MAKER_RIBBON_COLORS = [
  { id: 'leaf', label: 'Meadow Leaf', hex: '#3f9b5f' },
  { id: 'berry', label: 'Berry Red', hex: '#e2574c' },
  { id: 'sky', label: 'Paper Sky', hex: '#3d8fd6' },
  { id: 'sun', label: 'Honey Gold', hex: '#f4b63f' },
  { id: 'plum', label: 'Mulberry Plum', hex: '#8a5fbf' },
  { id: 'teal', label: 'Tidepool Teal', hex: '#2e9f99' },
] as const;

export const DEFAULT_MAKER_PROFILES: MakerProfile[] = [
  {
    id: 'maker-default',
    name: 'Studio Maker',
    avatarBody: 'frog',
    avatarColor: '#3f9b5f',
    ribbonColor: '#3f9b5f',
    createdAt: 1735689600000,
    earnedBadgeIds: [],
    completedChallengeDates: [],
    stats: { ...EMPTY_MAKER_STATS },
  },
];

export function createMakerProfile(params: {
  id: string;
  name: string;
  avatarBody: CraftBodyId;
  avatarColor: string;
  ribbonColor: string;
}): MakerProfile {
  return {
    id: params.id,
    name: params.name.trim().slice(0, 24) || 'Young Maker',
    avatarBody: params.avatarBody,
    avatarColor: params.avatarColor,
    ribbonColor: params.ribbonColor,
    createdAt: Date.now(),
    earnedBadgeIds: [],
    completedChallengeDates: [],
    stats: { ...EMPTY_MAKER_STATS },
  };
}

export const CRAFT_BADGES: CraftBadge[] = [
  {
    id: 'first-cutout',
    title: 'First Paper Pal',
    description: 'Save your first handmade character to the wooden shelf.',
    category: 'craft',
    color: '#3f9b5f',
    criteriaKey: 'creationsCount',
    targetCount: 1,
  },
  {
    id: 'shelf-collector',
    title: 'Shelf Curator',
    description: 'Craft 3 original characters or worlds for your studio.',
    category: 'craft',
    color: '#2e9f99',
    criteriaKey: 'creationsCount',
    targetCount: 3,
  },
  {
    id: 'master-paperer',
    title: 'Paper Guild Master',
    description: 'Create 6 textured characters across your studio shelf.',
    category: 'craft',
    color: '#f4b63f',
    criteriaKey: 'creationsCount',
    targetCount: 6,
  },
  {
    id: 'scissor-spark',
    title: 'Snip & Pop Scientist',
    description: 'Use the Craft Scissors with real material physics.',
    category: 'scissors',
    color: '#e2574c',
    criteriaKey: 'cutsCount',
    targetCount: 1,
  },
  {
    id: 'scissor-pro',
    title: 'Origami Snip Artisan',
    description: 'Make 5 tactile scissor snips across paper and felt.',
    category: 'scissors',
    color: '#f07c38',
    criteriaKey: 'cutsCount',
    targetCount: 5,
  },
  {
    id: 'box-builder',
    title: 'Shadowbox Architect',
    description: 'Build and save a layered multi-plane paper diorama.',
    category: 'diorama',
    color: '#3d8fd6',
    criteriaKey: 'dioramasCount',
    targetCount: 1,
  },
  {
    id: 'world-weaver',
    title: 'Four-Season Worldmaker',
    description: 'Save 3 shadowbox dioramas with custom skies and props.',
    category: 'diorama',
    color: '#2b5b8c',
    criteriaKey: 'dioramasCount',
    targetCount: 3,
  },
  {
    id: 'puppet-director',
    title: 'Story Movie Director',
    description: 'Record your first animated Story Stage movie.',
    category: 'stage',
    color: '#8a5fbf',
    criteriaKey: 'moviesRecorded',
    targetCount: 1,
  },
  {
    id: 'cinema-star',
    title: 'Matinee Reel Maker',
    description: 'Record 3 puppet theatre movies with your cast.',
    category: 'stage',
    color: '#c84b6b',
    criteriaKey: 'moviesRecorded',
    targetCount: 3,
  },
  {
    id: 'book-binder',
    title: 'Stationery Bookbinder',
    description: 'Bind and save a handmade multi-page stationery book.',
    category: 'book',
    color: '#c88a2e',
    criteriaKey: 'booksMade',
    targetCount: 1,
  },
  {
    id: 'library-keeper',
    title: 'Storybook Author',
    description: 'Publish 3 stationery books or field journals.',
    category: 'book',
    color: '#7a5210',
    criteriaKey: 'booksMade',
    targetCount: 3,
  },
  {
    id: 'voice-narrator',
    title: 'Voiceover Storyteller',
    description: 'Record a live voiceover narration on stage or in a book.',
    category: 'voice',
    color: '#3d8fd6',
    criteriaKey: 'voiceoversRecorded',
    targetCount: 1,
  },
  {
    id: 'photo-cutter',
    title: 'Photo Sticker Cutter',
    description: 'Turn a real photo into a scissor-cut paper sticker.',
    category: 'craft',
    color: '#e2574c',
    criteriaKey: 'cutoutsImported',
    targetCount: 1,
  },
  {
    id: 'pack-sharer',
    title: 'Craft Pack Courier',
    description: 'Package or import a shareable offline Craft Pack.',
    category: 'export',
    color: '#3f9b5f',
    criteriaKey: 'packsShared',
    targetCount: 1,
  },
  {
    id: 'daily-stamp-1',
    title: 'Daily Craft Explorer',
    description: 'Complete your first Daily Craft Challenge.',
    category: 'daily',
    color: '#f4b63f',
    criteriaKey: 'challenges',
    targetCount: 1,
  },
  {
    id: 'daily-stamp-3',
    title: 'Three-Day Craft Streak',
    description: 'Stamp 3 Daily Craft Challenges in your passport.',
    category: 'daily',
    color: '#8a5fbf',
    criteriaKey: 'challenges',
    targetCount: 3,
  },
  {
    id: 'origami-folder',
    title: 'Paper Fold Artisan',
    description: 'Crease and finish a 5-step model on the Origami Fold Bench.',
    category: 'origami',
    color: '#2f8d88',
    criteriaKey: 'origamiFolded',
    targetCount: 1,
  },
  {
    id: 'sticker-press',
    title: 'Sticker Press Printer',
    description: 'Design and save a handmade die-cut sticker in the Sticker Workshop.',
    category: 'sticker',
    color: '#e2574c',
    criteriaKey: 'stickersPressed',
    targetCount: 1,
  },
  {
    id: 'weather-weaver',
    title: 'Cut-Paper Weather Weaver',
    description: 'Summon paper snow, tissue rain, autumn leaves, or fireflies on stage.',
    category: 'diorama',
    color: '#3d8fd6',
    criteriaKey: 'weatherChanged',
    targetCount: 1,
  },
  {
    id: 'studio-collector',
    title: 'Sticker Sheet Collector',
    description: 'Press 3 custom paper stickers or felt patches for your books.',
    category: 'sticker',
    color: '#f4b63f',
    criteriaKey: 'stickersPressed',
    targetCount: 3,
  },
];

export function evaluateEarnedBadges(profile: MakerProfile): {
  earnedBadgeIds: string[];
  newlyUnlocked: CraftBadge[];
} {
  const existing = new Set(profile.earnedBadgeIds);
  const earned = new Set(profile.earnedBadgeIds);
  const newlyUnlocked: CraftBadge[] = [];

  for (const badge of CRAFT_BADGES) {
    const currentVal =
      badge.criteriaKey === 'challenges'
        ? profile.completedChallengeDates.length
        : profile.stats[badge.criteriaKey] ?? 0;

    if (currentVal >= badge.targetCount) {
      earned.add(badge.id);
      if (!existing.has(badge.id)) {
        newlyUnlocked.push(badge);
      }
    }
  }

  return {
    earnedBadgeIds: Array.from(earned),
    newlyUnlocked,
  };
}

export function incrementMakerStat(
  profile: MakerProfile,
  stat: keyof MakerStats,
  delta = 1
): { profile: MakerProfile; newlyUnlocked: CraftBadge[] } {
  const nextStats: MakerStats = {
    ...profile.stats,
    [stat]: Math.max(0, (profile.stats[stat] ?? 0) + delta),
  };
  const draft: MakerProfile = { ...profile, stats: nextStats };
  const evaluated = evaluateEarnedBadges(draft);
  return {
    profile: { ...draft, earnedBadgeIds: evaluated.earnedBadgeIds },
    newlyUnlocked: evaluated.newlyUnlocked,
  };
}

export function formatDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

interface DailyTemplate {
  title: string;
  prompt: string;
  recommendedRoute: RouteName;
  material: CraftMaterialId;
  character: CraftBodyId;
  rewardLabel: string;
}

const DAILY_CHALLENGE_DECK: DailyTemplate[] = [
  {
    title: 'Paper Boat River Voyage',
    prompt: 'Layer a rippling paper river in Diorama Studio and float an origami boat across the current.',
    recommendedRoute: 'diorama',
    material: 'tissue',
    character: 'frog',
    rewardLabel: 'River Voyager Stamp',
  },
  {
    title: 'Googly-Eye Owl Detective',
    prompt: 'Assemble a wool felt owl with googly eyes in the Craft Box and give it a detective satchel.',
    recommendedRoute: 'craftbox',
    material: 'felt',
    character: 'owl',
    rewardLabel: 'Felt Stitch Stamp',
  },
  {
    title: 'Lantern Lit Puppet Show',
    prompt: 'Poke glowing pinhole stars into the Story Stage sky and record a short narrated puppet play.',
    recommendedRoute: 'stage',
    material: 'mulberry',
    character: 'fox',
    rewardLabel: 'Theatre Curtain Stamp',
  },
  {
    title: 'Pressed Flower Field Journal',
    prompt: 'Bind a 2-page stationery book with cut-paper stickers and record yourself reading Page 1 aloud.',
    recommendedRoute: 'books',
    material: 'linen',
    character: 'bunny',
    rewardLabel: 'Bookbinder Seal',
  },
  {
    title: 'Cardboard Tin-Bot Parade',
    prompt: 'Build a corrugated cardboard robot with brass brad joints and export a hop animation.',
    recommendedRoute: 'craftbox',
    material: 'corrugated',
    character: 'bot',
    rewardLabel: 'Brass Brad Seal',
  },
  {
    title: 'Torn-Tissue Mountain Sunset',
    prompt: 'Stack three torn-edge mountain ridges in Diorama Studio and warm the backlight to golden hour.',
    recommendedRoute: 'diorama',
    material: 'kraft',
    character: 'bear',
    rewardLabel: 'Shadowbox Peak Stamp',
  },
  {
    title: 'Photo Sticker Star',
    prompt: 'Turn a real photo or drawing into a white-bordered paper cutout sticker and place it on stage.',
    recommendedRoute: 'craftbox',
    material: 'washi_polka',
    character: 'cat',
    rewardLabel: 'Scissor Cutout Stamp',
  },
  {
    title: 'Winter Snowglobe Whisper',
    prompt: 'Open the Winter Snowglobe shadowbox pack, fluff the wool pine trees, and direct a snowy tale.',
    recommendedRoute: 'diorama',
    material: 'felt',
    character: 'bird',
    rewardLabel: 'Frost Wool Seal',
  },
  {
    title: 'Washi Origami Fleet',
    prompt: 'Fold a 5-step paper boat or crane on the Origami Fold Bench and launch it into Diorama Studio.',
    recommendedRoute: 'origami',
    material: 'washi_polka',
    character: 'fox',
    rewardLabel: 'Origami Crease Seal',
  },
  {
    title: 'Handmade Postage Sticker Sheet',
    prompt: 'Press a stitched scalloped sticker in the Sticker Workshop and decorate a Stationery Book page.',
    recommendedRoute: 'stickers',
    material: 'mulberry',
    character: 'frog',
    rewardLabel: 'Rubber Stamp Seal',
  },
];

export function getDailyCraftChallenge(date: Date = new Date()): DailyCraftChallenge {
  const dateKey = formatDateKey(date);
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619) >>> 0;
  }

  const month = date.getMonth() + 1;
  const season: DailyCraftChallenge['season'] =
    month >= 3 && month <= 5
      ? 'spring'
      : month >= 6 && month <= 8
        ? 'summer'
        : month >= 9 && month <= 11
          ? 'autumn'
          : 'winter';

  const tpl = DAILY_CHALLENGE_DECK[hash % DAILY_CHALLENGE_DECK.length];
  return {
    dateKey,
    seed: (hash % 6400) + 1,
    title: tpl.title,
    prompt: tpl.prompt,
    season,
    recommendedRoute: tpl.recommendedRoute,
    material: tpl.material,
    character: tpl.character,
    rewardLabel: tpl.rewardLabel,
  };
}
