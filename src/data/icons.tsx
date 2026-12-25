import React from 'react';

export type IconName =
  | 'leaf'
  | 'calm'
  | 'lock'
  | 'sketch'
  | 'flip'
  | 'critter'
  | 'pal'
  | 'world'
  | 'music'
  | 'songbook'
  | 'soundpaint'
  | 'band'
  | 'stage'
  | 'quickdraw'
  | 'look'
  | 'ideas'
  | 'puppet'
  | 'undo'
  | 'trash'
  | 'play'
  | 'stop'
  | 'save'
  | 'print'
  | 'stamp'
  | 'stencil'
  | 'mirror'
  | 'boil'
  | 'home'
  | 'back'
  | 'plus'
  | 'dice'
  | 'mix'
  | 'record'
  | 'flag'
  | 'sun'
  | 'eraser'
  | 'scissors'
  | 'book'
  | 'compass'
  | 'export'
  | 'mic'
  | 'palette'
  | 'origami'
  | 'sticker';

interface PicProps {
  name: IconName;
  size?: number;
  className?: string;
}

/**
 * Original 48x48 flat geometric cut-paper SVG icons. Zero emoji anywhere.
 */
export function Pic({ name, size = 24, className = '' }: PicProps) {
  const shapes: Record<IconName, React.ReactNode> = {
    leaf: (
      <>
        <path d="M10 38 C10 18, 22 8, 39 9 C38 26, 28 38, 10 38 Z" fill="#3f9b5f" />
        <path d="M11 37 L32 16" stroke="#2c7646" strokeWidth="3" strokeLinecap="round" />
        <path d="M18 30 L17 22 M25 23 L32 23" stroke="#2c7646" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
    calm: (
      <>
        <path d="M31 10 A15 15 0 1 0 38 32 A12 12 0 1 1 31 10 Z" fill="#8a5fbf" />
        <circle cx="34" cy="14" r="3" fill="#f4b63f" />
        <circle cx="39" cy="21" r="2" fill="#f4b63f" />
      </>
    ),
    lock: (
      <>
        <path d="M16 22 V16 A8 8 0 0 1 32 16 V22" fill="none" stroke="#5d5560" strokeWidth="4" strokeLinecap="round" />
        <rect x="11" y="21" width="26" height="20" rx="4" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2.2" />
        <circle cx="24" cy="30" r="3" fill="#2b2a33" />
        <path d="M24 32 V36" stroke="#2b2a33" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
    sketch: (
      <>
        <polygon points="10,39 14,27 33,8 40,15 21,34" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="10,39 14,27 21,34" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="10,39 12,33 15,36" fill="#2b2a33" />
        <polygon points="31,10 36,5 43,12 38,17" fill="#e2574c" stroke="#2b2a33" strokeWidth="2" strokeLinejoin="round" />
      </>
    ),
    flip: (
      <>
        <rect x="8" y="13" width="22" height="27" rx="3" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2.2" />
        <rect x="15" y="10" width="22" height="27" rx="3" fill="#ffe9c4" stroke="#2b2a33" strokeWidth="2.2" />
        <rect x="21" y="7" width="20" height="27" rx="3" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2.2" />
        <circle cx="31" cy="20" r="5" fill="#e2574c" />
      </>
    ),
    critter: (
      <>
        <ellipse cx="24" cy="27" rx="15" ry="13" fill="#3f9b5f" stroke="#2b2a33" strokeWidth="2.2" />
        <circle cx="17" cy="15" r="5" fill="#3f9b5f" stroke="#2b2a33" strokeWidth="2.2" />
        <circle cx="31" cy="15" r="5" fill="#3f9b5f" stroke="#2b2a33" strokeWidth="2.2" />
        <circle cx="17" cy="15" r="2.2" fill="#fffaf0" />
        <circle cx="31" cy="15" r="2.2" fill="#fffaf0" />
        <circle cx="17.8" cy="15" r="1.2" fill="#2b2a33" />
        <circle cx="31.8" cy="15" r="1.2" fill="#2b2a33" />
        <path d="M18 29 Q24 34 30 29" fill="none" stroke="#2b2a33" strokeWidth="2.5" strokeLinecap="round" />
      </>
    ),
    pal: (
      <>
        <circle cx="24" cy="12" r="6" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2.2" />
        <rect x="16" y="19" width="16" height="14" rx="4" fill="#3d8fd6" stroke="#2b2a33" strokeWidth="2.2" />
        <path d="M16 23 L8 17 M32 23 L40 16 M19 33 L16 42 M29 33 L32 42" stroke="#2b2a33" strokeWidth="3.5" strokeLinecap="round" />
      </>
    ),
    world: (
      <>
        <path d="M5 37 L16 17 L26 29 L33 21 L43 37 Z" fill="#3f9b5f" stroke="#2b2a33" strokeWidth="2.2" strokeLinejoin="round" />
        <circle cx="35" cy="12" r="5" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2" />
        <path d="M16 17 V9 L24 12 L16 15" fill="#3d8fd6" stroke="#2b2a33" strokeWidth="2" strokeLinejoin="round" />
      </>
    ),
    music: (
      <>
        <path d="M18 33 V13 L37 9 V29" fill="none" stroke="#2b2a33" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="14" cy="34" r="5.5" fill="#e2574c" stroke="#2b2a33" strokeWidth="2.2" />
        <circle cx="33" cy="30" r="5.5" fill="#3d8fd6" stroke="#2b2a33" strokeWidth="2.2" />
      </>
    ),
    songbook: (
      <>
        <rect x="7" y="10" width="34" height="28" rx="4" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2.2" />
        <path d="M12 18 H36 M12 24 H36 M12 30 H36" stroke="#b9b4c4" strokeWidth="2" />
        <circle cx="19" cy="24" r="3.5" fill="#8a5fbf" />
        <path d="M22.5 24 V14" stroke="#2b2a33" strokeWidth="2.4" />
        <circle cx="30" cy="18" r="3.5" fill="#e2574c" />
        <path d="M33.5 18 V11" stroke="#2b2a33" strokeWidth="2.4" />
      </>
    ),
    soundpaint: (
      <>
        <path d="M8 31 Q17 12 25 25 T41 16" fill="none" stroke="#3d8fd6" strokeWidth="4" strokeLinecap="round" />
        <circle cx="14" cy="16" r="5" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2" />
        <polygon points="32,37 38,25 43,37" fill="#e2574c" stroke="#2b2a33" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="12.5" cy="15.5" r="1" fill="#2b2a33" />
        <circle cx="15.5" cy="15.5" r="1" fill="#2b2a33" />
      </>
    ),
    band: (
      <>
        <rect x="7" y="29" width="34" height="11" rx="3" fill="#c9a274" stroke="#2b2a33" strokeWidth="2.2" />
        <circle cx="15" cy="22" r="6" fill="#3f9b5f" stroke="#2b2a33" strokeWidth="2" />
        <circle cx="24" cy="19" r="6.5" fill="#8a5fbf" stroke="#2b2a33" strokeWidth="2" />
        <circle cx="33" cy="22" r="6" fill="#f07c38" stroke="#2b2a33" strokeWidth="2" />
        <circle cx="22.2" cy="18" r="1.2" fill="#fffaf0" />
        <circle cx="25.8" cy="18" r="1.2" fill="#fffaf0" />
      </>
    ),
    stage: (
      <>
        <rect x="6" y="10" width="36" height="28" rx="4" fill="#cfe3f8" stroke="#2b2a33" strokeWidth="2.2" />
        <path d="M6 10 Q14 20 6 28 Z" fill="#e2574c" stroke="#2b2a33" strokeWidth="2" />
        <path d="M42 10 Q34 20 42 28 Z" fill="#e2574c" stroke="#2b2a33" strokeWidth="2" />
        <rect x="6" y="32" width="36" height="6" fill="#c9a274" stroke="#2b2a33" strokeWidth="2" />
        <circle cx="24" cy="23" r="6" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2" />
      </>
    ),
    quickdraw: (
      <>
        <circle cx="24" cy="25" r="15" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2.5" />
        <rect x="20" y="6" width="8" height="4" rx="1.5" fill="#e2574c" stroke="#2b2a33" strokeWidth="1.8" />
        <path d="M24 25 V15 M24 25 L32 28" stroke="#e2574c" strokeWidth="3" strokeLinecap="round" />
        <circle cx="24" cy="25" r="2.5" fill="#2b2a33" />
      </>
    ),
    look: (
      <>
        <rect x="7" y="9" width="34" height="30" rx="3" fill="#f3d9b0" stroke="#2b2a33" strokeWidth="2.2" />
        <rect x="11" y="13" width="26" height="22" fill="#cfe3f8" stroke="#2b2a33" strokeWidth="1.8" />
        <circle cx="18" cy="19" r="3.5" fill="#f4b63f" />
        <path d="M11 35 L21 23 L29 31 L34 26 L37 35 Z" fill="#3f9b5f" />
      </>
    ),
    ideas: (
      <>
        <path d="M16 32 C12 27, 12 13, 24 10 C36 13, 36 27, 32 32 Z" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2.2" strokeLinejoin="round" />
        <rect x="18" y="32" width="12" height="7" rx="2" fill="#b9b4c4" stroke="#2b2a33" strokeWidth="2" />
        <path d="M24 4 V7 M8 14 L11 16 M40 14 L37 16" stroke="#f07c38" strokeWidth="2.6" strokeLinecap="round" />
      </>
    ),
    puppet: (
      <>
        <path d="M10 11 H38" stroke="#c9a274" strokeWidth="4" strokeLinecap="round" />
        <path d="M16 11 V23 M32 11 V23 M24 11 V19" stroke="#5d5560" strokeWidth="1.6" strokeDasharray="3 2" />
        <circle cx="24" cy="23" r="5" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2" />
        <rect x="19" y="28" width="10" height="11" rx="3" fill="#e2574c" stroke="#2b2a33" strokeWidth="2" />
        <circle cx="19" cy="31" r="2" fill="#f4b63f" />
        <circle cx="29" cy="31" r="2" fill="#f4b63f" />
      </>
    ),
    undo: (
      <path d="M17 15 L8 23 L17 31 M9 23 H28 A10 10 0 1 1 28 40 H20" fill="none" stroke="#2b2a33" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    ),
    trash: (
      <>
        <path d="M12 14 H36 M19 14 V10 H29 V14" fill="none" stroke="#2b2a33" strokeWidth="3" strokeLinecap="round" />
        <path d="M15 14 L17 39 H31 L33 14 Z" fill="#e2574c" stroke="#2b2a33" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M21 20 V33 M27 20 V33" stroke="#fffaf0" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
    play: (
      <polygon points="15,9 39,24 15,39" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2.8" strokeLinejoin="round" />
    ),
    stop: (
      <rect x="12" y="12" width="24" height="24" rx="4" fill="#e2574c" stroke="#2b2a33" strokeWidth="2.5" />
    ),
    save: (
      <>
        <rect x="9" y="9" width="30" height="30" rx="4" fill="#3d8fd6" stroke="#2b2a33" strokeWidth="2.2" />
        <rect x="15" y="9" width="16" height="11" fill="#fffaf0" stroke="#2b2a33" strokeWidth="1.8" />
        <rect x="15" y="25" width="18" height="14" rx="2" fill="#f7f1e1" stroke="#2b2a33" strokeWidth="1.8" />
      </>
    ),
    print: (
      <>
        <rect x="14" y="8" width="20" height="12" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2" />
        <rect x="8" y="18" width="32" height="16" rx="4" fill="#b9b4c4" stroke="#2b2a33" strokeWidth="2.2" />
        <rect x="14" y="28" width="20" height="12" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2" />
      </>
    ),
    stamp: (
      <>
        <circle cx="24" cy="14" r="6" fill="#8a5fbf" stroke="#2b2a33" strokeWidth="2.2" />
        <path d="M20 19 L17 29 H31 L28 19" fill="#8a5fbf" stroke="#2b2a33" strokeWidth="2.2" />
        <rect x="9" y="29" width="30" height="8" rx="3" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2.2" />
      </>
    ),
    stencil: (
      <>
        <rect x="8" y="8" width="32" height="32" rx="4" fill="#ffe9c4" stroke="#2b2a33" strokeWidth="2.2" />
        <polygon points="24,14 27,21 35,21 29,26 31,34 24,29 17,34 19,26 13,21 21,21" fill="#fffaf0" stroke="#5d5560" strokeWidth="2" strokeDasharray="3 2" />
      </>
    ),
    mirror: (
      <>
        <path d="M24 7 V41" stroke="#3d8fd6" strokeWidth="3" strokeDasharray="4 3" />
        <polygon points="19,14 9,24 19,34" fill="#3f9b5f" stroke="#2b2a33" strokeWidth="2" strokeLinejoin="round" />
        <polygon points="29,14 39,24 29,34" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2" strokeLinejoin="round" />
      </>
    ),
    boil: (
      <>
        <rect x="4" y="8" width="40" height="32" rx="6" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2" />
        <path d="M9 17 Q14.5 12 20 17 T31 17 T39 17" fill="none" stroke="#e2574c" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M9 24.5 Q14.5 19.5 20 24.5 T31 24.5 T39 24.5" fill="none" stroke="#3f9b5f" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M9 32 Q14.5 27 20 32 T31 32 T39 32" fill="none" stroke="#3d8fd6" strokeWidth="3.2" strokeLinecap="round" />
      </>
    ),
    home: (
      <>
        <polygon points="6,24 24,8 42,24" fill="#e2574c" stroke="#2b2a33" strokeWidth="2.2" strokeLinejoin="round" />
        <rect x="12" y="23" width="24" height="17" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2.2" />
        <rect x="20" y="29" width="8" height="11" fill="#c9a274" stroke="#2b2a33" strokeWidth="2" />
      </>
    ),
    back: (
      <path d="M28 11 L14 24 L28 37 M15 24 H37" fill="none" stroke="#2b2a33" strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
    ),
    plus: (
      <path d="M24 10 V38 M10 24 H38" stroke="#2b2a33" strokeWidth="4.2" strokeLinecap="round" />
    ),
    dice: (
      <>
        <rect x="9" y="9" width="30" height="30" rx="6" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2.4" />
        <circle cx="17" cy="17" r="2.8" fill="#e2574c" />
        <circle cx="31" cy="17" r="2.8" fill="#3d8fd6" />
        <circle cx="24" cy="24" r="2.8" fill="#3f9b5f" />
        <circle cx="17" cy="31" r="2.8" fill="#f4b63f" />
        <circle cx="31" cy="31" r="2.8" fill="#8a5fbf" />
      </>
    ),
    mix: (
      <>
        <circle cx="18" cy="24" r="11" fill="#3d8fd6" opacity="0.88" stroke="#2b2a33" strokeWidth="2" />
        <circle cx="30" cy="24" r="11" fill="#f4b63f" opacity="0.88" stroke="#2b2a33" strokeWidth="2" />
        <path d="M24 15 A11 11 0 0 1 24 33 A11 11 0 0 1 24 15 Z" fill="#3f9b5f" />
      </>
    ),
    record: (
      <>
        <circle cx="24" cy="24" r="14" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2.4" />
        <circle cx="24" cy="24" r="8" fill="#e2574c" />
      </>
    ),
    flag: (
      <>
        <path d="M13 40 V8" stroke="#2b2a33" strokeWidth="3.5" strokeLinecap="round" />
        <polygon points="14,9 38,16 14,25" fill="#3d8fd6" stroke="#2b2a33" strokeWidth="2.2" strokeLinejoin="round" />
      </>
    ),
    sun: (
      <>
        <circle cx="24" cy="24" r="10" fill="#f4b63f" stroke="#2b2a33" strokeWidth="2" />
        <path d="M24 6 V11 M24 37 V42 M6 24 H11 M37 24 H42 M11 11 L15 15 M33 33 L37 37 M37 11 L33 15 M15 33 L11 37" stroke="#f07c38" strokeWidth="2.8" strokeLinecap="round" />
      </>
    ),
    eraser: (
      <>
        <polygon points="10,30 25,13 39,25 25,39 14,39" fill="#ffd9d2" stroke="#2b2a33" strokeWidth="2.2" strokeLinejoin="round" />
        <polygon points="10,30 18,21 28,30 22,39 14,39" fill="#fffaf0" stroke="#2b2a33" strokeWidth="2" strokeLinejoin="round" />
      </>
    ),
    scissors: (
      <>
        <circle cx="14" cy="34" r="6" fill="none" stroke="#e2574c" strokeWidth="3.5" />
        <circle cx="34" cy="34" r="6" fill="none" stroke="#3f9b5f" strokeWidth="3.5" />
        <path d="M18 30 L34 10 M30 30 L14 10" stroke="#2b2a33" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="24" cy="22" r="2.5" fill="#f4b63f" stroke="#2b2a33" strokeWidth="1.5" />
      </>
    ),
    book: (
      <>
        <rect x="9" y="8" width="30" height="32" rx="4" fill="#ffe9c4" stroke="#2b2a33" strokeWidth="2.4" />
        <rect x="9" y="8" width="7" height="32" rx="2" fill="#e2574c" stroke="#2b2a33" strokeWidth="2.2" />
        <path d="M21 17 H33 M21 24 H33 M21 31 H29" stroke="#2b2a33" strokeWidth="2.4" strokeLinecap="round" />
      </>
    ),
    compass: (
      <>
        <circle cx="24" cy="24" r="16" fill="#fff3b8" stroke="#2b2a33" strokeWidth="2.5" />
        <polygon points="24,11 29,24 24,37 19,24" fill="#e2574c" stroke="#2b2a33" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="24" cy="24" r="3" fill="#fffaf0" stroke="#2b2a33" strokeWidth="1.5" />
      </>
    ),
    export: (
      <>
        <rect x="10" y="26" width="28" height="13" rx="3" fill="#cfe3f8" stroke="#2b2a33" strokeWidth="2.4" />
        <path d="M24 9 V28 M17 16 L24 9 L31 16" fill="none" stroke="#2b2a33" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </>
    ),
    mic: (
      <>
        <rect x="18" y="8" width="12" height="19" rx="6" fill="#3d8fd6" stroke="#2b2a33" strokeWidth="2.4" />
        <path d="M12 22 A12 12 0 0 0 36 22 M24 34 V40 M18 40 H30" fill="none" stroke="#2b2a33" strokeWidth="2.8" strokeLinecap="round" />
      </>
    ),
    palette: (
      <>
        <path d="M24 8 C14 8 8 15 8 24 C8 33 15 40 24 40 C28 40 30 37 29 34 C28 31 30 29 33 29 C37 29 40 26 40 22 C40 14 33 8 24 8 Z" fill="#f7e6c4" stroke="#2b2a33" strokeWidth="2.4" />
        <circle cx="17" cy="20" r="3" fill="#e2574c" />
        <circle cx="24" cy="15" r="3" fill="#f4b63f" />
        <circle cx="31" cy="20" r="3" fill="#3f9b5f" />
        <circle cx="18" cy="29" r="3" fill="#3d8fd6" />
      </>
    ),
    origami: (
      <>
        <polygon points="8,30 24,10 40,26 28,38" fill="#2f8d88" stroke="#2b2a33" strokeWidth="2.3" strokeLinejoin="round" />
        <polygon points="24,10 28,38 40,26" fill="#59b5ae" stroke="#2b2a33" strokeWidth="2" strokeLinejoin="round" />
        <path d="M8 30 L28 24 L40 26" fill="none" stroke="#fffaf0" strokeWidth="1.8" strokeDasharray="3 2" />
      </>
    ),
    sticker: (
      <>
        <circle cx="24" cy="24" r="16" fill="#fff4d2" stroke="#2b2a33" strokeWidth="2.3" strokeDasharray="4 3" />
        <polygon points="24,12 27.5,19.5 36,20.5 29.8,26.2 31.4,34.5 24,30.4 16.6,34.5 18.2,26.2 12,20.5 20.5,19.5" fill="#e2574c" stroke="#2b2a33" strokeWidth="2" strokeLinejoin="round" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 48 48"
      width={size}
      height={size}
      aria-hidden="true"
      className={`inline-block shrink-0 ${className}`}
    >
      {shapes[name]}
    </svg>
  );
}
