import type { IconName } from '../data/icons';
import type { RouteName } from '../types';

export type MobileTierId = 'tier1_core' | 'tier2_lite' | 'tier3_pro';

export type MobileTabId = 'home' | 'craftbox' | 'diorama' | 'stage' | 'more';

export interface StudioRoomTierMeta {
  route: RouteName;
  label: string;
  shortLabel: string;
  tagline: string;
  icon: IconName;
  tier: MobileTierId;
  accent: string;
  mobileLayout: 'full' | 'bottom_sheet' | 'tablet_desktop_pro';
}

export const MOBILE_BREAKPOINT_PX = 768;

export const MOBILE_TIER_DETAILS: Record<
  MobileTierId,
  {
    id: MobileTierId;
    title: string;
    subtitle: string;
    badge: string;
    accent: string;
  }
> = {
  tier1_core: {
    id: 'tier1_core',
    title: 'Core Mobile MVP',
    subtitle: 'Instant thumb-friendly crafting, quests, sound play, and exports.',
    badge: 'Phone Ready',
    accent: '#d6f0c2',
  },
  tier2_lite: {
    id: 'tier2_lite',
    title: 'Mobile Touch-Lite',
    subtitle: 'Shadowbox dioramas, puppet stage, and stationery books with slide-up trays.',
    badge: 'Bottom Sheet',
    accent: '#cfe3f8',
  },
  tier3_pro: {
    id: 'tier3_pro',
    title: 'Tablet & Desktop Studio Pro',
    subtitle: 'Precision multi-frame drawing, treble score notation, and deep studio benches.',
    badge: 'Big Canvas',
    accent: '#ffe9c4',
  },
};

export const STUDIO_ROOM_TIERS: StudioRoomTierMeta[] = [
  // Tier 1: Core Mobile MVP
  {
    route: 'craftbox',
    label: 'Craft Box & Scissors',
    shortLabel: 'Craft Box',
    tagline: '6,400+ cutouts, 12 materials, and live scissor physics.',
    icon: 'scissors',
    tier: 'tier1_core',
    accent: '#d6f0c2',
    mobileLayout: 'full',
  },
  {
    route: 'adventure',
    label: 'Craft Adventure',
    shortLabel: 'Adventure',
    tagline: '5-chapter branching quest and 12,288 searchable prompts.',
    icon: 'compass',
    tier: 'tier1_core',
    accent: '#ffe9c4',
    mobileLayout: 'full',
  },
  {
    route: 'play',
    label: 'Play Shelf',
    shortLabel: 'Play',
    tagline: 'Wake up critters, pose jointed pals, and test marker worlds.',
    icon: 'critter',
    tier: 'tier1_core',
    accent: '#e6f5d6',
    mobileLayout: 'full',
  },
  {
    route: 'quickdraw',
    label: 'Quick Draw',
    shortLabel: 'Quick Draw',
    tagline: '10-second fat-marker warmups (or untimed in Calm mode).',
    icon: 'quickdraw',
    tier: 'tier1_core',
    accent: '#efe3ff',
    mobileLayout: 'full',
  },
  {
    route: 'soundpaint',
    label: 'Sound Paint',
    shortLabel: 'Sound Paint',
    tagline: 'Draw glowing circles and waves that sing together.',
    icon: 'soundpaint',
    tier: 'tier1_core',
    accent: '#cfe3f8',
    mobileLayout: 'full',
  },
  {
    route: 'band',
    label: 'Critter Band',
    shortLabel: 'Band',
    tagline: 'Tap woodland loops with Frog, Owl, Fox, and Bird.',
    icon: 'band',
    tier: 'tier1_core',
    accent: '#d6f0c2',
    mobileLayout: 'full',
  },
  {
    route: 'export',
    label: 'Animate & Export',
    shortLabel: 'Export',
    tagline: '7 stop-motion presets with 6 instant zero-setup downloads.',
    icon: 'export',
    tier: 'tier1_core',
    accent: '#f3d9b0',
    mobileLayout: 'full',
  },

  {
    route: 'origami',
    label: 'Origami Fold Bench',
    shortLabel: 'Origami',
    tagline: '6 step-by-step paper folds, 6 washi stocks, and printable crease sheets.',
    icon: 'origami',
    tier: 'tier1_core',
    accent: '#d7f0ec',
    mobileLayout: 'full',
  },
  {
    route: 'stickers',
    label: 'Sticker & Stamp Workshop',
    shortLabel: 'Stickers',
    tagline: 'Die-cut scalloped seals, rubber emblems, and printable 12-up sticker sheets.',
    icon: 'sticker',
    tier: 'tier1_core',
    accent: '#ffe2d6',
    mobileLayout: 'full',
  },

  // Tier 2: Mobile Touch-Lite (Bottom-Sheet UX on phones)
  {
    route: 'diorama',
    label: 'Diorama Studio',
    shortLabel: 'Diorama',
    tagline: 'Layer mountains, felt hills, water, 24 fuzzy props, weather, and 6 glues.',
    icon: 'world',
    tier: 'tier2_lite',
    accent: '#cfe3f8',
    mobileLayout: 'bottom_sheet',
  },
  {
    route: 'stage',
    label: 'Story Stage',
    shortLabel: 'Stage',
    tagline: 'Direct cut-paper puppets inside backlit shadowbox theatres.',
    icon: 'stage',
    tier: 'tier2_lite',
    accent: '#ffd9d2',
    mobileLayout: 'bottom_sheet',
  },
  {
    route: 'books',
    label: 'Stationery Books',
    shortLabel: 'Books',
    tagline: '8 artisanal paper templates with felt props and print sheets.',
    icon: 'book',
    tier: 'tier2_lite',
    accent: '#fdf6ec',
    mobileLayout: 'bottom_sheet',
  },
  {
    route: 'look',
    label: 'Looking Shelf',
    shortLabel: 'Gallery',
    tagline: '6 cut-paper artworks, colour lessons, and interactive mixer.',
    icon: 'look',
    tier: 'tier2_lite',
    accent: '#f3e3c2',
    mobileLayout: 'bottom_sheet',
  },

  // Tier 3: Tablet & Desktop Studio Pro
  {
    route: 'sketch',
    label: 'Sketch Pad',
    shortLabel: 'Sketch Pad',
    tagline: 'Symmetry fold canvases, traceable stencils, and stamps.',
    icon: 'sketch',
    tier: 'tier3_pro',
    accent: '#fff3b8',
    mobileLayout: 'tablet_desktop_pro',
  },
  {
    route: 'flip',
    label: 'Flip Book',
    shortLabel: 'Flip Book',
    tagline: 'Onion-skin ghost pages at 4, 8, or 12 frames per second.',
    icon: 'flip',
    tier: 'tier3_pro',
    accent: '#ffe9c4',
    mobileLayout: 'tablet_desktop_pro',
  },
  {
    route: 'music',
    label: 'Music Room',
    shortLabel: 'Music Room',
    tagline: 'Beat Garden 16-step sequencer and printable treble Song Book.',
    icon: 'songbook',
    tier: 'tier3_pro',
    accent: '#fff3b8',
    mobileLayout: 'tablet_desktop_pro',
  },
  {
    route: 'ideas',
    label: 'Idea Box',
    shortLabel: 'Idea Box',
    tagline: 'Curated tabletop craft starter cards by studio discipline.',
    icon: 'ideas',
    tier: 'tier3_pro',
    accent: '#f7e6c4',
    mobileLayout: 'tablet_desktop_pro',
  },
  {
    route: 'grownups',
    label: 'Grown-ups Bench',
    shortLabel: 'Grown-ups',
    tagline: 'PIN-protected shelf management and starter reset controls.',
    icon: 'lock',
    tier: 'tier3_pro',
    accent: '#efe3ff',
    mobileLayout: 'tablet_desktop_pro',
  },
];

export const MOBILE_BOTTOM_TABS: {
  id: MobileTabId;
  label: string;
  icon: IconName;
  route?: RouteName;
}[] = [
  { id: 'home', label: 'Desk', icon: 'home', route: 'home' },
  { id: 'craftbox', label: 'Craft', icon: 'scissors', route: 'craftbox' },
  { id: 'diorama', label: 'Diorama', icon: 'world', route: 'diorama' },
  { id: 'stage', label: 'Stage', icon: 'stage', route: 'stage' },
  { id: 'more', label: 'Rooms', icon: 'compass' },
];

export function isMobileWidth(width: number): boolean {
  return width <= MOBILE_BREAKPOINT_PX;
}

export function getRoomsByTier(tier: MobileTierId): StudioRoomTierMeta[] {
  return STUDIO_ROOM_TIERS.filter(room => room.tier === tier);
}

export function getRoomTierInfo(route: RouteName): StudioRoomTierMeta | null {
  return STUDIO_ROOM_TIERS.find(room => room.route === route) ?? null;
}

export function getMobileTabForRoute(route: RouteName): MobileTabId {
  if (route === 'home') return 'home';
  if (route === 'craftbox') return 'craftbox';
  if (route === 'diorama') return 'diorama';
  if (route === 'stage') return 'stage';
  return 'more';
}
