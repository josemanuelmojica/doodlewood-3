import type { DioramaPropKind, OrigamiModelId, OrigamiPaperId } from '../types';

export interface OrigamiStepSpec {
  stepNumber: number;
  title: string;
  instruction: string;
  foldKind: 'valley' | 'mountain' | 'squash' | 'finish';
}

export interface OrigamiPaperSpec {
  id: OrigamiPaperId;
  label: string;
  frontHex: string;
  accentHex: string;
  backHex: string;
  pattern: 'dots' | 'waves' | 'foil' | 'kraft' | 'stripes' | 'linen';
}

export interface OrigamiModelSpec {
  id: OrigamiModelId;
  title: string;
  subtitle: string;
  difficulty: 'Easy' | 'Medium';
  dioramaPropKind: DioramaPropKind;
  steps: OrigamiStepSpec[];
}

export const ORIGAMI_PAPERS: OrigamiPaperSpec[] = [
  {
    id: 'washi_teal',
    label: 'Sea Wave Washi',
    frontHex: '#2e9f99',
    accentHex: '#93ddd8',
    backHex: '#fff8ea',
    pattern: 'waves',
  },
  {
    id: 'mulberry_berry',
    label: 'Berry Polka Mulberry',
    frontHex: '#e2574c',
    accentHex: '#ffd7b8',
    backHex: '#fff5e4',
    pattern: 'dots',
  },
  {
    id: 'sun_foil',
    label: 'Warm Gold Foil',
    frontHex: '#f4b63f',
    accentHex: '#fff0b3',
    backHex: '#f7efd8',
    pattern: 'foil',
  },
  {
    id: 'kraft_warm',
    label: 'Fox Kraft Paper',
    frontHex: '#e67c35',
    accentHex: '#f8be82',
    backHex: '#fbf1df',
    pattern: 'kraft',
  },
  {
    id: 'sky_tissue',
    label: 'Sky Stripe Tissue',
    frontHex: '#3d8fd6',
    accentHex: '#b9dffb',
    backHex: '#f4f9ff',
    pattern: 'stripes',
  },
  {
    id: 'meadow_linen',
    label: 'Meadow Leaf Linen',
    frontHex: '#3f9b5f',
    accentHex: '#b3e3bc',
    backHex: '#f4f9ec',
    pattern: 'linen',
  },
];

export const ORIGAMI_MODELS: OrigamiModelSpec[] = [
  {
    id: 'boat',
    title: 'River Paper Boat',
    subtitle: 'Classic floating origami sailboat with crisp center peak.',
    difficulty: 'Easy',
    dioramaPropKind: 'origami_boat',
    steps: [
      {
        stepNumber: 1,
        title: 'Square Paper Sheet',
        instruction: 'Start with a crisp square of colored craft paper, patterned side facing down.',
        foldKind: 'valley',
      },
      {
        stepNumber: 2,
        title: 'Fold in Half',
        instruction: 'Crease the sheet cleanly across the middle with your wooden bone folder.',
        foldKind: 'valley',
      },
      {
        stepNumber: 3,
        title: 'Fold Top Corners',
        instruction: 'Fold both top corners down to meet the center seam, forming a neat triangle hat.',
        foldKind: 'valley',
      },
      {
        stepNumber: 4,
        title: 'Cuff the Brim',
        instruction: 'Fold the bottom paper flaps upward on both sides to lock the boat hull.',
        foldKind: 'mountain',
      },
      {
        stepNumber: 5,
        title: 'Pop Open the Sail',
        instruction: 'Pull the side corners gently apart until the keel and paper sail pop into shape.',
        foldKind: 'finish',
      },
    ],
  },
  {
    id: 'fox',
    title: 'Woodland Origami Fox',
    subtitle: 'Pointy folded ears, cream cheeks, and a curled paper tail.',
    difficulty: 'Easy',
    dioramaPropKind: 'felt_toadstool',
    steps: [
      {
        stepNumber: 1,
        title: 'Diamond Orientation',
        instruction: 'Turn your square sheet on point like a diamond with warm kraft paper showing.',
        foldKind: 'valley',
      },
      {
        stepNumber: 2,
        title: 'Diagonal Triangle',
        instruction: 'Fold the bottom corner up to the top corner to create a crisp triangle.',
        foldKind: 'valley',
      },
      {
        stepNumber: 3,
        title: 'Fold Pointy Ears',
        instruction: 'Angle the left and right corners upward to raise two alert woodland fox ears.',
        foldKind: 'valley',
      },
      {
        stepNumber: 4,
        title: 'Tuck the Snout',
        instruction: 'Fold the center tip gently downward to reveal the cream cheek lining and nose.',
        foldKind: 'mountain',
      },
      {
        stepNumber: 5,
        title: 'Ink Eyes & Whiskers',
        instruction: 'Press the final creases flat and dot two bright charcoal eyes on your folded fox.',
        foldKind: 'finish',
      },
    ],
  },
  {
    id: 'crane',
    title: 'Flutter Paper Crane',
    subtitle: 'Soaring paper wings ready to hang on a shadowbox yarn string.',
    difficulty: 'Medium',
    dioramaPropKind: 'origami_crane',
    steps: [
      {
        stepNumber: 1,
        title: 'Cross Crease Guide',
        instruction: 'Crease both diagonals and the center cross so the paper folds smoothly.',
        foldKind: 'valley',
      },
      {
        stepNumber: 2,
        title: 'Square Base',
        instruction: 'Collapse the pre-creased corners inward into a compact origami diamond.',
        foldKind: 'squash',
      },
      {
        stepNumber: 3,
        title: 'Petal Fold Wings',
        instruction: 'Fold the outer edges toward the spine and lift the long center flap.',
        foldKind: 'valley',
      },
      {
        stepNumber: 4,
        title: 'Neck & Tail Fold',
        instruction: 'Reverse-fold the slim side points upward for the crane neck and tail.',
        foldKind: 'mountain',
      },
      {
        stepNumber: 5,
        title: 'Spread the Wings',
        instruction: 'Gently bend both wings outward and pinch the beak for a soaring paper crane.',
        foldKind: 'finish',
      },
    ],
  },
  {
    id: 'frog',
    title: 'Springy Hopper Frog',
    subtitle: 'Accordion-folded hind legs that hop across your paper desk.',
    difficulty: 'Medium',
    dioramaPropKind: 'lily_pad',
    steps: [
      {
        stepNumber: 1,
        title: 'Meadow Paper Square',
        instruction: 'Place your leafy square flat with vertical and horizontal center guides.',
        foldKind: 'valley',
      },
      {
        stepNumber: 2,
        title: 'Waterbomb Head',
        instruction: 'Fold the top half into a triangular canopy for the frog shoulders.',
        foldKind: 'squash',
      },
      {
        stepNumber: 3,
        title: 'Slim the Sides',
        instruction: 'Fold both bottom edges neatly inward toward the center crease.',
        foldKind: 'valley',
      },
      {
        stepNumber: 4,
        title: 'Zig-Zag Spring Legs',
        instruction: 'Create an accordion mountain-and-valley spring crease along the lower half.',
        foldKind: 'mountain',
      },
      {
        stepNumber: 5,
        title: 'Ready to Leap',
        instruction: 'Press the spring crease on the tail and watch your folded frog sit upright.',
        foldKind: 'finish',
      },
    ],
  },
  {
    id: 'star',
    title: 'Backlit Crown Star',
    subtitle: 'Eight-point folded paper star for lantern skies and books.',
    difficulty: 'Easy',
    dioramaPropKind: 'star_bunting',
    steps: [
      {
        stepNumber: 1,
        title: 'Foil Square Sheet',
        instruction: 'Center a bright foil or tissue square on the cutting mat.',
        foldKind: 'valley',
      },
      {
        stepNumber: 2,
        title: 'Blintz Corner Fold',
        instruction: 'Fold all four corners into the center dot like a tiny paper envelope.',
        foldKind: 'valley',
      },
      {
        stepNumber: 3,
        title: 'Kite Point Pleats',
        instruction: 'Narrow each side edge toward the diagonal axis to sharpen the rays.',
        foldKind: 'valley',
      },
      {
        stepNumber: 4,
        title: 'Pinwheel Twist',
        instruction: 'Rotate and tuck alternating flaps so four sunlit rays fan outward.',
        foldKind: 'mountain',
      },
      {
        stepNumber: 5,
        title: 'Gleaming Starburst',
        instruction: 'Crease the star ridges crisply to catch light like a Lumino City lantern.',
        foldKind: 'finish',
      },
    ],
  },
  {
    id: 'tulip',
    title: 'Garden Paper Tulip',
    subtitle: 'Layered blossom petals tucked over a folded green stem.',
    difficulty: 'Easy',
    dioramaPropKind: 'oak_tree',
    steps: [
      {
        stepNumber: 1,
        title: 'Blossom Square',
        instruction: 'Start with a warm berry or gold paper square angled on its tip.',
        foldKind: 'valley',
      },
      {
        stepNumber: 2,
        title: 'Fold in Half',
        instruction: 'Bring the lower point cleanly up to the top point.',
        foldKind: 'valley',
      },
      {
        stepNumber: 3,
        title: 'Lift Left & Right Petals',
        instruction: 'Angle the left and right wings upward to cup the blooming tulip petals.',
        foldKind: 'valley',
      },
      {
        stepNumber: 4,
        title: 'Soften the Base',
        instruction: 'Tuck the bottom corner behind so the tulip cup looks plump and rounded.',
        foldKind: 'mountain',
      },
      {
        stepNumber: 5,
        title: 'Attach Leafy Stem',
        instruction: 'Slip your folded flower onto a crisp green paper stem and leaf.',
        foldKind: 'finish',
      },
    ],
  },
];

export function getOrigamiModel(id: OrigamiModelId): OrigamiModelSpec {
  return ORIGAMI_MODELS.find(m => m.id === id) ?? ORIGAMI_MODELS[0];
}

export function getOrigamiPaper(id: OrigamiPaperId): OrigamiPaperSpec {
  return ORIGAMI_PAPERS.find(p => p.id === id) ?? ORIGAMI_PAPERS[0];
}

function buildPatternDef(paper: OrigamiPaperSpec, uid: string): string {
  if (paper.pattern === 'dots') {
    return `<pattern id="pat-${uid}" width="22" height="22" patternUnits="userSpaceOnUse">
      <rect width="22" height="22" fill="${paper.frontHex}" />
      <circle cx="6" cy="6" r="3" fill="${paper.accentHex}" opacity="0.65" />
      <circle cx="17" cy="17" r="3" fill="${paper.accentHex}" opacity="0.65" />
    </pattern>`;
  }
  if (paper.pattern === 'waves') {
    return `<pattern id="pat-${uid}" width="28" height="16" patternUnits="userSpaceOnUse">
      <rect width="28" height="16" fill="${paper.frontHex}" />
      <path d="M0 12 Q7 4 14 12 T28 12" fill="none" stroke="${paper.accentHex}" stroke-width="2" opacity="0.55" />
    </pattern>`;
  }
  if (paper.pattern === 'stripes') {
    return `<pattern id="pat-${uid}" width="16" height="16" patternUnits="userSpaceOnUse" patternTransform="rotate(28)">
      <rect width="16" height="16" fill="${paper.frontHex}" />
      <rect width="6" height="16" fill="${paper.accentHex}" opacity="0.38" />
    </pattern>`;
  }
  if (paper.pattern === 'foil') {
    return `<linearGradient id="pat-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${paper.frontHex}" />
      <stop offset="50%" stop-color="${paper.accentHex}" />
      <stop offset="100%" stop-color="${paper.frontHex}" />
    </linearGradient>`;
  }
  if (paper.pattern === 'linen') {
    return `<pattern id="pat-${uid}" width="12" height="12" patternUnits="userSpaceOnUse">
      <rect width="12" height="12" fill="${paper.frontHex}" />
      <path d="M0 6 H12 M6 0 V12" stroke="${paper.accentHex}" stroke-width="1" opacity="0.32" />
    </pattern>`;
  }
  return `<linearGradient id="pat-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
    <stop offset="0%" stop-color="${paper.frontHex}" />
    <stop offset="100%" stop-color="${paper.accentHex}" />
  </linearGradient>`;
}

/**
 * Pure deterministic SVG generator for any origami model, paper stock, and fold step (0..4).
 */
export function renderOrigamiStepSvg(
  modelId: OrigamiModelId,
  paperId: OrigamiPaperId,
  stepIndex: number
): string {
  const clamped = Math.max(0, Math.min(4, Math.round(stepIndex)));
  const paper = getOrigamiPaper(paperId);
  const uid = `${modelId}-${paperId}-${clamped}`;
  const frontFill = `url(#pat-${uid})`;
  const backFill = paper.backHex;
  const ink = '#2b2a33';
  const crease = 'stroke="#2b2a33" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="6 5"';

  let body = '';

  if (clamped === 0) {
    // Step 1: Crisp starting square sheet (rotated diamond for fox/tulip)
    const rotated = modelId === 'fox' || modelId === 'tulip';
    body = rotated
      ? `<polygon points="160,36 284,160 160,284 36,160" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
         <line x1="36" y1="160" x2="284" y2="160" ${crease} />
         <line x1="160" y1="36" x2="160" y2="284" ${crease} />`
      : `<rect x="52" y="52" width="216" height="216" rx="4" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" />
         <line x1="52" y1="160" x2="268" y2="160" ${crease} />
         <line x1="160" y1="52" x2="160" y2="268" ${crease} />`;
  } else if (modelId === 'boat') {
    if (clamped === 1) {
      body = `
        <rect x="52" y="92" width="216" height="136" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" />
        <rect x="52" y="92" width="216" height="16" fill="${backFill}" opacity="0.5" />
        <line x1="160" y1="92" x2="160" y2="228" ${crease} />
        <line x1="160" y1="92" x2="72" y2="188" ${crease} />
        <line x1="160" y1="92" x2="248" y2="188" ${crease} />`;
    } else if (clamped === 2) {
      body = `
        <rect x="52" y="196" width="216" height="36" fill="${backFill}" stroke="${ink}" stroke-width="3.2" />
        <polygon points="160,64 68,196 160,196" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="160,64 252,196 160,196" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="160,64 252,196 160,196" fill="#000" opacity="0.1" />
        <line x1="52" y1="196" x2="268" y2="196" ${crease} />`;
    } else if (clamped === 3) {
      body = `
        <polygon points="160,68 78,196 242,196" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="62,188 258,188 242,226 78,226" fill="${backFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <line x1="160" y1="68" x2="160" y2="226" ${crease} />`;
    } else {
      body = `
        <ellipse cx="160" cy="242" rx="108" ry="12" fill="#2b2a33" opacity="0.14" />
        <polygon points="160,72 106,188 214,188" fill="${backFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="160,72 160,188 214,188" fill="${paper.accentHex}" opacity="0.38" />
        <polygon points="40,174 280,174 236,236 84,236" fill="${frontFill}" stroke="${ink}" stroke-width="3.8" stroke-linejoin="round" />
        <polygon points="160,174 280,174 236,236 160,236" fill="#000" opacity="0.12" />
        <line x1="160" y1="72" x2="160" y2="236" stroke="${ink}" stroke-width="2.2" opacity="0.55" />`;
    }
  } else if (modelId === 'fox') {
    if (clamped === 1) {
      body = `
        <polygon points="160,54 276,222 44,222" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <line x1="160" y1="54" x2="160" y2="222" ${crease} />
        <line x1="112" y1="152" x2="160" y2="222" ${crease} />
        <line x1="208" y1="152" x2="160" y2="222" ${crease} />`;
    } else if (clamped === 2) {
      body = `
        <polygon points="82,226 160,118 238,226" fill="${backFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" />
        <polygon points="78,72 142,158 76,226" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="242,72 178,158 244,226" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <line x1="112" y1="138" x2="208" y2="138" ${crease} />`;
    } else if (clamped === 3) {
      body = `
        <polygon points="86,68 134,142 74,186" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="234,68 186,142 246,186" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="74,186 160,118 246,186 160,256" fill="${backFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="104,132 216,132 160,242" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />`;
    } else {
      body = `
        <ellipse cx="160" cy="264" rx="82" ry="11" fill="#2b2a33" opacity="0.14" />
        <polygon points="184,244 270,188 244,250" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="248,202 270,188 260,214" fill="${backFill}" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round" />
        <polygon points="88,62 132,132 76,174" fill="${frontFill}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" />
        <polygon points="232,62 188,132 244,174" fill="${frontFill}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" />
        <polygon points="76,174 160,114 244,174 160,248" fill="${backFill}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" />
        <polygon points="108,124 212,124 160,236" fill="${frontFill}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" />
        <circle cx="132" cy="176" r="6" fill="${ink}" />
        <circle cx="188" cy="176" r="6" fill="${ink}" />
        <circle cx="130" cy="174" r="2" fill="#fff" />
        <circle cx="186" cy="174" r="2" fill="#fff" />
        <polygon points="151,228 169,228 160,240" fill="${ink}" />`;
    }
  } else if (modelId === 'crane') {
    if (clamped === 1) {
      body = `
        <polygon points="160,52 254,160 160,268 66,160" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <line x1="160" y1="52" x2="160" y2="268" ${crease} />
        <line x1="66" y1="160" x2="254" y2="160" ${crease} />`;
    } else if (clamped === 2) {
      body = `
        <polygon points="160,44 218,164 160,276 102,164" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="160,44 190,164 160,214 130,164" fill="${backFill}" stroke="${ink}" stroke-width="3" stroke-linejoin="round" />
        <line x1="102" y1="164" x2="218" y2="164" ${crease} />`;
    } else if (clamped === 3) {
      body = `
        <polygon points="160,124 222,74 190,192" fill="${backFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" />
        <polygon points="160,124 98,74 130,192" fill="${backFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" />
        <polygon points="160,108 214,196 160,248 106,196" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />`;
    } else {
      body = `
        <ellipse cx="160" cy="256" rx="74" ry="10" fill="#2b2a33" opacity="0.14" />
        <polygon points="154,164 256,80 282,92 246,104 188,186" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="166,168 66,92 126,194" fill="${backFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="160,152 224,186 160,236 96,186" fill="${frontFill}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" />
        <polygon points="160,158 58,118 118,194" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="160,158 262,126 196,198" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="160,158 262,126 196,198" fill="#000" opacity="0.1" />
        <circle cx="258" cy="90" r="3" fill="${ink}" />`;
    }
  } else if (modelId === 'frog') {
    if (clamped === 1) {
      body = `
        <polygon points="160,56 260,164 60,164" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <rect x="60" y="164" width="200" height="92" fill="${backFill}" stroke="${ink}" stroke-width="3.5" />
        <line x1="160" y1="56" x2="160" y2="256" ${crease} />`;
    } else if (clamped === 2) {
      body = `
        <polygon points="160,58 250,158 70,158" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <rect x="96" y="158" width="128" height="98" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" />
        <line x1="96" y1="212" x2="224" y2="212" ${crease} />`;
    } else if (clamped === 3) {
      body = `
        <polygon points="160,64 240,152 80,152" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="88,152 232,152 254,234 66,234" fill="${backFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="104,152 216,152 224,218 96,218" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />`;
    } else {
      body = `
        <ellipse cx="160" cy="252" rx="90" ry="12" fill="#2b2a33" opacity="0.14" />
        <polygon points="84,180 48,236 106,236" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="236,180 272,236 214,236" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="160,72 242,158 216,232 104,232 78,158" fill="${frontFill}" stroke="${ink}" stroke-width="3.8" stroke-linejoin="round" />
        <polygon points="160,72 242,158 160,190" fill="#000" opacity="0.1" />
        <polygon points="96,120 72,96 116,104" fill="${backFill}" stroke="${ink}" stroke-width="3" stroke-linejoin="round" />
        <polygon points="224,120 248,96 204,104" fill="${backFill}" stroke="${ink}" stroke-width="3" stroke-linejoin="round" />
        <circle cx="128" cy="134" r="11" fill="#fffaf0" stroke="${ink}" stroke-width="3" />
        <circle cx="192" cy="134" r="11" fill="#fffaf0" stroke="${ink}" stroke-width="3" />
        <circle cx="130" cy="134" r="5" fill="${ink}" />
        <circle cx="190" cy="134" r="5" fill="${ink}" />`;
    }
  } else if (modelId === 'star') {
    if (clamped === 1) {
      body = `
        <rect x="64" y="64" width="192" height="192" fill="${backFill}" stroke="${ink}" stroke-width="3.5" />
        <polygon points="64,64 160,64 64,160" fill="${frontFill}" stroke="${ink}" stroke-width="3" />
        <polygon points="256,64 160,64 256,160" fill="${frontFill}" stroke="${ink}" stroke-width="3" />
        <polygon points="64,256 160,256 64,160" fill="${frontFill}" stroke="${ink}" stroke-width="3" />
        <polygon points="256,256 160,256 256,160" fill="${frontFill}" stroke="${ink}" stroke-width="3" />`;
    } else if (clamped === 2) {
      body = `
        <polygon points="160,46 274,160 160,274 46,160" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="160,92 228,160 160,228 92,160" fill="${backFill}" stroke="${ink}" stroke-width="3" stroke-linejoin="round" />
        <line x1="160" y1="46" x2="160" y2="274" ${crease} />
        <line x1="46" y1="160" x2="274" y2="160" ${crease} />`;
    } else if (clamped === 3) {
      body = `
        <polygon points="160,36 196,124 284,160 196,196 160,284 124,196 36,160 124,124" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <circle cx="160" cy="160" r="32" fill="${backFill}" stroke="${ink}" stroke-width="3" />`;
    } else {
      body = `
        <polygon points="160,30 194,108 278,74 226,144 294,194 206,204 224,284 160,232 96,284 114,204 26,194 94,144 42,74 126,108" fill="${frontFill}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" />
        <polygon points="160,64 184,128 248,160 184,192 160,256 136,192 72,160 136,128" fill="${backFill}" opacity="0.72" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round" />
        <line x1="160" y1="30" x2="160" y2="232" stroke="${ink}" stroke-width="2" opacity="0.45" />
        <line x1="26" y1="194" x2="278" y2="74" stroke="${ink}" stroke-width="2" opacity="0.45" />`;
    }
  } else {
    // Tulip
    if (clamped === 1) {
      body = `
        <polygon points="160,54 274,218 46,218" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <line x1="160" y1="54" x2="160" y2="218" ${crease} />`;
    } else if (clamped === 2) {
      body = `
        <polygon points="160,72 224,214 96,214" fill="${backFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" />
        <polygon points="72,102 160,214 96,214" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="248,102 160,214 224,214" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />`;
    } else if (clamped === 3) {
      body = `
        <polygon points="160,62 214,198 106,198" fill="${backFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" />
        <polygon points="78,94 148,206 104,206" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="242,94 172,206 216,206" fill="${frontFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="104,206 216,206 196,226 124,226" fill="${frontFill}" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" />`;
    } else {
      body = `
        <ellipse cx="160" cy="284" rx="58" ry="9" fill="#2b2a33" opacity="0.14" />
        <polygon points="154,186 166,186 168,282 152,282" fill="#3f9b5f" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" />
        <polygon points="160,266 232,210 202,272" fill="#5ab374" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" />
        <polygon points="160,274 96,226 122,276" fill="#3f9b5f" stroke="${ink}" stroke-width="3.2" stroke-linejoin="round" />
        <polygon points="160,52 212,186 108,186" fill="${backFill}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" />
        <polygon points="78,86 154,194 106,194" fill="${frontFill}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" />
        <polygon points="242,86 166,194 214,194" fill="${frontFill}" stroke="${ink}" stroke-width="3.6" stroke-linejoin="round" />
        <polygon points="242,86 166,194 214,194" fill="#000" opacity="0.1" />`;
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" width="320" height="320">
    <defs>
      ${buildPatternDef(paper, uid)}
      <filter id="fiber-${uid}" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.18  0 0 0 0 0.12  0 0 0 0.08 0" in="noise" result="grain" />
        <feComposite in="grain" in2="SourceGraphic" operator="atop" />
      </filter>
    </defs>
    <g filter="url(#fiber-${uid})">
      ${body}
    </g>
  </svg>`;
}

export function origamiToDataUri(
  modelId: OrigamiModelId,
  paperId: OrigamiPaperId,
  stepIndex: number
): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
    renderOrigamiStepSvg(modelId, paperId, stepIndex)
  )}`;
}

export function buildPrintableOrigamiPatternHtml(
  modelId: OrigamiModelId,
  paperId: OrigamiPaperId
): string {
  const model = getOrigamiModel(modelId);
  const paper = getOrigamiPaper(paperId);
  const stepsHtml = model.steps
    .map(
      (st, idx) => `
      <div class="step-card">
        <div class="step-head">Step ${st.stepNumber}: ${st.title} (${st.foldKind})</div>
        <div class="step-art">${renderOrigamiStepSvg(modelId, paperId, idx)}</div>
        <p>${st.instruction}</p>
      </div>`
    )
    .join('');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${model.title} Origami Folding Sheet</title>
  <style>
    body { font-family: Georgia, serif; background: #faf5e8; color: #2b2a33; margin: 24px; }
    h1 { margin: 0 0 6px; }
    .meta { font-family: system-ui, sans-serif; font-size: 13px; color: #5d5560; margin-bottom: 18px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 14px; }
    .step-card { background: #fffaf0; border: 2px dashed #2b2a33; border-radius: 12px; padding: 12px; page-break-inside: avoid; }
    .step-head { font-family: system-ui, sans-serif; font-weight: 700; font-size: 13px; margin-bottom: 6px; }
    .step-art svg { width: 100%; height: auto; display: block; }
    p { font-family: system-ui, sans-serif; font-size: 12px; margin: 8px 0 0; line-height: 1.4; }
    @media print { body { background: #fff; margin: 10mm; } }
  </style>
</head>
<body>
  <h1>${model.title}</h1>
  <div class="meta">Doodlewood Origami Fold Bench · Paper Stock: ${paper.label} · Difficulty: ${model.difficulty}</div>
  <div class="grid">${stepsHtml}</div>
</body>
</html>`;
}
