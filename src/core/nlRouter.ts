import type {
  AnimationPresetId,
  CraftAccessoryId,
  CraftBodyId,
  CraftEyeId,
  CraftHeadgearId,
  CraftMaterialId,
  DeskThemeId,
  DioramaLightingId,
  DioramaPropKind,
  DioramaTerrainKind,
  DioramaWeatherId,
  FontScaleId,
  FontThemeId,
  RouteName,
  StationeryTemplateId,
} from '../types';

export type StudioAction =
  | { type: 'navigate'; route: RouteName; param?: string }
  | { type: 'set_desk'; desk: DeskThemeId }
  | { type: 'set_font'; font: FontThemeId }
  | { type: 'set_font_scale'; scale: FontScaleId }
  | { type: 'toggle_calm'; enabled?: boolean }
  | {
      type: 'craft_character';
      body?: CraftBodyId;
      material?: CraftMaterialId;
      eyes?: CraftEyeId;
      headgear?: CraftHeadgearId;
      accessory?: CraftAccessoryId;
      seed?: number;
      randomize?: boolean;
    }
  | { type: 'craft_snip'; target: 'eye' | 'limb' | 'hat' | 'body' }
  | { type: 'craft_repair' }
  | { type: 'select_stationery'; templateId: StationeryTemplateId }
  | { type: 'set_animation'; preset: AnimationPresetId; fps?: 3 | 8 | 12 }
  | { type: 'trigger_export'; format: 'gif' | 'svg' | 'html' | 'spritesheet' | 'printable' | 'json' }
  | { type: 'open_appearance'; open: boolean }
  | {
      type: 'diorama_build';
      preset?: 'alpine_river' | 'lantern_village' | 'tissue_cove' | 'blank_paper';
      addTerrains?: DioramaTerrainKind[];
      addProps?: DioramaPropKind[];
      breeze?: number;
      lighting?: DioramaLightingId;
      weather?: DioramaWeatherId;
    };

export interface LocalNlResult {
  matched: boolean;
  actions: StudioAction[];
  reply: string;
}

/**
 * Deterministic instant local natural-language command parser for hands-free accessibility.
 * Covers navigation, desk surfaces, fonts, font scaling, calm mode, Craft Box character building,
 * scissor craft physics, stationery templates, adventure quest, and exports with zero latency.
 */
export function parseLocalNaturalLanguage(raw: string): LocalNlResult {
  const q = raw.trim().toLowerCase();
  if (!q) {
    return { matched: false, actions: [], reply: '' };
  }

  const actions: StudioAction[] = [];
  const notes: string[] = [];

  // 1. Calm mode
  if (/\bcalm\b/.test(q)) {
    if (/\b(off|disable|stop)\b/.test(q)) {
      actions.push({ type: 'toggle_calm', enabled: false });
      notes.push('Turned Calm mode off.');
    } else if (/\b(on|enable|start|quiet|still)\b/.test(q)) {
      actions.push({ type: 'toggle_calm', enabled: true });
      notes.push('Turned Calm mode on so everything stays still and quiet.');
    } else {
      actions.push({ type: 'toggle_calm' });
      notes.push('Toggled Calm mode.');
    }
  }

  // 2. Desk background themes
  const deskMap: [RegExp, DeskThemeId, string][] = [
    [/\b(sage|green mat|cutting mat)\b/, 'sage', 'Sage Cutting Mat'],
    [/\b(birch|wood|plywood|pale desk)\b/, 'birch', 'Sunlit Birch Plywood'],
    [/\b(linen|cloth|oatmeal)\b/, 'linen', 'Woven Linen Table'],
    [/\b(cork|pinboard)\b/, 'cork', 'Studio Pinboard Cork'],
    [/\b(midnight|dark|navy|night felt)\b/, 'midnight', 'Midnight Felt Studio'],
    [/\b(kraft|brown desk|classic desk|default background)\b/, 'kraft', 'Warm Kraft Desk'],
  ];
  for (const [re, desk, label] of deskMap) {
    if (re.test(q) && (/\b(desk|background|backdrop|surface|table|mat|switch|change|use)\b/.test(q) || q.split(' ').length <= 3)) {
      actions.push({ type: 'set_desk', desk });
      notes.push(`Changed the studio desk background to ${label}.`);
      break;
    }
  }

  // 3. Artisanal web font pairings & font size
  const fontMap: [RegExp, FontThemeId, string][] = [
    [/\b(accessible|dyslex|readable|plain letters|open legibility|clear font|lexend|atkinson)\b/, 'accessible', 'Open-Legibility Studio (Lexend)'],
    [/\b(sketchbook|hand-letter|handwritten|patrick hand|shantell|craft hand)\b/, 'sketchbook', 'Hand-Lettered Sketchbook (Shantell & Patrick Hand)'],
    [/\b(printshop|bricolage|lora|editorial)\b/, 'printshop', 'Independents Printshop (Bricolage & Lora)'],
    [/\b(clay|fredoka|playful font|kid font)\b/, 'clay', 'Playful Clay Display (Fredoka)'],
    [/\b(letterpress|young serif|vintage serif|serif)\b/, 'letterpress', 'Heirloom Letterpress (Young Serif)'],
    [/\b(rounded|hand-cut)\b/, 'rounded', 'Playful Clay Display'],
    [/\b(mono|zine font|courier)\b/, 'marker', 'Independents Printshop'],
    [/\b(storybook|fraunces|typewriter)\b/, 'storybook', 'Storybook Press (Fraunces)'],
  ];
  for (const [re, font, label] of fontMap) {
    if (re.test(q) && !/\bpressed[-\s]?flower\b/.test(q)) {
      actions.push({ type: 'set_font', font });
      notes.push(`Switched the studio font to ${label}.`);
      break;
    }
  }

  if (/\b(extra large|huge text|biggest font|xl text)\b/.test(q)) {
    actions.push({ type: 'set_font_scale', scale: 'xl' });
    notes.push('Set text size to Extra Large.');
  } else if (/\b(larger text|bigger font|big text|large font|increase font)\b/.test(q)) {
    actions.push({ type: 'set_font_scale', scale: 'large' });
    notes.push('Set text size to Large.');
  } else if (/\b(normal text|standard font|regular size)\b/.test(q)) {
    actions.push({ type: 'set_font_scale', scale: 'normal' });
    notes.push('Set text size back to Standard.');
  }

  // 3a. Origami Fold Bench & Sticker Workshop direct commands
  if (/\b(origami|fold\s+a|fold\s+an|folding\s+bench)\b/.test(q) && !/\b(boat\s+in\s+diorama|diorama|river|water)\b/.test(q)) {
    const modelParam = /\bfox\b/.test(q)
      ? 'fox'
      : /\bcrane\b/.test(q)
        ? 'crane'
        : /\bfrog\b/.test(q)
          ? 'frog'
          : /\bstar\b/.test(q)
            ? 'star'
            : /\btulip|flower\b/.test(q)
              ? 'tulip'
              : /\bboat\b/.test(q)
                ? 'boat'
                : undefined;
    actions.push({ type: 'navigate', route: 'origami', param: modelParam });
    notes.push(
      modelParam
        ? `Opened the Origami Fold Bench with the ${modelParam} pattern ready.`
        : 'Opened the Origami Fold Bench.'
    );
    return { matched: true, actions, reply: notes.join(' ') };
  }

  if (/\b(sticker\s+maker|sticker\s+workshop|stamp\s+workshop|make\s+a\s+sticker|press\s+a\s+sticker|stickers)\b/.test(q)) {
    actions.push({ type: 'navigate', route: 'stickers' });
    notes.push('Opened the Paper Sticker and Stamp Workshop.');
    return { matched: true, actions, reply: notes.join(' ') };
  }

  // 3b. Diorama & multi-plane backdrop editing commands
  const dioramaTerrains: DioramaTerrainKind[] = [];
  if (/\b(mountain|mountains|peak|peaks|alp|alps)\b/.test(q)) {
    dioramaTerrains.push(/\b(snow|origami\s+(?:mountain|peak)|folded\s+(?:mountain|peak))\b/.test(q) ? 'snow_peaks' : 'mountains');
  }
  if (/\b(water|river|stream|lake|pond)\b/.test(q)) {
    dioramaTerrains.push('water_river');
  }
  if (/\b(ocean|sea|wave|waves|cove)\b/.test(q)) {
    dioramaTerrains.push('ocean_waves');
  }
  if (/\b(hill|hills|meadow)\b/.test(q) && /\b(add|layer|felt|diorama|backdrop|mountain|water)\b/.test(q)) {
    dioramaTerrains.push('rolling_hills');
  }

  const dioramaProps: DioramaPropKind[] = [];
  if (/\b(boat|sailboat|origami boat)\b/.test(q)) dioramaProps.push('origami_boat');
  if (/\b(lantern|glowing lantern)\b/.test(q) && !/\bvillage\b/.test(q)) dioramaProps.push('glowing_lantern');
  if (/\b(cottage|cabin|house)\b/.test(q)) dioramaProps.push('cardboard_cottage');
  if (/\b(pine|felt tree|trees)\b/.test(q)) dioramaProps.push('felt_pine');
  if (/\b(campfire|fire)\b/.test(q)) dioramaProps.push('campfire');
  if (/\b(hot air balloon|balloon)\b/.test(q)) dioramaProps.push('paper_hot_air_balloon');
  if (/\b(felt rainbow|rainbow)\b/.test(q)) dioramaProps.push('felt_rainbow');
  if (/\b(origami crane|crane)\b/.test(q)) dioramaProps.push('origami_crane');
  if (/\b(lighthouse)\b/.test(q)) dioramaProps.push('cardboard_lighthouse');

  let dioramaPreset: 'alpine_river' | 'lantern_village' | 'tissue_cove' | 'blank_paper' | undefined;
  if (/\blantern village\b/.test(q)) dioramaPreset = 'lantern_village';
  else if (/\bsunset cove|tissue cove\b/.test(q)) dioramaPreset = 'tissue_cove';
  else if (/\bblank paper|blank sky\b/.test(q)) dioramaPreset = 'blank_paper';
  else if (/\balpine river\b/.test(q)) dioramaPreset = 'alpine_river';

  let dioramaWeather: DioramaWeatherId | undefined;
  if (/\b(snow|snowflakes|snowing|blizzard)\b/.test(q) && !/\bsnow\s+peak/.test(q)) dioramaWeather = 'snowflakes';
  else if (/\b(rain|raindrops|raining|drizzle)\b/.test(q)) dioramaWeather = 'raindrops';
  else if (/\b(autumn leaves|falling leaves)\b/.test(q)) dioramaWeather = 'autumn_leaves';
  else if (/\b(fireflies|firefly|glow bugs)\b/.test(q)) dioramaWeather = 'fireflies';
  else if (/\b(clear weather|stop snow|stop rain)\b/.test(q)) dioramaWeather = 'clear';

  const dioramaBreeze = /\b(wind|breeze|gust|blow)\b/.test(q) ? 80 : undefined;

  if (
    dioramaTerrains.length > 0 ||
    dioramaProps.length > 0 ||
    dioramaPreset ||
    dioramaBreeze !== undefined ||
    dioramaWeather !== undefined
  ) {
    actions.push({
      type: 'diorama_build',
      preset: dioramaPreset,
      addTerrains: dioramaTerrains.length ? dioramaTerrains : undefined,
      addProps: dioramaProps.length ? dioramaProps : undefined,
      breeze: dioramaBreeze,
      weather: dioramaWeather,
    });
    notes.push('Updated your backlit paper diorama with layered terrain, weather, and props.');
  }

  // 4. Scissor physics & repair
  if (/\b(glue|repair|fix|re-pin|put back)\b/.test(q)) {
    actions.push({ type: 'navigate', route: 'craftbox' });
    actions.push({ type: 'craft_repair' });
    notes.push('Glued and pinned all craft parts back in place.');
  } else if (/\b(cut|snip|trim)\b/.test(q)) {
    actions.push({ type: 'navigate', route: 'craftbox' });
    if (/\b(eye|googly|bead|button)\b/.test(q)) {
      actions.push({ type: 'craft_snip', target: 'eye' });
      notes.push('Snipped across the eye in the Craft Box.');
    } else if (/\b(arm|limb|hand)\b/.test(q)) {
      actions.push({ type: 'craft_snip', target: 'limb' });
      notes.push('Snipped the paper arm in the Craft Box.');
    } else if (/\b(hat|crown|yarn|antenna)\b/.test(q)) {
      actions.push({ type: 'craft_snip', target: 'hat' });
      notes.push('Snipped the hat in the Craft Box.');
    } else {
      actions.push({ type: 'craft_snip', target: 'body' });
      notes.push('Made a scissor cut on the Craft Box mat.');
    }
  }

  // 5. Craft Box character assembly
  const bodies: [RegExp, CraftBodyId][] = [
    [/\bfrog\b/, 'frog'],
    [/\bowl\b/, 'owl'],
    [/\b(robot|bot)\b/, 'bot'],
    [/\bbear\b/, 'bear'],
    [/\bfox\b/, 'fox'],
    [/\b(bunny|rabbit)\b/, 'bunny'],
    [/\bcat\b/, 'cat'],
    [/\bwhale\b/, 'whale'],
    [/\bmonster\b/, 'monster'],
    [/\bsprite\b/, 'sprite'],
    [/\bbird\b/, 'bird'],
    [/\bhedgehog\b/, 'hedgehog'],
  ];
  const materials: [RegExp, CraftMaterialId][] = [
    [/\bcorrugated|cardboard\b/, 'corrugated'],
    [/\bfelt\b/, 'felt'],
    [/\bglitter|sparkle\b/, 'glitter'],
    [/\bgold|foil\b/, 'gold_foil'],
    [/\btissue|origami\b/, 'tissue'],
    [/\bmulberry\b/, 'mulberry'],
    [/\bkraft\b/, 'kraft'],
    [/\blinen|cloth\b/, 'linen'],
    [/\bpolka\b/, 'washi_polka'],
    [/\bstripe|washi\b/, 'washi_stripe'],
    [/\bcork\b/, 'cork'],
    [/\bblueprint\b/, 'blueprint'],
  ];

  let foundBody: CraftBodyId | undefined;
  let foundMat: CraftMaterialId | undefined;
  let foundEyes: CraftEyeId | undefined;
  let foundHat: CraftHeadgearId | undefined;
  let foundAcc: CraftAccessoryId | undefined;

  for (const [re, id] of bodies) if (re.test(q)) { foundBody = id; break; }
  for (const [re, id] of materials) if (re.test(q)) { foundMat = id; break; }
  if (/\bgoogly\b/.test(q)) foundEyes = /\bbig|wide\b/.test(q) ? 'googly_wide' : 'googly';
  else if (/\bbutton eye\b/.test(q)) foundEyes = 'button';
  else if (/\bglasses\b/.test(q)) foundEyes = 'glasses';
  else if (/\bstar eye\b/.test(q)) foundEyes = 'star_cut';

  if (/\bcrown\b/.test(q)) foundHat = 'crown';
  else if (/\bparty hat\b/.test(q)) foundHat = 'party_hat';
  else if (/\byarn|pom\b/.test(q)) foundHat = 'yarn_tuft';
  else if (/\bantenna|pipe cleaner\b/.test(q)) foundHat = 'antenna';
  else if (/\bacorn\b/.test(q)) foundHat = 'acorn_cap';

  if (/\bscarf\b/.test(q)) foundAcc = 'scarf';
  else if (/\bcape\b/.test(q)) foundAcc = 'cape';
  else if (/\bwings\b/.test(q)) foundAcc = 'wings';
  else if (/\bguitar|ukulele\b/.test(q)) foundAcc = 'guitar';

  const seedMatch = q.match(/#?(?:craft[-\s]*)?(\d{1,4})\b/);
  const hasMakeVerb = /\b(make|build|create|craft|surprise|random|assemble|change character)\b/.test(q);
  if (foundBody || foundMat || foundEyes || foundHat || foundAcc || (hasMakeVerb && /character|critter|pal|surprise|random/.test(q))) {
    const seed = seedMatch ? parseInt(seedMatch[1], 10) : undefined;
    actions.push({ type: 'navigate', route: 'craftbox' });
    actions.push({
      type: 'craft_character',
      body: foundBody,
      material: foundMat,
      eyes: foundEyes,
      headgear: foundHat,
      accessory: foundAcc,
      seed,
      randomize: /\b(surprise|random)\b/.test(q),
    });
    notes.push('Built your textured paper character in the Craft Box.');
  }

  // 6. Stationery book templates
  const tplMap: [RegExp, StationeryTemplateId, string][] = [
    [/\b(field journal|naturalist)\b/, 'field_journal', 'Field Journal Cream'],
    [/\b(schoolhouse|ruled|lined notebook)\b/, 'schoolhouse_ruled', 'Schoolhouse Ruled Pad'],
    [/\b(pressed flower|floral|letterpress)\b/, 'pressed_flower', 'Pressed-Flower Letterpress'],
    [/\b(starlight|scrapbook|indigo book)\b/, 'starlight_scrapbook', 'Starlight Indigo Scrapbook'],
    [/\b(blueprint book|grid book)\b/, 'blueprint_grid', 'Blueprint Craft Grid'],
    [/\b(gingham|picnic zine|zine)\b/, 'gingham_zine', 'Gingham Picnic Zine'],
    [/\b(watercolour|watercolor|deckle)\b/, 'watercolour_deckle', 'Watercolour Deckle Folio'],
    [/\b(pop-up|popup|corrugated book)\b/, 'corrugated_popup', 'Corrugated Pop-Up Folio'],
  ];
  for (const [re, templateId, label] of tplMap) {
    if (re.test(q)) {
      actions.push({ type: 'navigate', route: 'books' });
      actions.push({ type: 'select_stationery', templateId });
      notes.push(`Opened the ${label} stationery book template.`);
      break;
    }
  }

  // 7. Animation presets & exports
  const animMap: [RegExp, AnimationPresetId][] = [
    [/\b(hop|jump|bounce)\b/, 'hop'],
    [/\b(boil|wiggle)\b/, 'boil'],
    [/\b(flutter|float)\b/, 'flutter'],
    [/\b(wave|greet)\b/, 'wave'],
    [/\b(parade|march|walk)\b/, 'parade'],
    [/\b(pop-up|popup)\b/, 'popup'],
    [/\b(spin|twirl)\b/, 'spin'],
  ];
  for (const [re, preset] of animMap) {
    if (re.test(q) && /\b(animat|export|move|dance|loop|gif|svg|show)\b/.test(q)) {
      actions.push({ type: 'navigate', route: 'export' });
      actions.push({ type: 'set_animation', preset });
      notes.push(`Set animation choreography to ${preset}.`);
      break;
    }
  }

  if (/\b(export|download|save file)\b/.test(q)) {
    actions.push({ type: 'navigate', route: 'export' });
    if (/\bgif\b/.test(q)) {
      actions.push({ type: 'trigger_export', format: 'gif' });
      notes.push('Downloading your animated GIF now.');
    } else if (/\bsvg\b/.test(q)) {
      actions.push({ type: 'trigger_export', format: 'svg' });
      notes.push('Downloading your animated SVG now.');
    } else if (/\bhtml|storybook|playable\b/.test(q)) {
      actions.push({ type: 'trigger_export', format: 'html' });
      notes.push('Downloading your standalone playable HTML show.');
    } else if (/\bsprite\b/.test(q)) {
      actions.push({ type: 'trigger_export', format: 'spritesheet' });
      notes.push('Downloading your sprite sheet and JSON manifest.');
    } else if (/\bprint|cutout|sheet\b/.test(q)) {
      actions.push({ type: 'trigger_export', format: 'printable' });
      notes.push('Downloading your printable cut-out craft sheet.');
    } else {
      notes.push('Opened the Animation & Export Bench.');
    }
  }

  // 8. Pure navigation commands
  if (actions.length === 0) {
    const navMap: [RegExp, RouteName, string][] = [
      [/\b(home|desk|main)\b/, 'home', 'Home Desk'],
      [/\b(diorama|shadowbox|backdrops|backdrop studio|terrain|layer backdrop)\b/, 'diorama', 'Diorama & Backdrop Studio'],
      [/\b(origami|paper fold)\b/, 'origami', 'Origami Fold Bench'],
      [/\b(sticker|stamp press)\b/, 'stickers', 'Sticker & Stamp Workshop'],
      [/\b(craft box|craftbox|character|scissors|variants)\b/, 'craftbox', 'Craft Box'],
      [/\b(book|stationery|journal|notebook)\b/, 'books', 'Stationery Books'],
      [/\b(adventure|quest|prompt|choose your own|10,?000|12,?288)\b/, 'adventure', 'Craft Adventure & Prompts'],
      [/\b(export|animate|animation|download)\b/, 'export', 'Animation & Export Bench'],
      [/\b(sketch|draw|paint)\b/, 'sketch', 'Sketch Pad'],
      [/\b(stage|puppet|theatre|theater)\b/, 'stage', 'Story Stage'],
      [/\b(flip|flipbook)\b/, 'flip', 'Flip Book'],
      [/\b(sound paint|kandinsky)\b/, 'soundpaint', 'Sound Paint'],
      [/\b(band|critter band)\b/, 'band', 'Critter Band'],
      [/\b(music|beat|song)\b/, 'music', 'Music Room'],
      [/\b(look|gallery|mixer|art)\b/, 'look', 'Looking Shelf'],
      [/\b(quick draw|warmup)\b/, 'quickdraw', 'Quick Draw'],
      [/\b(idea|ideas)\b/, 'ideas', 'Idea Box'],
      [/\b(appearance|theme|font|background|desk style)\b/, 'home', 'Studio Desk & Font Drawer'],
    ];
    for (const [re, route, label] of navMap) {
      if (re.test(q)) {
        if (label === 'Studio Desk & Font Drawer') {
          actions.push({ type: 'open_appearance', open: true });
          notes.push('Opened the Studio Desk & Font Customizer.');
        } else {
          actions.push({ type: 'navigate', route });
          notes.push(`Opened ${label}.`);
        }
        break;
      }
    }
  }

  return {
    matched: actions.length > 0,
    actions,
    reply: notes.join(' '),
  };
}
