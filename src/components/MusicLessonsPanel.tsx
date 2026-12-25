import React, { useEffect, useMemo, useState } from 'react';
import { audio, semitoneToFreq } from '../core/music';
import {
  MUSIC_LESSONS,
  getMusicLessonById,
  lessonToScore,
  pitchToNoteMeta,
  renderSheetMusicSvg,
} from '../core/musicLessonsEngine';
import { Pic } from '../data/icons';
import type { MusicLesson, Score } from '../types';

interface MusicLessonsPanelProps {
  initialLessonId?: string | null;
  completedLessonIds: string[];
  calm: boolean;
  onCompleteLesson: (lessonId: string) => void;
  onOpenInSongBook: (score: Score, title: string) => void;
  onPrintLesson: (lesson: MusicLesson) => void;
  onAnnounce?: (text: string) => void;
}

const KEYBOARD_KEYS = [
  { semitone: 0, label: 'C', solfege: 'Do', finger: 1 },
  { semitone: 2, label: 'D', solfege: 'Re', finger: 2 },
  { semitone: 4, label: 'E', solfege: 'Mi', finger: 3 },
  { semitone: 5, label: 'F', solfege: 'Fa', finger: 4 },
  { semitone: 7, label: 'G', solfege: 'So', finger: 5 },
  { semitone: 9, label: 'A', solfege: 'La', finger: 5 },
  { semitone: 11, label: 'B', solfege: 'Ti', finger: 5 },
  { semitone: 12, label: 'C5', solfege: 'Do', finger: 5 },
];

export function MusicLessonsPanel({
  initialLessonId,
  completedLessonIds,
  calm,
  onCompleteLesson,
  onOpenInSongBook,
  onPrintLesson,
  onAnnounce,
}: MusicLessonsPanelProps) {
  const [selectedId, setSelectedId] = useState<string>(
    () => getMusicLessonById(initialLessonId).id
  );
  const [playingDemo, setPlayingDemo] = useState(false);
  const [demoIdx, setDemoIdx] = useState(-1);
  const [practiceMode, setPracticeMode] = useState(false);
  const [practiceIdx, setPracticeIdx] = useState(0);
  const [practiceFeedback, setPracticeFeedback] = useState<string | null>(null);
  const [voice, setVoice] = useState<'marimba' | 'flute' | 'chime' | 'pluck'>('marimba');
  const [showLetters, setShowLetters] = useState(true);
  const [showSolfege, setShowSolfege] = useState(true);
  const [showRhythm, setShowRhythm] = useState(true);
  const [showFingers, setShowFingers] = useState(true);

  const lesson = useMemo(() => getMusicLessonById(selectedId), [selectedId]);
  const playableIndices = useMemo(
    () => lesson.notes.map((n, idx) => (n.p !== null ? idx : -1)).filter(idx => idx >= 0),
    [lesson]
  );

  // Reset playback and practice when switching lessons
  useEffect(() => {
    setPlayingDemo(false);
    setDemoIdx(-1);
    setPracticeIdx(0);
    setPracticeFeedback(null);
  }, [selectedId]);

  // Demo playback loop
  useEffect(() => {
    if (!playingDemo) {
      setDemoIdx(-1);
      return;
    }
    let idx = 0;
    let timer = 0;
    const stepMs = Math.round((60 / lesson.tempo / 2) * 1000);

    const step = () => {
      if (idx >= lesson.notes.length) {
        setPlayingDemo(false);
        setDemoIdx(-1);
        return;
      }
      const note = lesson.notes[idx];
      setDemoIdx(idx);
      if (note.p !== null) {
        audio.playTone(semitoneToFreq(note.p), voice, (note.d * stepMs) / 1000, 0.18);
      } else {
        audio.playDrum('shaker');
      }
      idx++;
      timer = window.setTimeout(step, note.d * stepMs);
    };

    step();
    return () => window.clearTimeout(timer);
  }, [playingDemo, lesson, voice]);

  const activeNoteIdx = practiceMode
    ? playableIndices[practiceIdx] ?? -1
    : demoIdx;

  const expectedNote =
    practiceMode && activeNoteIdx >= 0 ? lesson.notes[activeNoteIdx] : null;

  const staffSvg = useMemo(
    () =>
      renderSheetMusicSvg(lesson.notes, {
        title: `Lesson ${lesson.lessonNumber}: ${lesson.songTitle}`,
        subtitle: `${lesson.stage} · ${lesson.keyLabel}`,
        timeSignature: lesson.timeSignature,
        tempo: lesson.tempo,
        showNoteLetters: showLetters,
        showSolfege,
        showRhythmSyllables: showRhythm,
        showFingerNumbers: showFingers,
        colorCodedNotes: true,
        activeNoteIndex: activeNoteIdx,
        notesPerSystem: 9,
      }),
    [lesson, showLetters, showSolfege, showRhythm, showFingers, activeNoteIdx]
  );

  const staffDataUri = useMemo(
    () => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(staffSvg)}`,
    [staffSvg]
  );

  function handleKeyPress(semitone: number) {
    audio.playTone(semitoneToFreq(semitone), voice, 0.28, 0.2);

    if (!practiceMode || !expectedNote || expectedNote.p === null) return;

    if (semitone === expectedNote.p) {
      const nextStep = practiceIdx + 1;
      if (nextStep >= playableIndices.length) {
        setPracticeMode(false);
        setPracticeIdx(0);
        onCompleteLesson(lesson.id);
        const msg = `Bravo! You played all ${playableIndices.length} notes of "${lesson.songTitle}".`;
        setPracticeFeedback(msg);
        audio.playTone(783.99, 'chime', 0.35, 0.2);
        onAnnounce?.(msg);
      } else {
        setPracticeIdx(nextStep);
        const nextNote = lesson.notes[playableIndices[nextStep]];
        const nextMeta = nextNote?.p !== null ? pitchToNoteMeta(nextNote.p) : null;
        setPracticeFeedback(
          `Great! Next note: ${nextMeta ? `${nextMeta.label} (${nextMeta.solfege})` : 'Keep going'}`
        );
      }
    } else {
      const targetMeta = pitchToNoteMeta(expectedNote.p);
      setPracticeFeedback(
        `Almost! Tap ${targetMeta.label} (${targetMeta.solfege}) — look for the gold ring.`
      );
    }
  }

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
      data-testid="music-lessons-panel"
    >
      {/* LEFT (7 cols): Interactive Engraved Sheet Music + Xylophone/Piano Play-Along */}
      <section className="lg:col-span-7 dw-dotted-sheet p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#5d5560]">
              Lesson {lesson.lessonNumber} of {MUSIC_LESSONS.length}
              <span aria-hidden="true"> · </span>
              <span>{lesson.stage}</span>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">{lesson.timeSignature} · {lesson.tempo} BPM</span>
            </div>
            <h2 className="m-0 mt-0.5 text-xl font-bold text-[#2b2a33]">
              {lesson.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-testid="lesson-play-demo"
              onClick={() => {
                setPracticeMode(false);
                setPlayingDemo(p => !p);
              }}
              className={`dw-btn min-h-[38px] py-1.5 px-3 text-xs ${
                playingDemo ? 'dw-btn-berry' : 'dw-btn-leaf'
              }`}
            >
              <Pic name={playingDemo ? 'stop' : 'play'} size={15} />
              <span>{playingDemo ? 'Stop Demo' : 'Play Demo'}</span>
            </button>

            <button
              type="button"
              data-testid="lesson-practice-toggle"
              aria-pressed={practiceMode}
              onClick={() => {
                setPlayingDemo(false);
                setPracticeMode(prev => {
                  const next = !prev;
                  setPracticeIdx(0);
                  setPracticeFeedback(
                    next
                      ? `Practice Mode ON — tap the highlighted keys in order (${playableIndices.length} notes).`
                      : null
                  );
                  return next;
                });
              }}
              className={`dw-btn min-h-[38px] py-1.5 px-3 text-xs ${
                practiceMode ? 'dw-btn-sun' : 'dw-btn-sky'
              }`}
            >
              <Pic name="music" size={15} />
              <span>{practiceMode ? 'Exit Practice' : 'Practice Mode'}</span>
            </button>
          </div>
        </div>

        {/* Bite-sized Concept Callout */}
        <div className="rounded-xl border border-[#2b2a33]/15 bg-[#fffaf0] px-3.5 py-2.5 text-xs text-[#2b2a33] space-y-1">
          <p className="m-0 leading-relaxed">{lesson.conceptSummary}</p>
          <p className="m-0 text-[#5d5560]">
            <strong>Practice tip:</strong> {lesson.practiceTip}
          </p>
        </div>

        {/* Real Engraved Vector Treble Staff */}
        <div className="rounded-2xl border-2 border-[#2b2a33]/20 bg-[#fffdf7] p-2.5 overflow-x-auto">
          <img
            src={staffDataUri}
            alt={`Sheet music for ${lesson.songTitle}`}
            className="w-full min-w-[540px] h-auto block"
          />
        </div>

        {/* Helper Toggles + Instrument Voice */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-1.5 font-bold text-[#2b2a33] cursor-pointer">
              <input
                type="checkbox"
                checked={showLetters}
                onChange={e => setShowLetters(e.target.checked)}
              />
              <span>Note Letters</span>
            </label>
            <label className="flex items-center gap-1.5 font-bold text-[#2b2a33] cursor-pointer">
              <input
                type="checkbox"
                checked={showSolfege}
                onChange={e => setShowSolfege(e.target.checked)}
              />
              <span>Solfège (Do-Re-Mi)</span>
            </label>
            <label className="flex items-center gap-1.5 font-bold text-[#2b2a33] cursor-pointer">
              <input
                type="checkbox"
                checked={showRhythm}
                onChange={e => setShowRhythm(e.target.checked)}
              />
              <span>Rhythm (Ta / Ti-ti)</span>
            </label>
            <label className="flex items-center gap-1.5 font-bold text-[#2b2a33] cursor-pointer">
              <input
                type="checkbox"
                checked={showFingers}
                onChange={e => setShowFingers(e.target.checked)}
              />
              <span>Fingers</span>
            </label>
          </div>

          <select
            aria-label="Lesson instrument voice"
            value={voice}
            onChange={e => setVoice(e.target.value as typeof voice)}
            className="rounded-lg border-2 border-[#2b2a33]/18 bg-[#fffaf0] px-2.5 py-1 text-xs font-bold text-[#2b2a33]"
          >
            <option value="marimba">Wood Marimba</option>
            <option value="chime">Orff Glockenspiel</option>
            <option value="flute">Recorder / Flute</option>
            <option value="pluck">Plucked Harp</option>
          </select>
        </div>

        {/* Live Practice Status */}
        {practiceFeedback && (
          <div
            data-testid="lesson-practice-status"
            className="rounded-xl border-2 border-[#3f9b5f]/40 bg-[#d6f0c2] px-3 py-2 text-xs font-bold text-[#2b2a33] flex items-center justify-between gap-2"
          >
            <span>{practiceFeedback}</span>
            {practiceMode && (
              <span className="tabular-nums shrink-0">
                Note {practiceIdx + 1} of {playableIndices.length}
              </span>
            )}
          </div>
        )}

        {/* Interactive 1-Octave Color-Coded Xylophone / Piano Bar */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-[#5d5560] mb-1.5">
            <span>Tap to Play Along (Middle C to High C)</span>
            <span className="tabular-nums">Lines: E·G·B·D·F · Spaces: F·A·C·E</span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5" role="group" aria-label="Interactive lesson keyboard">
            {KEYBOARD_KEYS.map(key => {
              const meta = pitchToNoteMeta(key.semitone);
              const isHighlighted =
                (practiceMode && expectedNote?.p === key.semitone) ||
                (!practiceMode && demoIdx >= 0 && lesson.notes[demoIdx]?.p === key.semitone);
              return (
                <button
                  key={key.semitone}
                  type="button"
                  data-testid={`lesson-key-${key.label}`}
                  onClick={() => handleKeyPress(key.semitone)}
                  className={`min-h-[82px] rounded-xl border-2 p-1.5 flex flex-col items-center justify-between transition-transform active:scale-95 ${
                    isHighlighted
                      ? 'ring-4 ring-[#f4b63f] border-[#2b2a33] bg-[#fff9dc]'
                      : 'border-[#2b2a33]/25 bg-[#fffaf0] hover:bg-[#f7f1e1]'
                  }`}
                >
                  <span className="text-[10px] font-bold text-[#5d5560] tabular-nums">
                    {showFingers ? key.finger : ''}
                  </span>
                  <span
                    className="h-8 w-8 rounded-full flex items-center justify-center text-xs font-bold text-[#fffaf0]"
                    style={{ backgroundColor: meta.color }}
                  >
                    {key.label}
                  </span>
                  <span className="text-[11px] font-bold text-[#2b2a33]">{key.solfege}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions: Open in Song Book & Print Lesson Sheet */}
        <div className="pt-3 border-t border-[#2b2a33]/15 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              audio.playPaperTap(calm);
              onOpenInSongBook(lessonToScore(lesson), lesson.songTitle);
            }}
            className="dw-btn min-h-[40px] py-1.5 px-3 text-xs"
          >
            <Pic name="songbook" size={16} />
            <span>Remix in Song Book</span>
          </button>

          <button
            type="button"
            data-testid="lesson-print-sheet-btn"
            onClick={() => {
              audio.playPaperTap(calm);
              onPrintLesson(lesson);
            }}
            className="dw-btn dw-btn-leaf min-h-[40px] py-1.5 px-4 text-xs"
          >
            <Pic name="print" size={16} />
            <span>Print Music Sheet &amp; Worksheet</span>
          </button>
        </div>
      </section>

      {/* RIGHT (5 cols): 8-Lesson Progressive Kodaly & Orff Curriculum */}
      <aside className="lg:col-span-5 dw-dotted-sheet p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="m-0 text-lg font-bold text-[#2b2a33]">
              Music Curriculum (8 Lessons)
            </h3>
            <p className="m-0 text-xs text-[#5d5560]">
              Kodály rhythm &amp; Orff treble-clef progression · Public-domain folk &amp; classical songs
            </p>
          </div>
          <span className="text-xs font-bold text-[#3f9b5f] tabular-nums shrink-0">
            {completedLessonIds.length}/{MUSIC_LESSONS.length} done
          </span>
        </div>

        <div className="space-y-2 max-h-[560px] overflow-y-auto pr-1">
          {MUSIC_LESSONS.map(item => {
            const active = item.id === lesson.id;
            const done = completedLessonIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                data-testid={`select-lesson-${item.lessonNumber}`}
                onClick={() => {
                  audio.playPaperTap(calm);
                  setSelectedId(item.id);
                }}
                className={`w-full rounded-xl border-2 p-3 text-left transition-colors ${
                  active
                    ? 'border-[#3d8fd6] bg-[#cfe3f8]/55'
                    : 'border-[#2b2a33]/15 bg-[#fffaf0] hover:bg-[#f7f1e1]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#5d5560]">
                    0{item.lessonNumber}. {item.stage}
                  </span>
                  <span className="text-[11px] font-bold text-[#3f9b5f] tabular-nums">
                    {done ? 'Completed' : item.timeSignature}
                  </span>
                </div>
                <div className="text-sm font-bold text-[#2b2a33] mt-0.5">{item.songTitle}</div>
                <div className="text-xs text-[#5d5560] mt-0.5 truncate">{item.title}</div>
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
}
