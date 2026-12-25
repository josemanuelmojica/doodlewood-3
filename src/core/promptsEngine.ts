import type {
  AdventureBundle,
  AnimationPresetId,
  CraftBodyId,
  CraftEyeId,
  CraftMaterialId,
  CraftPrompt,
  DeskThemeId,
  StationeryTemplateId,
} from '../types';

const PROMPT_CHARACTERS: { body: CraftBodyId; label: string }[] = [
  { body: 'frog', label: 'Mossy Frog' },
  { body: 'owl', label: 'Lantern Owl' },
  { body: 'bot', label: 'Cardboard Robot' },
  { body: 'bear', label: 'Button Bear' },
  { body: 'fox', label: 'Paper Fox' },
  { body: 'bunny', label: 'Floppy Bunny' },
  { body: 'cat', label: 'Whisker Cat' },
  { body: 'whale', label: 'Cloud Whale' },
  { body: 'monster', label: 'Pocket Monster' },
  { body: 'sprite', label: 'Leaf Sprite' },
  { body: 'bird', label: 'Teacup Songbird' },
  { body: 'hedgehog', label: 'Pinecone Hedgehog' },
  { body: 'frog', label: 'Pond Explorer Frog' },
  { body: 'owl', label: 'Librarian Owl' },
  { body: 'bot', label: 'Tin-Can Postbot' },
  { body: 'fox', label: 'Storyteller Fox' },
];

const PROMPT_MATERIALS: { id: CraftMaterialId; label: string }[] = [
  { id: 'mulberry', label: 'torn mulberry paper' },
  { id: 'corrugated', label: 'ridged corrugated cardboard' },
  { id: 'felt', label: 'stitched wool felt' },
  { id: 'kraft', label: 'heavy brown kraft paper' },
  { id: 'tissue', label: 'crinkled tissue paper' },
  { id: 'gold_foil', label: 'brushed gold foil' },
  { id: 'glitter', label: 'glitter cardstock' },
  { id: 'linen', label: 'woven linen cloth' },
  { id: 'washi_polka', label: 'polka-dot washi tape' },
  { id: 'washi_stripe', label: 'striped washi tape' },
  { id: 'cork', label: 'pinboard cork sheet' },
  { id: 'blueprint', label: 'blueprint craft grid' },
];

const PROMPT_WORLDS: { title: string; setting: string }[] = [
  { title: 'Sunny Meadow', setting: 'a meadow of cut wildflowers and mossy hills' },
  { title: 'Starry Hills', setting: 'midnight hills lit by gold-foil stars' },
  { title: 'Lighthouse Cove', setting: 'a breezy harbour with folded paper boats' },
  { title: 'Lantern Treehouse', setting: 'a cozy oak treehouse strung with bunting' },
  { title: 'Rainy Roof Attic', setting: 'a warm attic craft bench during soft rain' },
  { title: 'Picnic Blanket Valley', setting: 'a gingham picnic meadow full of teacups' },
  { title: 'Cloud Library', setting: 'floating paper bookshelves above the clouds' },
  { title: 'Button Harbor', setting: 'a seaside village held together by brass brads' },
];

const PROMPT_FORMATS: {
  stationery: StationeryTemplateId;
  category: CraftPrompt['category'];
  route: CraftPrompt['targetRoute'];
  action: string;
  label: string;
}[] = [
  {
    stationery: 'field_journal',
    category: 'craft',
    route: 'craftbox',
    action: 'assemble with googly eyes and test a careful scissor trim',
    label: 'Craft Box Cutout',
  },
  {
    stationery: 'schoolhouse_ruled',
    category: 'book',
    route: 'books',
    action: 'write a 3-page ruled notebook adventure with pasted cutouts',
    label: 'Ruled Notebook Story',
  },
  {
    stationery: 'pressed_flower',
    category: 'book',
    route: 'books',
    action: 'press wildflowers onto letterpress stationery pages',
    label: 'Pressed-Flower Book',
  },
  {
    stationery: 'starlight_scrapbook',
    category: 'story',
    route: 'stage',
    action: 'stage a midnight cardboard puppet theatre show',
    label: 'Puppet Theatre Show',
  },
  {
    stationery: 'blueprint_grid',
    category: 'animate',
    route: 'export',
    action: 'animate a stop-motion hop loop and export a shareable GIF',
    label: 'Stop-Motion Animation',
  },
  {
    stationery: 'gingham_zine',
    category: 'book',
    route: 'books',
    action: 'fold a printable gingham picnic zine with tape tabs',
    label: 'Folded Picnic Zine',
  },
  {
    stationery: 'watercolour_deckle',
    category: 'music',
    route: 'soundpaint',
    action: 'paint singing circles and chimes to score their journey',
    label: 'Musical Painting',
  },
  {
    stationery: 'corrugated_popup',
    category: 'craft',
    route: 'craftbox',
    action: 'pin movable arms with brass brads on corrugated cardboard',
    label: 'Pop-Up Cardboard Folio',
  },
];

// 16 x 12 x 8 x 8 = 12,288 unique combinatorial craft prompts (>10,000!)
export const TOTAL_PROMPT_COUNT =
  PROMPT_CHARACTERS.length *
  PROMPT_MATERIALS.length *
  PROMPT_WORLDS.length *
  PROMPT_FORMATS.length;

/**
 * Deterministically builds any of the 12,288 Craft Prompts from its seed number (1..12288).
 */
export function promptFromSeed(seedInput: number): CraftPrompt {
  const clamped = ((Math.max(1, Math.floor(Math.abs(seedInput) || 1)) - 1) % TOTAL_PROMPT_COUNT);
  const fIdx = clamped % PROMPT_FORMATS.length;
  const wIdx = Math.floor(clamped / PROMPT_FORMATS.length) % PROMPT_WORLDS.length;
  const mIdx =
    Math.floor(clamped / (PROMPT_FORMATS.length * PROMPT_WORLDS.length)) %
    PROMPT_MATERIALS.length;
  const cIdx =
    Math.floor(
      clamped / (PROMPT_FORMATS.length * PROMPT_WORLDS.length * PROMPT_MATERIALS.length)
    ) % PROMPT_CHARACTERS.length;

  const ch = PROMPT_CHARACTERS[cIdx];
  const mat = PROMPT_MATERIALS[mIdx];
  const world = PROMPT_WORLDS[wIdx];
  const fmt = PROMPT_FORMATS[fIdx];
  const seed = clamped + 1;

  return {
    seed,
    code: `#DW-${String(seed).padStart(5, '0')}`,
    title: `${ch.label} in ${world.title}`,
    prompt: `Craft ${ch.label} out of ${mat.label}, visit ${world.setting}, and ${fmt.action}.`,
    category: fmt.category,
    character: ch.body,
    material: mat.id,
    stationery: fmt.stationery,
    actionHint: fmt.label,
    targetRoute: fmt.route,
  };
}

/**
 * Fast deterministic search across the 12,288-prompt library.
 */
export function queryPrompts(
  query: string,
  category: 'all' | CraftPrompt['category'],
  page = 0,
  pageSize = 6
): { items: CraftPrompt[]; totalMatched: number } {
  const clean = query.trim().toLowerCase();
  const numericSeed = parseInt(clean.replace(/[^0-9]/g, ''), 10);
  if (clean && !Number.isNaN(numericSeed) && numericSeed >= 1 && numericSeed <= TOTAL_PROMPT_COUNT) {
    return { items: [promptFromSeed(numericSeed)], totalMatched: 1 };
  }

  if (!clean && category === 'all') {
    const start = (page * pageSize) % TOTAL_PROMPT_COUNT;
    const items: CraftPrompt[] = [];
    for (let i = 0; i < pageSize; i++) {
      // Stride by prime 1609 (coprime to 12,288 and >1536) so every card spans a distinct character, material, world, and activity
      const seed = ((start + i) * 1609) % TOTAL_PROMPT_COUNT + 1;
      items.push(promptFromSeed(seed));
    }
    return { items, totalMatched: TOTAL_PROMPT_COUNT };
  }

  const matched: CraftPrompt[] = [];
  const skip = page * pageSize;
  let totalMatched = 0;
  for (let i = 1; i <= TOTAL_PROMPT_COUNT; i++) {
    const seed = ((i * 97) % TOTAL_PROMPT_COUNT) + 1;
    const p = promptFromSeed(seed);
    if (category !== 'all' && p.category !== category) continue;
    if (
      clean &&
      !p.title.toLowerCase().includes(clean) &&
      !p.prompt.toLowerCase().includes(clean) &&
      !p.actionHint.toLowerCase().includes(clean)
    ) {
      continue;
    }
    if (totalMatched >= skip && matched.length < pageSize) {
      matched.push(p);
    }
    totalMatched++;
  }
  return { items: matched, totalMatched };
}

export interface AdventureStepOption {
  id: string;
  label: string;
  storyBeat: string;
  accent: string;
  apply: (bundle: AdventureBundle) => AdventureBundle;
}

export interface AdventureChapter {
  chapterNumber: number;
  title: string;
  narration: string;
  options: AdventureStepOption[];
}

export const INITIAL_ADVENTURE_BUNDLE: AdventureBundle = {
  worldId: 'meadow',
  deskTheme: 'kraft',
  characterBody: 'frog',
  material: 'mulberry',
  eyes: 'googly',
  stationery: 'field_journal',
  scissorTwist: 'Give your companion a careful deckle paper trim.',
  animationPreset: 'hop',
  storyTitle: 'The Meadow Paper Quest',
};

export const CRAFT_ADVENTURE_CHAPTERS: AdventureChapter[] = [
  {
    chapterNumber: 1,
    title: 'Chapter 1: Spread Out Your Craft Table',
    narration: 'Every handmade story begins by clearing the studio table and picking the surface where your paper world will unfold.',
    options: [
      {
        id: 'w-meadow',
        label: 'Sunlit Kraft Table & Meadow',
        storyBeat: 'Warm kraft paper and tall wildflower hills stretch across the desk.',
        accent: '#d6f0c2',
        apply: b => ({ ...b, worldId: 'meadow', deskTheme: 'kraft', storyTitle: 'The Sunlit Meadow Craft Tale' }),
      },
      {
        id: 'w-sage',
        label: 'Sage Cutting Mat Workshop',
        storyBeat: 'A self-healing sage cutting mat appears, ready for precise folds and cardboard bots.',
        accent: '#c9ecd0',
        apply: b => ({ ...b, worldId: 'treehouse', deskTheme: 'sage', storyTitle: 'The Treehouse Blueprint Quest' }),
      },
      {
        id: 'w-midnight',
        label: 'Midnight Felt Starlight Desk',
        storyBeat: 'Deep indigo felt makes gold-foil stars and glowing paper moons shine bright.',
        accent: '#cfe3f8',
        apply: b => ({ ...b, worldId: 'night', deskTheme: 'midnight', storyTitle: 'Midnight Paper Lanterns' }),
      },
      {
        id: 'w-birch',
        label: 'Sunlit Birch Harbour Desk',
        storyBeat: 'Pale birch woodgrain sets the stage for folded boats and seaside postcards.',
        accent: '#ffe9c4',
        apply: b => ({ ...b, worldId: 'ocean', deskTheme: 'birch', storyTitle: 'The Lighthouse Folded Boat' }),
      },
    ],
  },
  {
    chapterNumber: 2,
    title: 'Chapter 2: Cut Out Your Hero',
    narration: 'Reach into the craft box for cardstock, wool felt, or corrugated cardboard to shape your main traveler.',
    options: [
      {
        id: 'c-frog',
        label: 'Stitched Felt Frog with Googly Eyes',
        storyBeat: 'Two shiny plastic googly eyes wobble as your felt frog hops onto the paper map.',
        accent: '#d6f0c2',
        apply: b => ({ ...b, characterBody: 'frog', material: 'felt', eyes: 'googly' }),
      },
      {
        id: 'c-owl',
        label: 'Mulberry Paper Owl with Button Eyes',
        storyBeat: 'Hand-torn mulberry paper wings rustle softly as Owl checks its stitched compass.',
        accent: '#efe3ff',
        apply: b => ({ ...b, characterBody: 'owl', material: 'mulberry', eyes: 'button' }),
      },
      {
        id: 'c-bot',
        label: 'Corrugated Cardboard Post-Bot',
        storyBeat: 'Ridged cardboard and golden brass brads turn a shipping box into a helpful pal.',
        accent: '#ffe2a8',
        apply: b => ({ ...b, characterBody: 'bot', material: 'corrugated', eyes: 'googly_wide' }),
      },
      {
        id: 'c-fox',
        label: 'Glitter & Washi Woodland Fox',
        storyBeat: 'Sparkling paper trimmings trail behind as Fox leaps across the cutting mat.',
        accent: '#ffd9d2',
        apply: b => ({ ...b, characterBody: 'fox', material: 'glitter', eyes: 'star_cut' }),
      },
    ],
  },
  {
    chapterNumber: 3,
    title: 'Chapter 3: Pick Your Stationery Book',
    narration: 'How should your adventure be bound and remembered?',
    options: [
      {
        id: 'b-field',
        label: 'Field Journal Cream',
        storyBeat: 'Dotted cream naturalist pages bound with stitched linen twine.',
        accent: '#f7f1e1',
        apply: b => ({ ...b, stationery: 'field_journal' }),
      },
      {
        id: 'b-floral',
        label: 'Pressed-Flower Letterpress',
        storyBeat: 'Warm cotton sheets bordered with cut wildflowers and masking tape tabs.',
        accent: '#ffd9d2',
        apply: b => ({ ...b, stationery: 'pressed_flower' }),
      },
      {
        id: 'b-stars',
        label: 'Starlight Indigo Scrapbook',
        storyBeat: 'Dark construction paper spreads pinned together with golden brass brads.',
        accent: '#cfe3f8',
        apply: b => ({ ...b, stationery: 'starlight_scrapbook' }),
      },
      {
        id: 'b-popup',
        label: 'Corrugated Pop-Up Folio',
        storyBeat: 'Heavy folding kraft boards built to stand upright like a miniature theatre.',
        accent: '#ffe9c4',
        apply: b => ({ ...b, stationery: 'corrugated_popup' }),
      },
    ],
  },
  {
    chapterNumber: 4,
    title: 'Chapter 4: Add a Craft Box Twist',
    narration: 'Every memorable paper craft has a hands-on surprise when the scissors come out.',
    options: [
      {
        id: 't-googly',
        label: 'Test the Googly Eye Trim',
        storyBeat: 'Snip gently near the edge, because cut too wide and the plastic pupil bead pops right out!',
        accent: '#ffe2a8',
        apply: b => ({ ...b, eyes: 'googly_wide', scissorTwist: 'Try trimming near the googly eye dome to see the loose bead roll across the mat.' }),
      },
      {
        id: 't-fold',
        label: 'Fold-and-Snip Tissue Symmetry',
        storyBeat: 'Fold your paper along the center crease before snipping for mirrored folk-art cutouts.',
        accent: '#efe3ff',
        apply: b => ({ ...b, material: 'tissue', scissorTwist: 'Turn on Fold Paper Before Cutting to create symmetrical tissue cutouts.' }),
      },
      {
        id: 't-glitter',
        label: 'Glitter Confetti Shower',
        storyBeat: 'Snip through shimmering cardstock to dust the whole cutting mat with sparkles.',
        accent: '#ffd9d2',
        apply: b => ({ ...b, material: 'glitter', scissorTwist: 'Cut across glitter cardstock to scatter metallic paper crumbs.' }),
      },
    ],
  },
  {
    chapterNumber: 5,
    title: 'Chapter 5: Choose How It Moves',
    narration: 'Finally, bring your handmade creation to life with stop-motion choreography ready for instant export.',
    options: [
      {
        id: 'a-hop',
        label: 'Woodland Hop (8 fps)',
        storyBeat: 'Bouncy stop-motion squash and stretch across the desk.',
        accent: '#d6f0c2',
        apply: b => ({ ...b, animationPreset: 'hop' }),
      },
      {
        id: 'a-boil',
        label: 'Hand-Drawn Line Boil (3 fps)',
        storyBeat: 'Classic cozy 3-frame paper wiggle inspired by hand-cut animation.',
        accent: '#fff3b8',
        apply: b => ({ ...b, animationPreset: 'boil' }),
      },
      {
        id: 'a-flutter',
        label: 'Paper Flutter & Float',
        storyBeat: 'Gentle breeze tilt like lightweight tissue suspended on twine.',
        accent: '#cfe3f8',
        apply: b => ({ ...b, animationPreset: 'flutter' }),
      },
      {
        id: 'a-parade',
        label: 'Storybook Parade March',
        storyBeat: 'Marching rock-and-bob across the stationery spread.',
        accent: '#ffe9c4',
        apply: b => ({ ...b, animationPreset: 'parade' }),
      },
    ],
  },
];
