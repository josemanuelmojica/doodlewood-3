import type { MusicLesson, MusicLessonNote, Score } from '../types';

export interface PitchMeta {
  semitone: number;
  letter: string;
  octave: number;
  label: string;
  solfege: string;
  staffStep: number; // 0 = C4 (middle C ledger line), 1 = D4, 2 = E4 (bottom staff line), ..., 10 = F5 (top line)
  accidental: '' | '#';
  color: string;
  defaultFinger: number;
}

const PITCH_TABLE: Record<number, Omit<PitchMeta, 'semitone' | 'octave' | 'label'>> = {
  0: { letter: 'C', solfege: 'Do', staffStep: 0, accidental: '', color: '#e2574c', defaultFinger: 1 },
  1: { letter: 'C', solfege: 'Di', staffStep: 0, accidental: '#', color: '#e2574c', defaultFinger: 1 },
  2: { letter: 'D', solfege: 'Re', staffStep: 1, accidental: '', color: '#f07c38', defaultFinger: 2 },
  3: { letter: 'D', solfege: 'Ri', staffStep: 1, accidental: '#', color: '#f07c38', defaultFinger: 2 },
  4: { letter: 'E', solfege: 'Mi', staffStep: 2, accidental: '', color: '#f4b63f', defaultFinger: 3 },
  5: { letter: 'F', solfege: 'Fa', staffStep: 3, accidental: '', color: '#3f9b5f', defaultFinger: 4 },
  6: { letter: 'F', solfege: 'Fi', staffStep: 3, accidental: '#', color: '#3f9b5f', defaultFinger: 4 },
  7: { letter: 'G', solfege: 'So', staffStep: 4, accidental: '', color: '#2e9f99', defaultFinger: 5 },
  8: { letter: 'G', solfege: 'Si', staffStep: 4, accidental: '#', color: '#2e9f99', defaultFinger: 5 },
  9: { letter: 'A', solfege: 'La', staffStep: 5, accidental: '', color: '#3d8fd6', defaultFinger: 5 },
  10: { letter: 'A', solfege: 'Li', staffStep: 5, accidental: '#', color: '#3d8fd6', defaultFinger: 5 },
  11: { letter: 'B', solfege: 'Ti', staffStep: 6, accidental: '', color: '#8a5fbf', defaultFinger: 5 },
};

export function pitchToNoteMeta(semitoneFromC4: number): PitchMeta {
  const octaveOffset = Math.floor(semitoneFromC4 / 12);
  const pc = ((semitoneFromC4 % 12) + 12) % 12;
  const base = PITCH_TABLE[pc] ?? PITCH_TABLE[0];
  const octave = 4 + octaveOffset;
  return {
    semitone: semitoneFromC4,
    letter: base.letter,
    octave,
    label: `${base.letter}${base.accidental}`,
    solfege: base.solfege,
    staffStep: base.staffStep + octaveOffset * 7,
    accidental: base.accidental,
    color: base.color,
    defaultFinger: base.defaultFinger,
  };
}

export function durationToRhythmSyllable(d: MusicLessonNote['d'], isRest: boolean): string {
  if (isRest) {
    if (d >= 4) return 'Sh-sh';
    return 'Sh';
  }
  switch (d) {
    case 1:
      return 'Ti';
    case 2:
      return 'Ta';
    case 3:
      return 'Ta-i';
    case 4:
      return 'Ta-a';
    case 6:
      return 'Ta-a-a';
    case 8:
      return 'Ta-a-a-a';
  }
}

export function durationBeats(d: MusicLessonNote['d']): number {
  return d / 2;
}

/**
 * 8 progressive beginner music lessons blending Kodaly (rhythm syllables & solfege)
 * and Orff (xylophone/keyboard barred instrument transfer) using public-domain folk & classical songs.
 */
export const MUSIC_LESSONS: MusicLesson[] = [
  {
    id: 'lesson-1-hot-cross-buns',
    lessonNumber: 1,
    stage: 'Rhythm & Steady Beat',
    title: 'First 3 Notes: Stepping Down (E-D-C)',
    songTitle: 'Hot Cross Buns',
    origin: 'Traditional English Street Cry (Public Domain)',
    conceptSummary:
      'Meet your first three piano/xylophone notes—E (Mi), D (Re), and Middle C (Do)—plus quarter notes (Ta, 1 beat), half notes (Ta-a, 2 beats), and paired eighth notes (Ti-ti).',
    practiceTip:
      'Place fingers 3, 2, 1 on E, D, C. Speak "Ta, Ta, Ta-a" aloud while tapping a steady pulse on your knees before playing.',
    timeSignature: '4/4',
    tempo: 96,
    keyLabel: 'C Major (3-Note Position)',
    notes: [
      { p: 4, d: 2, lyric: 'Hot', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 2, d: 2, lyric: 'cross', solfege: 'Re', rhythm: 'Ta', finger: 2 },
      { p: 0, d: 4, lyric: 'buns,', solfege: 'Do', rhythm: 'Ta-a', finger: 1 },
      { p: 4, d: 2, lyric: 'Hot', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 2, d: 2, lyric: 'cross', solfege: 'Re', rhythm: 'Ta', finger: 2 },
      { p: 0, d: 4, lyric: 'buns,', solfege: 'Do', rhythm: 'Ta-a', finger: 1 },
      { p: 0, d: 1, lyric: 'One', solfege: 'Do', rhythm: 'Ti', finger: 1 },
      { p: 0, d: 1, lyric: 'a', solfege: 'Do', rhythm: 'ti', finger: 1 },
      { p: 0, d: 1, lyric: 'pen-', solfege: 'Do', rhythm: 'Ti', finger: 1 },
      { p: 0, d: 1, lyric: 'ny,', solfege: 'Do', rhythm: 'ti', finger: 1 },
      { p: 2, d: 1, lyric: 'two', solfege: 'Re', rhythm: 'Ti', finger: 2 },
      { p: 2, d: 1, lyric: 'a', solfege: 'Re', rhythm: 'ti', finger: 2 },
      { p: 2, d: 1, lyric: 'pen-', solfege: 'Re', rhythm: 'Ti', finger: 2 },
      { p: 2, d: 1, lyric: 'ny,', solfege: 'Re', rhythm: 'ti', finger: 2 },
      { p: 4, d: 2, lyric: 'Hot', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 2, d: 2, lyric: 'cross', solfege: 'Re', rhythm: 'Ta', finger: 2 },
      { p: 0, d: 4, lyric: 'buns!', solfege: 'Do', rhythm: 'Ta-a', finger: 1 },
    ],
  },
  {
    id: 'lesson-2-rain-rain',
    lessonNumber: 2,
    stage: 'Rhythm & Steady Beat',
    title: 'High & Low Skip: So-Mi-La Ear Training',
    songTitle: 'Rain, Rain, Go Away',
    origin: 'Traditional Nursery Rhyme (Public Domain)',
    conceptSummary:
      'Kodály ear training starts with the natural playground skip So–Mi (G down to E), then pops one step higher to La (A). Feel how G sits on Line 2 and E sits on Line 1.',
    practiceTip:
      'Tap Line 2 (G) and Line 1 (E) on the staff. Notice how both sit directly on lines—that visual jump is a musical 3rd!',
    timeSignature: '4/4',
    tempo: 100,
    keyLabel: 'C Major (So-Mi-La)',
    notes: [
      { p: 7, d: 2, lyric: 'Rain,', solfege: 'So', rhythm: 'Ta', finger: 4 },
      { p: 4, d: 2, lyric: 'rain,', solfege: 'Mi', rhythm: 'Ta', finger: 2 },
      { p: 7, d: 1, lyric: 'go', solfege: 'So', rhythm: 'Ti', finger: 4 },
      { p: 7, d: 1, lyric: 'a-', solfege: 'So', rhythm: 'ti', finger: 4 },
      { p: 4, d: 2, lyric: 'way,', solfege: 'Mi', rhythm: 'Ta', finger: 2 },
      { p: 7, d: 1, lyric: 'Come', solfege: 'So', rhythm: 'Ti', finger: 4 },
      { p: 7, d: 1, lyric: 'a-', solfege: 'So', rhythm: 'ti', finger: 4 },
      { p: 4, d: 1, lyric: 'gain', solfege: 'Mi', rhythm: 'Ti', finger: 2 },
      { p: 9, d: 1, lyric: 'an-', solfege: 'La', rhythm: 'ti', finger: 5 },
      { p: 7, d: 2, lyric: 'oth-', solfege: 'So', rhythm: 'Ta', finger: 4 },
      { p: 4, d: 2, lyric: 'er', solfege: 'Mi', rhythm: 'Ta', finger: 2 },
      { p: 7, d: 2, lyric: 'day!', solfege: 'So', rhythm: 'Ta', finger: 4 },
      { p: 4, d: 2, lyric: 'Play!', solfege: 'Mi', rhythm: 'Ta', finger: 2 },
    ],
  },
  {
    id: 'lesson-3-cobbler-rests',
    lessonNumber: 3,
    stage: 'Silence & Rests',
    title: 'Music Needs Silence: Quarter Rests (Sh!)',
    songTitle: 'Cobbler, Cobbler',
    origin: 'Traditional Rhythm Game Song (Public Domain)',
    conceptSummary:
      'A Quarter Rest lasts 1 silent beat. Good musicians count the rest silently in their head so the next note lands right on time.',
    practiceTip:
      'Open both palms quietly on every "Sh!" quarter rest so you feel the beat keep ticking without making a sound.',
    timeSignature: '4/4',
    tempo: 96,
    keyLabel: 'C Major (So-Mi-La + Rests)',
    notes: [
      { p: 7, d: 2, lyric: 'Cob-', solfege: 'So', rhythm: 'Ta', finger: 4 },
      { p: 4, d: 2, lyric: 'bler,', solfege: 'Mi', rhythm: 'Ta', finger: 2 },
      { p: 7, d: 1, lyric: 'mend', solfege: 'So', rhythm: 'Ti', finger: 4 },
      { p: 7, d: 1, lyric: 'my', solfege: 'So', rhythm: 'ti', finger: 4 },
      { p: 4, d: 2, lyric: 'shoe,', solfege: 'Mi', rhythm: 'Ta', finger: 2 },
      { p: null, d: 2, lyric: '(sh!)', solfege: 'Rest', rhythm: 'Sh' },
      { p: 7, d: 2, lyric: 'Get', solfege: 'So', rhythm: 'Ta', finger: 4 },
      { p: 9, d: 2, lyric: 'it', solfege: 'La', rhythm: 'Ta', finger: 5 },
      { p: 7, d: 2, lyric: 'done', solfege: 'So', rhythm: 'Ta', finger: 4 },
      { p: null, d: 2, lyric: '(sh!)', solfege: 'Rest', rhythm: 'Sh' },
      { p: 7, d: 1, lyric: 'by', solfege: 'So', rhythm: 'Ti', finger: 4 },
      { p: 4, d: 1, lyric: 'half', solfege: 'Mi', rhythm: 'ti', finger: 2 },
      { p: 7, d: 2, lyric: 'past', solfege: 'So', rhythm: 'Ta', finger: 4 },
      { p: 4, d: 4, lyric: 'two!', solfege: 'Mi', rhythm: 'Ta-a', finger: 2 },
    ],
  },
  {
    id: 'lesson-4-merrily-pentatonic',
    lessonNumber: 4,
    stage: 'Pentatonic & Major',
    title: '5-Finger Hand Position & Pentatonic Steps',
    songTitle: 'Merrily We Roll Along',
    origin: 'Traditional Folk Melody (Public Domain)',
    conceptSummary:
      'Put thumb (1) on Middle C through pinky (5) on G. This classic C-position melody moves smoothly by steps with one joyful leap up to G.',
    practiceTip:
      'Keep all five fingers resting gently over C-D-E-F-G so you do not have to move your wrist to reach G.',
    timeSignature: '4/4',
    tempo: 108,
    keyLabel: 'C Major (5-Finger C Position)',
    notes: [
      { p: 4, d: 2, lyric: 'Mer-', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 2, d: 2, lyric: 'ri-', solfege: 'Re', rhythm: 'Ta', finger: 2 },
      { p: 0, d: 2, lyric: 'ly', solfege: 'Do', rhythm: 'Ta', finger: 1 },
      { p: 2, d: 2, lyric: 'we', solfege: 'Re', rhythm: 'Ta', finger: 2 },
      { p: 4, d: 2, lyric: 'roll', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 4, d: 2, lyric: 'a-', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 4, d: 4, lyric: 'long,', solfege: 'Mi', rhythm: 'Ta-a', finger: 3 },
      { p: 2, d: 2, lyric: 'roll', solfege: 'Re', rhythm: 'Ta', finger: 2 },
      { p: 2, d: 2, lyric: 'a-', solfege: 'Re', rhythm: 'Ta', finger: 2 },
      { p: 2, d: 4, lyric: 'long,', solfege: 'Re', rhythm: 'Ta-a', finger: 2 },
      { p: 4, d: 2, lyric: 'roll', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 7, d: 2, lyric: 'a-', solfege: 'So', rhythm: 'Ta', finger: 5 },
      { p: 7, d: 4, lyric: 'long!', solfege: 'So', rhythm: 'Ta-a', finger: 5 },
    ],
  },
  {
    id: 'lesson-5-treble-lines-spaces',
    lessonNumber: 5,
    stage: 'Treble Staff & Solfège',
    title: 'Reading Treble Clef Lines & Spaces',
    songTitle: 'Bounce High, Bounce Low',
    origin: 'Traditional Singing Game (Public Domain)',
    conceptSummary:
      'Every note lives either ON a line (E-G-B-D-F: "Every Good Boy Does Fine") or IN a space (F-A-C-E spells "FACE"). Watch G sit on Line 2 and A tuck right into Space 2.',
    practiceTip:
      'Circle the line notes (E, G) and box the space notes (F, A) on your printed worksheet before playing.',
    timeSignature: '4/4',
    tempo: 102,
    keyLabel: 'C Major (Lines & Spaces)',
    notes: [
      { p: 7, d: 2, lyric: 'Bounce', solfege: 'So', rhythm: 'Ta', finger: 3 },
      { p: 9, d: 2, lyric: 'high,', solfege: 'La', rhythm: 'Ta', finger: 4 },
      { p: 7, d: 2, lyric: 'bounce', solfege: 'So', rhythm: 'Ta', finger: 3 },
      { p: 4, d: 2, lyric: 'low,', solfege: 'Mi', rhythm: 'Ta', finger: 1 },
      { p: 7, d: 2, lyric: 'Bounce', solfege: 'So', rhythm: 'Ta', finger: 3 },
      { p: 9, d: 2, lyric: 'the', solfege: 'La', rhythm: 'Ta', finger: 4 },
      { p: 7, d: 2, lyric: 'ball', solfege: 'So', rhythm: 'Ta', finger: 3 },
      { p: 4, d: 2, lyric: 'to', solfege: 'Mi', rhythm: 'Ta', finger: 1 },
      { p: 5, d: 2, lyric: 'Shi-', solfege: 'Fa', rhythm: 'Ta', finger: 2 },
      { p: 4, d: 2, lyric: 'loh,', solfege: 'Mi', rhythm: 'Ta', finger: 1 },
      { p: 7, d: 2, lyric: 'up', solfege: 'So', rhythm: 'Ta', finger: 3 },
      { p: 12, d: 2, lyric: 'high!', solfege: 'Do', rhythm: 'Ta', finger: 5 },
    ],
  },
  {
    id: 'lesson-6-lightly-row-intervals',
    lessonNumber: 6,
    stage: 'Treble Staff & Solfège',
    title: 'Steps vs. Skips (2nds & 3rds)',
    songTitle: 'Lightly Row',
    origin: 'German Folk Song (Public Domain)',
    conceptSummary:
      'Learn to spot the difference between a STEP (line-to-space, like C–D–E–F–G) and a SKIP (line-to-line or space-to-space, like G–E and F–D).',
    practiceTip:
      'Bars 1–2 jump by skips (G-E-E, F-D-D), then Bar 3 climbs smoothly by steps (C-D-E-F-G-G-G).',
    timeSignature: '4/4',
    tempo: 106,
    keyLabel: 'C Major (Steps & Skips)',
    notes: [
      { p: 7, d: 2, lyric: 'Light-', solfege: 'So', rhythm: 'Ta', finger: 5 },
      { p: 4, d: 2, lyric: 'ly', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 4, d: 4, lyric: 'row,', solfege: 'Mi', rhythm: 'Ta-a', finger: 3 },
      { p: 5, d: 2, lyric: 'light-', solfege: 'Fa', rhythm: 'Ta', finger: 4 },
      { p: 2, d: 2, lyric: 'ly', solfege: 'Re', rhythm: 'Ta', finger: 2 },
      { p: 2, d: 4, lyric: 'row,', solfege: 'Re', rhythm: 'Ta-a', finger: 2 },
      { p: 0, d: 2, lyric: 'O\'er', solfege: 'Do', rhythm: 'Ta', finger: 1 },
      { p: 2, d: 2, lyric: 'the', solfege: 'Re', rhythm: 'Ta', finger: 2 },
      { p: 4, d: 2, lyric: 'glas-', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 5, d: 2, lyric: 'sy', solfege: 'Fa', rhythm: 'Ta', finger: 4 },
      { p: 7, d: 2, lyric: 'waves', solfege: 'So', rhythm: 'Ta', finger: 5 },
      { p: 7, d: 2, lyric: 'we', solfege: 'So', rhythm: 'Ta', finger: 5 },
      { p: 7, d: 4, lyric: 'go!', solfege: 'So', rhythm: 'Ta-a', finger: 5 },
    ],
  },
  {
    id: 'lesson-7-row-boat-waltz-round',
    lessonNumber: 7,
    stage: 'Rounds & Performance',
    title: 'Swinging 3/4 Meter & Singing in a Round',
    songTitle: 'Row, Row, Row Your Boat',
    origin: '19th-Century American Round (Public Domain)',
    conceptSummary:
      'Discover 3/4 time (3 beats per measure, like swaying oars) and climb the entire C-Major chord (C–E–G–High C). Try opening this tune in Song Book with "Round friend" ON!',
    practiceTip:
      'Lean gently left-right on Beat 1 of every measure to feel the 1-2-3 rowing sway.',
    timeSignature: '3/4',
    tempo: 112,
    keyLabel: 'C Major (Arpeggio & Round)',
    notes: [
      { p: 0, d: 3, lyric: 'Row,', solfege: 'Do', rhythm: 'Ta-i', finger: 1 },
      { p: 0, d: 3, lyric: 'row,', solfege: 'Do', rhythm: 'Ta-i', finger: 1 },
      { p: 0, d: 2, lyric: 'row', solfege: 'Do', rhythm: 'Ta', finger: 1 },
      { p: 2, d: 1, lyric: 'your', solfege: 'Re', rhythm: 'Ti', finger: 2 },
      { p: 4, d: 3, lyric: 'boat,', solfege: 'Mi', rhythm: 'Ta-i', finger: 3 },
      { p: 4, d: 2, lyric: 'Gent-', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 2, d: 1, lyric: 'ly', solfege: 'Re', rhythm: 'Ti', finger: 2 },
      { p: 4, d: 2, lyric: 'down', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 5, d: 1, lyric: 'the', solfege: 'Fa', rhythm: 'Ti', finger: 4 },
      { p: 7, d: 6, lyric: 'stream,', solfege: 'So', rhythm: 'Ta-a-a', finger: 5 },
      { p: 12, d: 2, lyric: 'Mer-', solfege: 'Do', rhythm: 'Ta', finger: 5 },
      { p: 7, d: 2, lyric: 'ri-', solfege: 'So', rhythm: 'Ta', finger: 3 },
      { p: 4, d: 2, lyric: 'ly', solfege: 'Mi', rhythm: 'Ta', finger: 2 },
      { p: 0, d: 6, lyric: 'dream!', solfege: 'Do', rhythm: 'Ta-a-a', finger: 1 },
    ],
  },
  {
    id: 'lesson-8-ode-to-joy',
    lessonNumber: 8,
    stage: 'Rounds & Performance',
    title: 'Concert Finale: Beethoven\'s Symphony Theme',
    songTitle: 'Ode to Joy',
    origin: 'Ludwig van Beethoven, Symphony No. 9 (1824, Public Domain)',
    conceptSummary:
      'Put every skill together—smooth stepwise phrasing, dotted rhythms, and steady 4/4 pulse—to perform one of the most famous melodies ever written using just 5 notes (C–D–E–F–G).',
    practiceTip:
      'Play legato (smoothly connected like singing). Let the final bar slow down gently for a real recital finish!',
    timeSignature: '4/4',
    tempo: 108,
    keyLabel: 'C Major (5-Finger Concert Piece)',
    notes: [
      { p: 4, d: 2, lyric: 'Joy-', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 4, d: 2, lyric: 'ful,', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 5, d: 2, lyric: 'joy-', solfege: 'Fa', rhythm: 'Ta', finger: 4 },
      { p: 7, d: 2, lyric: 'ful,', solfege: 'So', rhythm: 'Ta', finger: 5 },
      { p: 7, d: 2, lyric: 'we', solfege: 'So', rhythm: 'Ta', finger: 5 },
      { p: 5, d: 2, lyric: 'a-', solfege: 'Fa', rhythm: 'Ta', finger: 4 },
      { p: 4, d: 2, lyric: 'dore', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 2, d: 2, lyric: 'thee,', solfege: 'Re', rhythm: 'Ta', finger: 2 },
      { p: 0, d: 2, lyric: 'God', solfege: 'Do', rhythm: 'Ta', finger: 1 },
      { p: 0, d: 2, lyric: 'of', solfege: 'Do', rhythm: 'Ta', finger: 1 },
      { p: 2, d: 2, lyric: 'glo-', solfege: 'Re', rhythm: 'Ta', finger: 2 },
      { p: 4, d: 2, lyric: 'ry,', solfege: 'Mi', rhythm: 'Ta', finger: 3 },
      { p: 4, d: 3, lyric: 'song', solfege: 'Mi', rhythm: 'Ta-i', finger: 3 },
      { p: 2, d: 1, lyric: 'of', solfege: 'Re', rhythm: 'Ti', finger: 2 },
      { p: 2, d: 4, lyric: 'love!', solfege: 'Re', rhythm: 'Ta-a', finger: 2 },
    ],
  },
];

export function getMusicLessonById(id?: string | null): MusicLesson {
  return MUSIC_LESSONS.find(l => l.id === id) ?? MUSIC_LESSONS[0];
}

export function lessonToScore(lesson: MusicLesson): Score {
  return {
    v: 1,
    tempo: lesson.tempo,
    notes: lesson.notes.map(n => ({ p: n.p, d: n.d })),
  };
}

export function scoreToLessonNotes(score: Score): MusicLessonNote[] {
  return score.notes.map(n => {
    if (n.p === null) {
      return { p: null, d: n.d, solfege: 'Rest', rhythm: durationToRhythmSyllable(n.d, true) };
    }
    const meta = pitchToNoteMeta(n.p);
    return {
      p: n.p,
      d: n.d,
      solfege: meta.solfege,
      rhythm: durationToRhythmSyllable(n.d, false),
      finger: meta.defaultFinger,
    };
  });
}

function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export interface SheetMusicRenderOptions {
  title: string;
  subtitle?: string;
  timeSignature?: '4/4' | '3/4';
  tempo?: number;
  showNoteLetters?: boolean;
  showSolfege?: boolean;
  showRhythmSyllables?: boolean;
  showFingerNumbers?: boolean;
  colorCodedNotes?: boolean;
  inkSaver?: boolean;
  activeNoteIndex?: number;
  notesPerSystem?: number;
  includeBlankPracticeStaves?: number;
}

/**
 * Pure-TS vector Sheet Music Engraver (Treble Clef, Time Signature, Measure Barlines,
 * Stems, Flags, Dotted Notes, Rests, Ledger Lines, Solfege, Lyrics & Tracing Staves).
 */
export function renderSheetMusicSvg(
  notes: MusicLessonNote[],
  opts: SheetMusicRenderOptions
): string {
  const width = 860;
  const leftMargin = 32;
  const rightMargin = 32;
  const timeSig = opts.timeSignature ?? '4/4';
  const beatsPerMeasure = timeSig === '3/4' ? 3 : 4;
  const perRow = Math.max(6, Math.min(12, opts.notesPerSystem ?? 8));
  const ink = '#1e1d24';
  const muted = '#5d5560';
  const staffLineColor = opts.inkSaver ? '#4a4a52' : 'rgba(43,42,51,0.45)';

  // Split notes into multi-system rows
  const rows: { note: MusicLessonNote; globalIdx: number }[][] = [];
  for (let i = 0; i < notes.length; i += perRow) {
    rows.push(
      notes.slice(i, i + perRow).map((note, offset) => ({ note, globalIdx: i + offset }))
    );
  }
  if (rows.length === 0) {
    rows.push([]);
  }

  const headerH = opts.title ? 66 : 16;
  const systemHeight = 160;
  const blankCount = Math.max(0, opts.includeBlankPracticeStaves ?? 0);
  const blankHeight = 96;
  const totalHeight = headerH + rows.length * systemHeight + blankCount * blankHeight + 24;

  const lineSpacing = 12; // 12px between staff lines -> 6px per diatonic step

  function drawTrebleClef(x: number, staffTopY: number): string {
    // Stylized engraved G-clef looping cleanly around Line 2 (G4 = staffTopY + 3 * lineSpacing)
    const gLineY = staffTopY + 3 * lineSpacing;
    return `
      <g transform="translate(${x} ${gLineY})" fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round">
        <path d="M 10 18 C -2 18, -6 5, 4 -4 C 13 -12, 22 -2, 17 8 C 12 16, 2 12, 3 4 C 4 -2, 12 -3, 12 3" stroke-width="2.6"/>
        <path d="M 10 -42 C 18 -36, 15 -18, 7 -6 C 1 4, 8 24, 5 30 C 3 34, -3 33, -3 28" stroke-width="2.4"/>
        <circle cx="-3" cy="28" r="2.2" fill="${ink}" stroke="none"/>
      </g>
    `;
  }

  function drawStaffLines(topY: number, showTimeSig: boolean): string {
    const lines = [0, 1, 2, 3, 4]
      .map(
        idx =>
          `<line x1="${leftMargin}" y1="${topY + idx * lineSpacing}" x2="${width - rightMargin}" y2="${topY + idx * lineSpacing}" stroke="${staffLineColor}" stroke-width="1.4"/>`
      )
      .join('');

    const leftBar = `<line x1="${leftMargin}" y1="${topY}" x2="${leftMargin}" y2="${topY + 4 * lineSpacing}" stroke="${ink}" stroke-width="2"/>`;
    const clef = drawTrebleClef(leftMargin + 14, topY);
    const [topNum, botNum] = timeSig.split('/');
    const timeSigSvg = showTimeSig
      ? `<text x="${leftMargin + 50}" y="${topY + 19}" font-size="21" font-weight="800" font-family="Georgia, serif" fill="${ink}">${topNum}</text>
         <text x="${leftMargin + 50}" y="${topY + 42}" font-size="21" font-weight="800" font-family="Georgia, serif" fill="${ink}">${botNum}</text>`
      : '';
    return `${lines}${leftBar}${clef}${timeSigSvg}`;
  }

  const systemsSvg = rows
    .map((row, rowIdx) => {
      const topY = headerH + rowIdx * systemHeight + 28;
      const bottomLineY = topY + 4 * lineSpacing; // E4 = step 2
      const startX = leftMargin + (rowIdx === 0 ? 84 : 62);
      const usableW = width - rightMargin - startX - 20;
      const spacing = row.length > 0 ? usableW / row.length : usableW;

      let beatAccum = 0;
      const itemsMarkup = row
        .map(({ note, globalIdx }, colIdx) => {
          const x = startX + colIdx * spacing + spacing * 0.42;
          const active = opts.activeNoteIndex === globalIdx;
          const beats = durationBeats(note.d);
          let barline = '';
          if (beatAccum >= beatsPerMeasure - 0.01) {
            const barX = x - spacing * 0.46;
            barline = `<line x1="${barX.toFixed(1)}" y1="${topY}" x2="${barX.toFixed(1)}" y2="${bottomLineY}" stroke="${ink}" stroke-width="1.5"/>`;
            beatAccum = 0;
          }
          beatAccum += beats;

          const rhythmText = opts.showRhythmSyllables
            ? `<text x="${x.toFixed(1)}" y="${topY - 12}" text-anchor="middle" font-size="11" font-weight="700" font-family="system-ui, sans-serif" fill="${muted}">${esc(
                note.rhythm ?? durationToRhythmSyllable(note.d, note.p === null)
              )}</text>`
            : '';

          const lyricY = bottomLineY + 45;
          const lyricText = note.lyric
            ? `<text x="${x.toFixed(1)}" y="${lyricY}" text-anchor="middle" font-size="12" font-weight="700" font-family="Georgia, serif" fill="${ink}">${esc(
                note.lyric
              )}</text>`
            : '';

          if (note.p === null) {
            // Quarter / Half rest glyph
            const restSvg =
              note.d >= 4
                ? `<rect x="${(x - 7).toFixed(1)}" y="${topY + 2 * lineSpacing - 6}" width="14" height="6" fill="${ink}"/>`
                : `<path d="M ${(x - 3).toFixed(1)} ${topY + 12} L ${(x + 4).toFixed(1)} ${topY + 20} L ${(x - 3).toFixed(1)} ${topY + 28} C ${(x + 4).toFixed(1)} ${topY + 31}, ${(x + 4).toFixed(1)} ${topY + 38}, ${(x - 2).toFixed(1)} ${topY + 40}" fill="none" stroke="${ink}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
            return `${barline}${rhythmText}${restSvg}${lyricText}`;
          }

          const meta = pitchToNoteMeta(note.p);
          // step 2 = E4 (bottomLineY). Higher step moves UP (smaller y).
          const noteY = bottomLineY - (meta.staffStep - 2) * (lineSpacing / 2);
          const isHollow = note.d >= 4;
          const isWhole = note.d >= 8;
          const isDotted = note.d === 3 || note.d === 6;
          const isEighth = note.d === 1;
          const stemDown = meta.staffStep >= 6; // B4 and above point stems down
          const fillHex = active
            ? '#e2574c'
            : isHollow
            ? '#ffffff'
            : opts.colorCodedNotes && !opts.inkSaver
            ? meta.color
            : ink;
          const strokeHex = active
            ? '#a62d24'
            : opts.colorCodedNotes && !opts.inkSaver
            ? meta.color
            : ink;

          // Ledger line for Middle C (step 0) or A5 (step 12)
          let ledger = '';
          if (meta.staffStep <= 0) {
            ledger = `<line x1="${(x - 13).toFixed(1)}" y1="${bottomLineY + lineSpacing}" x2="${(x + 13).toFixed(1)}" y2="${bottomLineY + lineSpacing}" stroke="${ink}" stroke-width="1.6"/>`;
          } else if (meta.staffStep >= 12) {
            ledger = `<line x1="${(x - 13).toFixed(1)}" y1="${topY - lineSpacing}" x2="${(x + 13).toFixed(1)}" y2="${topY - lineSpacing}" stroke="${ink}" stroke-width="1.6"/>`;
          }

          const stemX = stemDown ? x - 6.8 : x + 6.8;
          const stemEndY = stemDown ? noteY + 32 : noteY - 32;
          const stemSvg = isWhole
            ? ''
            : `<line x1="${stemX.toFixed(1)}" y1="${noteY.toFixed(1)}" x2="${stemX.toFixed(1)}" y2="${stemEndY.toFixed(1)}" stroke="${strokeHex}" stroke-width="2"/>`;

          const flagSvg = isEighth
            ? stemDown
              ? `<path d="M ${stemX.toFixed(1)} ${stemEndY.toFixed(1)} Q ${(stemX + 11).toFixed(1)} ${(stemEndY - 6).toFixed(1)} ${(stemX + 8).toFixed(1)} ${(stemEndY - 17).toFixed(1)}" fill="none" stroke="${strokeHex}" stroke-width="2.2" stroke-linecap="round"/>`
              : `<path d="M ${stemX.toFixed(1)} ${stemEndY.toFixed(1)} Q ${(stemX + 11).toFixed(1)} ${(stemEndY + 6).toFixed(1)} ${(stemX + 8).toFixed(1)} ${(stemEndY + 17).toFixed(1)}" fill="none" stroke="${strokeHex}" stroke-width="2.2" stroke-linecap="round"/>`
            : '';

          const dotSvg = isDotted
            ? `<circle cx="${(x + 13).toFixed(1)}" cy="${noteY.toFixed(1)}" r="2.4" fill="${strokeHex}"/>`
            : '';

          const activeHalo = active
            ? `<circle cx="${x.toFixed(1)}" cy="${noteY.toFixed(1)}" r="14" fill="rgba(244,182,63,0.34)" stroke="#f4b63f" stroke-width="2"/>`
            : '';

          const fingerText =
            opts.showFingerNumbers && note.finger
              ? `<text x="${x.toFixed(1)}" y="${(stemDown ? noteY - 12 : stemEndY - 5).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="800" font-family="system-ui, sans-serif" fill="${muted}">${note.finger}</text>`
              : '';

          const helperParts: string[] = [];
          if (opts.showNoteLetters) helperParts.push(meta.label);
          if (opts.showSolfege) helperParts.push(note.solfege ?? meta.solfege);
          const helperText =
            helperParts.length > 0
              ? `<text x="${x.toFixed(1)}" y="${bottomLineY + 30}" text-anchor="middle" font-size="10.5" font-weight="800" font-family="system-ui, sans-serif" fill="${
                  opts.colorCodedNotes && !opts.inkSaver ? meta.color : ink
                }">${esc(helperParts.join(' · '))}</text>`
              : '';

          return `
            <g data-note-index="${globalIdx}">
              ${barline}
              ${rhythmText}
              ${activeHalo}
              ${ledger}
              ${stemSvg}
              ${flagSvg}
              <g transform="rotate(-18 ${x.toFixed(1)} ${noteY.toFixed(1)})">
                <ellipse cx="${x.toFixed(1)}" cy="${noteY.toFixed(1)}" rx="7.6" ry="5.4" fill="${fillHex}" stroke="${strokeHex}" stroke-width="2.1"/>
              </g>
              ${dotSvg}
              ${fingerText}
              ${helperText}
              ${lyricText}
            </g>
          `;
        })
        .join('');

      const isLastRow = rowIdx === rows.length - 1;
      const endBar = isLastRow
        ? `<line x1="${width - rightMargin - 6}" y1="${topY}" x2="${width - rightMargin - 6}" y2="${bottomLineY}" stroke="${ink}" stroke-width="1.6"/>
           <line x1="${width - rightMargin}" y1="${topY}" x2="${width - rightMargin}" y2="${bottomLineY}" stroke="${ink}" stroke-width="3.6"/>`
        : `<line x1="${width - rightMargin}" y1="${topY}" x2="${width - rightMargin}" y2="${bottomLineY}" stroke="${ink}" stroke-width="1.6"/>`;

      return `<g>${drawStaffLines(topY, rowIdx === 0)}${itemsMarkup}${endBar}</g>`;
    })
    .join('');

  const blankStavesSvg = Array.from({ length: blankCount }, (_, i) => {
    const topY = headerH + rows.length * systemHeight + i * blankHeight + 24;
    const bottomLineY = topY + 4 * lineSpacing;
    const label =
      i === 0
        ? `<text x="${leftMargin}" y="${topY - 8}" font-size="11" font-weight="700" font-family="system-ui, sans-serif" fill="${muted}">Practice Staff — Trace or draw your own notes on the lines (E-G-B-D-F) and spaces (F-A-C-E)</text>`
        : '';
    return `<g>${label}${drawStaffLines(topY, false)}<line x1="${width - rightMargin}" y1="${topY}" x2="${width - rightMargin}" y2="${bottomLineY}" stroke="${ink}" stroke-width="1.6"/></g>`;
  }).join('');

  const headerMarkup = opts.title
    ? `<text x="${width / 2}" y="28" text-anchor="middle" font-size="22" font-weight="800" font-family="Georgia, serif" fill="${ink}">${esc(opts.title)}</text>
       ${
         opts.subtitle
           ? `<text x="${width / 2}" y="47" text-anchor="middle" font-size="12" font-family="system-ui, sans-serif" fill="${muted}">${esc(opts.subtitle)}</text>`
           : ''
       }
       ${
         opts.tempo
           ? `<text x="${leftMargin}" y="48" font-size="11.5" font-weight="700" font-family="system-ui, sans-serif" fill="${muted}">Tempo: ${opts.tempo} BPM</text>`
           : ''
       }`
    : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${totalHeight}" width="${width}" height="${totalHeight}">
  <rect width="${width}" height="${totalHeight}" rx="12" fill="${opts.inkSaver ? '#ffffff' : '#fffdf7'}"/>
  ${headerMarkup}
  ${systemsSvg}
  ${blankStavesSvg}
</svg>`;
}
