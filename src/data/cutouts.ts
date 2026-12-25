import { buildCraftSvgDefs } from '../core/textures';

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

function bradSvg(cx: number, cy: number, uid: string, r = 6.5): string {
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${uid}-brad-grad)" stroke="#593b0a" stroke-width="1.6"/>
    <line x1="${cx - r * 0.55}" y1="${cy + 1}" x2="${cx + r * 0.55}" y2="${cy - 1}" stroke="#593b0a" stroke-width="1.4" opacity="0.65"/>
  </g>`;
}

function googlyEyeSvg(cx: number, cy: number, r: number, px: number, py: number, uid: string): string {
  return `<g>
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${uid}-googly-dome)" stroke="#2b2a33" stroke-width="2.6"/>
    <circle cx="${px}" cy="${py}" r="${Math.max(4.5, r * 0.44)}" fill="#1f1e26"/>
    <circle cx="${px + r * 0.14}" cy="${py - r * 0.16}" r="${Math.max(1.8, r * 0.14)}" fill="#ffffff" opacity="0.92"/>
    <path d="M ${cx - r * 0.55} ${cy - r * 0.35} A ${r * 0.72} ${r * 0.72} 0 0 1 ${cx + r * 0.25} ${cy - r * 0.65}" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
  </g>`;
}

/**
 * Handcrafted textured cut-paper SVG cutouts for pre-stocked Pals, Critters, and Worlds.
 * Every piece uses layered paper-fiber noise, deckle scissor edges, cast cardboard lift shadows,
 * stitched wool-felt details, brass brads, and real plastic googly eyes matching Doodlewood's backdrops.
 */
export const CUTOUT_SVGS = {
  mossyFrog: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
      ${buildCraftSvgDefs('frog', '#469e62', '#d6f0c2')}
      <g filter="url(#frog-paper-lift)">
        <ellipse cx="150" cy="248" rx="92" ry="18" fill="#3a240e" opacity="0.18"/>
        <g filter="url(#frog-deckle)">
          <ellipse cx="90" cy="222" rx="36" ry="21" fill="url(#frog-mat-felt)" stroke="#265435" stroke-width="4.5"/>
          <ellipse cx="210" cy="222" rx="36" ry="21" fill="url(#frog-mat-felt)" stroke="#265435" stroke-width="4.5"/>
          <ellipse cx="150" cy="176" rx="88" ry="66" fill="url(#frog-mat-mulberry)" stroke="#265435" stroke-width="4.5"/>
          <ellipse cx="150" cy="196" rx="56" ry="38" fill="#e5f2cf" stroke="#3f9b5f" stroke-width="2.5" stroke-dasharray="6 5"/>
          <circle cx="105" cy="108" r="29" fill="url(#frog-mat-mulberry)" stroke="#265435" stroke-width="4.5"/>
          <circle cx="195" cy="108" r="29" fill="url(#frog-mat-mulberry)" stroke="#265435" stroke-width="4.5"/>
        </g>
        <!-- Layered felt cheeks (centered inside silhouette) -->
        <circle cx="96" cy="164" r="11.5" fill="#f2b8ad" opacity="0.88"/>
        <circle cx="204" cy="164" r="11.5" fill="#f2b8ad" opacity="0.88"/>
        <!-- Stitched smile -->
        <path d="M112 164 Q150 194 188 164" fill="none" stroke="#2b2a33" stroke-width="5.2" stroke-linecap="round"/>
        <!-- Gold foil crown cutout with embossed band & coordinated jewels -->
        <path d="M130 82 L135 54 L144 66 L150 50 L156 66 L165 54 L170 82 Q150 88 130 82 Z" fill="url(#frog-mat-gold_foil)" stroke="#6e4b11" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M133 77 Q150 82 167 77" fill="none" stroke="#fff6d6" stroke-width="1.8" stroke-dasharray="4 3" opacity="0.85"/>
        <circle cx="150" cy="72" r="3.6" fill="#c9473d" stroke="#6e4b11" stroke-width="1.3"/>
        <circle cx="139" cy="73" r="2.7" fill="#d6f0c2" stroke="#6e4b11" stroke-width="1.2"/>
        <circle cx="161" cy="73" r="2.7" fill="#d6f0c2" stroke="#6e4b11" stroke-width="1.2"/>
        <circle cx="135" cy="54" r="2.6" fill="#ffe184" stroke="#6e4b11" stroke-width="1.3"/>
        <circle cx="150" cy="50" r="3" fill="#ffe184" stroke="#6e4b11" stroke-width="1.3"/>
        <circle cx="165" cy="54" r="2.6" fill="#ffe184" stroke="#6e4b11" stroke-width="1.3"/>
        ${googlyEyeSvg(105, 108, 17, 108, 110, 'frog')}
        ${googlyEyeSvg(195, 108, 17, 198, 110, 'frog')}
        ${bradSvg(94, 212, 'frog', 5.5)}
        ${bradSvg(206, 212, 'frog', 5.5)}
      </g>
    </svg>
  `),

  pipOwl: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300">
      ${buildCraftSvgDefs('owl', '#8a5fbf', '#f7e6c4')}
      <g filter="url(#owl-paper-lift)">
        <g filter="url(#owl-deckle)">
          <polygon points="84,102 110,54 134,96" fill="url(#owl-mat-felt)" stroke="#4c3170" stroke-width="4.5" stroke-linejoin="round"/>
          <polygon points="216,102 190,54 166,96" fill="url(#owl-mat-felt)" stroke="#4c3170" stroke-width="4.5" stroke-linejoin="round"/>
          <ellipse cx="76" cy="182" rx="34" ry="54" transform="rotate(14 76 182)" fill="#6d489c" stroke="#3c2459" stroke-width="4.5"/>
          <ellipse cx="224" cy="182" rx="34" ry="54" transform="rotate(-14 224 182)" fill="#6d489c" stroke="#3c2459" stroke-width="4.5"/>
          <ellipse cx="150" cy="172" rx="76" ry="84" fill="url(#owl-mat-mulberry)" stroke="#4c3170" stroke-width="4.5"/>
          <ellipse cx="150" cy="200" rx="50" ry="48" fill="#f7e6c4" stroke="#b99362" stroke-width="2.5" stroke-dasharray="5 5"/>
        </g>
        <!-- Layered paper feathers -->
        <path d="M122 188 Q131 198 140 188 M160 188 Q169 198 178 188 M140 212 Q150 222 160 212" fill="none" stroke="#a97d4b" stroke-width="4.2" stroke-linecap="round"/>
        <!-- Cut-paper felt eye discs + googly eyes -->
        <circle cx="122" cy="134" r="26" fill="#fffaf0" stroke="#4c3170" stroke-width="3.5"/>
        <circle cx="178" cy="134" r="26" fill="#fffaf0" stroke="#4c3170" stroke-width="3.5"/>
        ${googlyEyeSvg(122, 134, 16, 125, 136, 'owl')}
        ${googlyEyeSvg(178, 134, 16, 181, 136, 'owl')}
        <!-- Rosy felt cheeks centered under eye discs -->
        <circle cx="98" cy="158" r="9.5" fill="#f5b3a8" opacity="0.82"/>
        <circle cx="202" cy="158" r="9.5" fill="#f5b3a8" opacity="0.82"/>
        <!-- Folded gold-paper beak -->
        <polygon points="150,144 138,164 162,164" fill="url(#owl-mat-gold_foil)" stroke="#6e4b11" stroke-width="3.5" stroke-linejoin="round"/>
        <line x1="142" y1="158" x2="158" y2="158" stroke="#9e6d17" stroke-width="1.8" opacity="0.7"/>
        <!-- Stitched twine feet -->
        <path d="M126 254 L120 270 M134 254 L134 272 M166 254 L166 272 M174 254 L180 270" stroke="#df6f2d" stroke-width="6" stroke-linecap="round"/>
        ${bradSvg(92, 152, 'owl', 5.5)}
        ${bradSvg(208, 152, 'owl', 5.5)}
      </g>
    </svg>
  `),

  cardboardRobot: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 340">
      ${buildCraftSvgDefs('bot', '#c99c68', '#3d8fd6')}
      <g filter="url(#bot-paper-lift)">
        <!-- Pipe-cleaner antenna -->
        <path d="M150 22 Q144 38 150 56" stroke="#2b2a33" stroke-width="6" stroke-linecap="round" fill="none"/>
        <circle cx="150" cy="20" r="11" fill="#e2574c" stroke="#6e221c" stroke-width="3.5"/>
        <!-- Corrugated cardboard head & torso -->
        <g filter="url(#bot-deckle)">
          <rect x="96" y="54" width="108" height="74" rx="12" fill="url(#bot-mat-kraft)" stroke="#5c3d1e" stroke-width="4.5"/>
          <rect x="90" y="136" width="120" height="98" rx="10" fill="url(#bot-mat-corrugated)" stroke="#5c3d1e" stroke-width="4.5"/>
        </g>
        <!-- Washi tape strip holding chest plate -->
        <rect x="112" y="156" width="76" height="48" rx="6" fill="#fffaf0" stroke="#5c3d1e" stroke-width="3"/>
        <rect x="128" y="148" width="44" height="12" rx="2" fill="#fff1bc" opacity="0.88" transform="rotate(-3 150 154)"/>
        <circle cx="130" cy="180" r="7.5" fill="#3f9b5f" stroke="#265435" stroke-width="2"/>
        <circle cx="150" cy="180" r="7.5" fill="#f4b63f" stroke="#7a5710" stroke-width="2"/>
        <circle cx="170" cy="180" r="7.5" fill="#e2574c" stroke="#75231d" stroke-width="2"/>
        <!-- Centered blush rivets + googly eyes + stitched smile -->
        <circle cx="110" cy="106" r="5.5" fill="#f2a99c" opacity="0.72"/>
        <circle cx="190" cy="106" r="5.5" fill="#f2a99c" opacity="0.72"/>
        ${googlyEyeSvg(128, 86, 14, 130, 88, 'bot')}
        ${googlyEyeSvg(172, 86, 14, 174, 88, 'bot')}
        <rect x="124" y="106" width="52" height="10" rx="4" fill="#2b2a33"/>
        <line x1="136" y1="106" x2="136" y2="116" stroke="#fffaf0" stroke-width="2"/>
        <line x1="150" y1="106" x2="150" y2="116" stroke="#fffaf0" stroke-width="2"/>
        <line x1="164" y1="106" x2="164" y2="116" stroke="#fffaf0" stroke-width="2"/>
        <!-- Accordion paper arms & blueprint paper legs -->
        <path d="M90 158 L46 196 M210 158 L254 196" stroke="#423225" stroke-width="14" stroke-linecap="round"/>
        <path d="M90 158 L46 196 M210 158 L254 196" stroke="#3d8fd6" stroke-width="7" stroke-linecap="round" stroke-dasharray="10 6"/>
        <rect x="110" y="232" width="26" height="74" rx="7" fill="url(#bot-mat-washi_stripe)" stroke="#254c73" stroke-width="4"/>
        <rect x="164" y="232" width="26" height="74" rx="7" fill="url(#bot-mat-washi_stripe)" stroke="#254c73" stroke-width="4"/>
        <rect x="98" y="294" width="44" height="22" rx="6" fill="#e2574c" stroke="#6e221c" stroke-width="3.8"/>
        <rect x="158" y="294" width="44" height="22" rx="6" fill="#e2574c" stroke="#6e221c" stroke-width="3.8"/>
        <!-- Golden brass brads at shoulder & hip joints -->
        ${bradSvg(94, 158, 'bot', 6.5)}
        ${bradSvg(206, 158, 'bot', 6.5)}
        ${bradSvg(123, 238, 'bot', 6)}
        ${bradSvg(177, 238, 'bot', 6)}
      </g>
    </svg>
  `),

  leafSprite: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 340">
      ${buildCraftSvgDefs('sprite', '#48a164', '#f4b63f')}
      <g filter="url(#sprite-paper-lift)">
        <g filter="url(#sprite-deckle)">
          <!-- Pressed-leaf paper hat -->
          <path d="M150 20 C106 42 102 82 150 98 C198 82 194 42 150 20 Z" fill="url(#sprite-mat-felt)" stroke="#265435" stroke-width="4.5"/>
          <line x1="150" y1="28" x2="150" y2="90" stroke="#d6f0c2" stroke-width="3" stroke-dasharray="4 4"/>
          <!-- Cream mulberry paper face -->
          <circle cx="150" cy="110" r="39" fill="#fdf5e4" stroke="#4f4335" stroke-width="4.2"/>
          <!-- Layered cut-paper leaf tunic -->
          <polygon points="150,144 92,242 208,242" fill="url(#sprite-mat-mulberry)" stroke="#265435" stroke-width="4.5" stroke-linejoin="round"/>
          <polygon points="150,162 120,234 180,234" fill="url(#sprite-mat-washi_polka)" opacity="0.65"/>
        </g>
        <!-- Button eyes & friendly smile -->
        <circle cx="136" cy="106" r="6.5" fill="#2b2a33"/>
        <circle cx="134" cy="104" r="1.8" fill="#fffaf0"/>
        <circle cx="164" cy="106" r="6.5" fill="#2b2a33"/>
        <circle cx="162" cy="104" r="1.8" fill="#fffaf0"/>
        <circle cx="122" cy="118" r="7" fill="#f5beb5" opacity="0.78"/>
        <circle cx="178" cy="118" r="7" fill="#f5beb5" opacity="0.78"/>
        <path d="M138 122 Q150 132 162 122" fill="none" stroke="#2b2a33" stroke-width="3.8" stroke-linecap="round"/>
        <!-- Twine limbs & red felt boots -->
        <path d="M122 176 L62 150 M178 176 L238 146" stroke="#2c7646" stroke-width="11" stroke-linecap="round"/>
        <path d="M130 242 L122 304 M170 242 L178 304" stroke="#2c7646" stroke-width="12" stroke-linecap="round"/>
        <ellipse cx="116" cy="308" rx="19" ry="11" fill="#e2574c" stroke="#6e221c" stroke-width="3.8"/>
        <ellipse cx="184" cy="308" rx="19" ry="11" fill="#e2574c" stroke="#6e221c" stroke-width="3.8"/>
        ${bradSvg(124, 176, 'sprite', 5.5)}
        ${bradSvg(176, 176, 'sprite', 5.5)}
      </g>
    </svg>
  `),

  cloudWhale: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 260">
      ${buildCraftSvgDefs('whale', '#4492d6', '#cfe3f8')}
      <g filter="url(#whale-paper-lift)">
        <g filter="url(#whale-deckle)">
          <path d="M236 136 Q284 108 298 84 Q272 126 300 158 Q266 154 236 148 Z" fill="url(#whale-mat-mulberry)" stroke="#234f78" stroke-width="4.5" stroke-linejoin="round"/>
          <path d="M50 152 C42 90 104 64 168 76 C224 88 252 118 246 158 C240 200 188 214 124 208 C76 204 54 184 50 152 Z" fill="url(#whale-mat-mulberry)" stroke="#234f78" stroke-width="4.5"/>
          <path d="M62 174 C98 184 150 184 198 172 C178 202 102 212 62 174 Z" fill="url(#whale-mat-linen)" stroke="#2e6aa3" stroke-width="2" stroke-dasharray="5 4"/>
        </g>
        <!-- Crinkled tissue paper water spout -->
        <path d="M138 70 Q126 34 108 40 M146 70 Q160 30 180 40" fill="none" stroke="#2e9f99" stroke-width="6.5" stroke-linecap="round"/>
        <circle cx="106" cy="40" r="6" fill="#cfe3f8" stroke="#2e9f99" stroke-width="2"/>
        <circle cx="182" cy="40" r="6" fill="#cfe3f8" stroke="#2e9f99" stroke-width="2"/>
        ${googlyEyeSvg(104, 132, 13, 102, 134, 'whale')}
        <circle cx="118" cy="150" r="8.5" fill="#f4b0a4" opacity="0.82"/>
        <path d="M64 156 Q88 170 112 158" fill="none" stroke="#2b2a33" stroke-width="4.2" stroke-linecap="round"/>
        ${bradSvg(238, 142, 'whale', 6)}
      </g>
    </svg>
  `),

  sunnyMeadowWorld: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">
      ${buildCraftSvgDefs('mw1', '#f7f1e1', '#3f9b5f')}
      <rect width="360" height="220" fill="url(#mw1-mat-mulberry)"/>
      <g filter="url(#mw1-paper-lift)">
        <circle cx="295" cy="46" r="24" fill="url(#mw1-mat-gold_foil)" stroke="#8c6014" stroke-width="2.5"/>
        <rect x="16" y="166" width="128" height="22" rx="7" fill="url(#mw1-mat-corrugated)" stroke="#3a240e" stroke-width="3"/>
        <rect x="158" y="138" width="62" height="20" rx="7" fill="#3f9b5f" stroke="#265435" stroke-width="3"/>
        <rect x="228" y="96" width="108" height="20" rx="7" fill="url(#mw1-mat-corrugated)" stroke="#3a240e" stroke-width="3"/>
        <path d="M294 96 V46 L326 60 L294 74" fill="#3d8fd6" stroke="#234f78" stroke-width="3.5" stroke-linejoin="round"/>
      </g>
    </svg>
  `),

  paperVolcanoWorld: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">
      ${buildCraftSvgDefs('mw2', '#ffe9c4', '#e2574c')}
      <rect width="360" height="220" fill="url(#mw2-mat-kraft)"/>
      <g filter="url(#mw2-paper-lift)">
        <rect x="12" y="168" width="96" height="22" rx="7" fill="#4f3728" stroke="#2b2a33" stroke-width="3"/>
        <rect x="116" y="178" width="72" height="14" rx="6" fill="#e2574c" stroke="#7a211b" stroke-width="2.5"/>
        <rect x="130" y="134" width="60" height="18" rx="7" fill="#3f9b5f" stroke="#265435" stroke-width="3"/>
        <rect x="210" y="102" width="54" height="18" rx="7" fill="#3f9b5f" stroke="#265435" stroke-width="3"/>
        <rect x="272" y="72" width="76" height="20" rx="7" fill="#4f3728" stroke="#2b2a33" stroke-width="3"/>
        <path d="M312 72 V28 L342 40 L312 52" fill="#3d8fd6" stroke="#234f78" stroke-width="3.5" stroke-linejoin="round"/>
      </g>
    </svg>
  `),

  treehouseTrailWorld: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 220">
      ${buildCraftSvgDefs('mw3', '#d6f0c2', '#b88450')}
      <rect width="360" height="220" fill="url(#mw3-mat-mulberry)"/>
      <g filter="url(#mw3-paper-lift)">
        <rect x="16" y="170" width="100" height="20" rx="7" fill="#8f5d32" stroke="#4f3116" stroke-width="3"/>
        <rect x="126" y="142" width="84" height="18" rx="7" fill="#8f5d32" stroke="#4f3116" stroke-width="3"/>
        <rect x="224" y="114" width="54" height="18" rx="7" fill="#3f9b5f" stroke="#265435" stroke-width="3"/>
        <rect x="136" y="74" width="88" height="18" rx="7" fill="#8f5d32" stroke="#4f3116" stroke-width="3"/>
        <path d="M168 74 V30 L202 44 L168 58" fill="#3d8fd6" stroke="#234f78" stroke-width="3.5" stroke-linejoin="round"/>
      </g>
    </svg>
  `),
} as const;

export interface PaperStampDef {
  id: string;
  label: string;
  svg: string;
  dataUri: string;
}

function makeStamp(id: string, label: string, inner: string): PaperStampDef {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96">
    <defs>
      <filter id="st-${id}" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="1.5" dy="2.5" stdDeviation="1.2" flood-color="#3a240e" flood-opacity="0.32"/>
      </filter>
    </defs>
    <g filter="url(#st-${id})">${inner}</g>
  </svg>`;
  return { id, label, svg, dataUri: svgToDataUri(svg) };
}

/**
 * 16 Textured Cut-Paper Collage Stamps & Props.
 */
export const PAPER_STAMPS: PaperStampDef[] = [
  makeStamp('sun', 'Paper Sun', `<circle cx="48" cy="48" r="22" fill="#f4b63f" stroke="#7d5612" stroke-width="3.5"/><path d="M48 10 V20 M48 76 V86 M10 48 H20 M76 48 H86 M21 21 L28 28 M68 68 L75 75 M75 21 L68 28 M28 68 L21 75" stroke="#f07c38" stroke-width="5" stroke-linecap="round"/>`),
  makeStamp('cloud', 'Puffy Cloud', `<path d="M22 64 H74 A14 14 0 0 0 72 36 A18 18 0 0 0 38 30 A16 16 0 0 0 22 64 Z" fill="#fffaf0" stroke="#5c5145" stroke-width="3.5" stroke-linejoin="round"/>`),
  makeStamp('pine', 'Pine Tree', `<rect x="42" y="64" width="12" height="20" fill="#a9835a" stroke="#4f351c" stroke-width="3"/><polygon points="48,14 24,48 72,48" fill="#3f9b5f" stroke="#245936" stroke-width="3.5" stroke-linejoin="round"/><polygon points="48,32 18,68 78,68" fill="#2c7646" stroke="#1e4d2e" stroke-width="3.5" stroke-linejoin="round"/>`),
  makeStamp('teacup', 'Teacup', `<path d="M20 34 H66 V56 A18 18 0 0 1 48 74 H38 A18 18 0 0 1 20 56 Z" fill="#cfe3f8" stroke="#2c537a" stroke-width="3.5"/><path d="M66 40 H74 A8 8 0 0 1 74 56 H66" fill="none" stroke="#2c537a" stroke-width="3.5"/><ellipse cx="43" cy="76" rx="28" ry="6" fill="#3d8fd6" stroke="#234c73" stroke-width="3"/>`),
  makeStamp('crown', 'Paper Crown', `<polygon points="14,68 18,28 36,48 48,22 60,48 78,28 82,68" fill="#f4b63f" stroke="#7a5410" stroke-width="3.5" stroke-linejoin="round"/><circle cx="32" cy="56" r="4" fill="#e2574c"/><circle cx="48" cy="54" r="4.5" fill="#3d8fd6"/><circle cx="64" cy="56" r="4" fill="#3f9b5f"/>`),
  makeStamp('hat', 'Party Hat', `<polygon points="48,14 20,76 76,76" fill="#8a5fbf" stroke="#4c3170" stroke-width="3.5" stroke-linejoin="round"/><circle cx="48" cy="14" r="8" fill="#f4b63f" stroke="#7a5410" stroke-width="3"/><path d="M32 54 L64 54 M26 66 L70 66" stroke="#ffd9d2" stroke-width="5" stroke-dasharray="6 4"/>`),
  makeStamp('eyes', 'Googly Eyes', `<circle cx="32" cy="48" r="18" fill="#fffaf0" stroke="#2b2a33" stroke-width="3.5"/><circle cx="64" cy="48" r="18" fill="#fffaf0" stroke="#2b2a33" stroke-width="3.5"/><circle cx="36" cy="50" r="8" fill="#1f1e26"/><circle cx="68" cy="50" r="8" fill="#1f1e26"/><circle cx="38" cy="47" r="2.5" fill="#fffaf0"/><circle cx="70" cy="47" r="2.5" fill="#fffaf0"/>`),
  makeStamp('wings', 'Paper Wings', `<path d="M46 52 C26 22 8 28 12 52 C14 66 32 70 46 58 Z" fill="#ffe9c4" stroke="#7d5f35" stroke-width="3.5"/><path d="M50 52 C70 22 88 28 84 52 C82 66 64 70 50 58 Z" fill="#ffe9c4" stroke="#7d5f35" stroke-width="3.5"/>`),
  makeStamp('wheel', 'Wagon Wheel', `<circle cx="48" cy="48" r="30" fill="#f07c38" stroke="#7d3b14" stroke-width="4.5"/><circle cx="48" cy="48" r="16" fill="#fffaf0" stroke="#7d3b14" stroke-width="3.5"/><circle cx="48" cy="48" r="6" fill="#2b2a33"/>`),
  makeStamp('flower', 'Wildflower', `<circle cx="48" cy="24" r="12" fill="#e2574c" stroke="#7a241d" stroke-width="2.8"/><circle cx="70" cy="40" r="12" fill="#e2574c" stroke="#7a241d" stroke-width="2.8"/><circle cx="62" cy="66" r="12" fill="#e2574c" stroke="#7a241d" stroke-width="2.8"/><circle cx="34" cy="66" r="12" fill="#e2574c" stroke="#7a241d" stroke-width="2.8"/><circle cx="26" cy="40" r="12" fill="#e2574c" stroke="#7a241d" stroke-width="2.8"/><circle cx="48" cy="48" r="13" fill="#f4b63f" stroke="#7a5410" stroke-width="3"/>`),
  makeStamp('bubble', 'Talk Bubble', `<path d="M16 24 H80 V62 H42 L24 78 V62 H16 Z" fill="#fffaf0" stroke="#4f4335" stroke-width="3.5" stroke-linejoin="round"/><circle cx="36" cy="43" r="4" fill="#3d8fd6"/><circle cx="48" cy="43" r="4" fill="#3f9b5f"/><circle cx="60" cy="43" r="4" fill="#e2574c"/>`),
  makeStamp('star', 'Cut Star', `<polygon points="48,12 58,36 84,38 64,55 70,80 48,66 26,80 32,55 12,38 38,36" fill="#f4b63f" stroke="#7a5410" stroke-width="3.5" stroke-linejoin="round"/>`),
  makeStamp('note', 'Happy Note', `<path d="M36 66 V24 L70 16 V56" fill="none" stroke="#2b2a33" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="28" cy="68" r="11" fill="#e2574c" stroke="#7a241d" stroke-width="3.5"/><circle cx="62" cy="58" r="11" fill="#3d8fd6" stroke="#234c73" stroke-width="3.5"/>`),
  makeStamp('bridge', 'Tiny Bridge', `<path d="M10 66 Q48 26 86 66 L86 76 H70 Q48 52 26 76 H10 Z" fill="#c9a274" stroke="#5e3f1f" stroke-width="3.5" stroke-linejoin="round"/>`),
  makeStamp('tent', 'Camp Tent', `<polygon points="48,16 12,78 84,78" fill="#2e9f99" stroke="#1b5e5a" stroke-width="3.5" stroke-linejoin="round"/><polygon points="48,46 34,78 62,78" fill="#2b2a33"/>`),
  makeStamp('balloon', 'Red Balloon', `<ellipse cx="48" cy="38" rx="22" ry="26" fill="#e2574c" stroke="#7a241d" stroke-width="3.5"/><path d="M48 64 Q42 74 52 84" fill="none" stroke="#2b2a33" stroke-width="3.2" stroke-linecap="round"/>`),
];
