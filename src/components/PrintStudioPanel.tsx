import React, { useEffect, useMemo, useState } from 'react';
import { recipeFromSeed, renderCraftSvg } from '../core/craftEngine';
import { audio } from '../core/music';
import {
  MUSIC_LESSONS,
  getMusicLessonById,
  renderSheetMusicSvg,
  scoreToLessonNotes,
} from '../core/musicLessonsEngine';
import {
  DEFAULT_PRINT_STUDIO_CONFIG,
  PAPER_SPECS,
  buildPrintStudioBodyHtml,
  buildPrintStudioDocumentHtml,
  printHtmlViaHiddenFrame,
  renderSvgToHighResPngBlob,
} from '../core/printStudioEngine';
import { Pic } from '../data/icons';
import type {
  CraftRecipe,
  Creation,
  MusicLesson,
  PrintPaperSize,
  PrintStudioConfig,
  PrintStudioMode,
  Scene,
  Score,
  SheetSceneData,
  StationeryBookData,
} from '../types';

interface PrintStudioPanelProps {
  creations: Creation[];
  scenes: Scene[];
  activeProfileName: string;
  initialMode?: PrintStudioMode;
  initialLessonId?: string | null;
  initialScore?: { title: string; score: Score } | null;
  initialRecipe?: CraftRecipe | null;
  initialBook?: { title: string; data: StationeryBookData } | null;
  calm: boolean;
  onAnnounce?: (text: string) => void;
}

const PRINT_MODES: { id: PrintStudioMode; label: string; sub: string }[] = [
  { id: 'sheet_music', label: 'Sheet Music', sub: 'Engraved staff & key guide' },
  { id: 'music_worksheet', label: 'Music Worksheet', sub: 'Blank staves & note tricks' },
  { id: 'paper_doll', label: 'Paper Doll', sub: 'Cutout & wardrobe tabs' },
  { id: 'coloring_page', label: 'Coloring Sheet', sub: 'Ink-saver B&W outlines' },
  { id: 'storybook_sheet', label: 'Storybook', sub: 'Foldable multi-page sheet' },
];

export function PrintStudioPanel({
  creations,
  scenes,
  activeProfileName,
  initialMode,
  initialLessonId,
  initialScore,
  initialRecipe,
  initialBook,
  calm,
  onAnnounce,
}: PrintStudioPanelProps) {
  const [config, setConfig] = useState<PrintStudioConfig>(() => ({
    ...DEFAULT_PRINT_STUDIO_CONFIG,
    mode: initialMode ?? (initialBook ? 'storybook_sheet' : initialRecipe && !initialLessonId && !initialScore ? 'paper_doll' : 'sheet_music'),
    studentName: activeProfileName || '',
  }));

  const [selectedLessonId, setSelectedLessonId] = useState<string>(
    () => initialLessonId ?? MUSIC_LESSONS[0].id
  );
  const [selectedSongSceneId, setSelectedSongSceneId] = useState<string>(
    () => (initialScore ? '__passed_score__' : '')
  );
  const [selectedRecipe, setSelectedRecipe] = useState<CraftRecipe>(
    () =>
      initialRecipe ??
      creations.find(c => c.craftRecipe)?.craftRecipe ??
      recipeFromSeed(42)
  );
  const [selectedBookSceneId, setSelectedBookSceneId] = useState<string>(
    () => (initialBook ? '__passed_book__' : '')
  );
  const [pngScale, setPngScale] = useState<512 | 1024 | 2048>(1024);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [busyPng, setBusyPng] = useState(false);

  useEffect(() => {
    if (initialLessonId) {
      setSelectedLessonId(initialLessonId);
      setSelectedSongSceneId('');
      setConfig(prev => ({ ...prev, mode: initialMode ?? 'sheet_music' }));
    } else if (initialScore) {
      setSelectedSongSceneId('__passed_score__');
      setConfig(prev => ({ ...prev, mode: initialMode ?? 'sheet_music' }));
    } else if (initialBook) {
      setSelectedBookSceneId('__passed_book__');
      setConfig(prev => ({ ...prev, mode: 'storybook_sheet' }));
    } else if (initialRecipe && initialMode) {
      setSelectedRecipe(initialRecipe);
      setConfig(prev => ({ ...prev, mode: initialMode }));
    }
  }, [initialLessonId, initialScore, initialBook, initialRecipe, initialMode]);

  const savedSongScenes = useMemo(
    () => scenes.filter(s => s.type === 'sheet'),
    [scenes]
  );
  const savedBookScenes = useMemo(
    () => scenes.filter(s => s.type === 'book'),
    [scenes]
  );
  const savedCharacters = useMemo(
    () => creations.filter(c => c.kind !== 'world' && c.craftRecipe),
    [creations]
  );

  const activeLesson: MusicLesson | null = useMemo(() => {
    if (selectedSongSceneId) return null;
    return getMusicLessonById(selectedLessonId);
  }, [selectedLessonId, selectedSongSceneId]);

  const activeCustomScore = useMemo(() => {
    if (selectedSongSceneId === '__passed_score__' && initialScore) {
      return initialScore;
    }
    const found = savedSongScenes.find(s => s.id === selectedSongSceneId);
    if (!found) return null;
    const data = found.data as unknown as SheetSceneData;
    return data?.score ? { title: found.name, score: data.score } : null;
  }, [selectedSongSceneId, initialScore, savedSongScenes]);

  const activeBook = useMemo(() => {
    if (selectedBookSceneId === '__passed_book__' && initialBook) return initialBook;
    const found = savedBookScenes.find(s => s.id === selectedBookSceneId) ?? savedBookScenes[0];
    if (!found) return initialBook ?? null;
    const data = found.data as unknown as StationeryBookData;
    return data?.pages ? { title: found.name, data } : null;
  }, [selectedBookSceneId, initialBook, savedBookScenes]);

  const payload = useMemo(
    () => ({
      lesson: activeLesson,
      customScore: activeCustomScore,
      recipe: selectedRecipe,
      book: activeBook,
    }),
    [activeLesson, activeCustomScore, selectedRecipe, activeBook]
  );

  const previewDocHtml = useMemo(
    () => buildPrintStudioDocumentHtml(config, payload),
    [config, payload]
  );
  const previewMeta = useMemo(
    () => buildPrintStudioBodyHtml(config, payload),
    [config, payload]
  );

  const paperSpec = PAPER_SPECS[config.paperSize];
  const isMusicMode = config.mode === 'sheet_music' || config.mode === 'music_worksheet';
  const isCharacterMode = config.mode === 'paper_doll' || config.mode === 'coloring_page';

  function updateConfig(patch: Partial<PrintStudioConfig>) {
    setConfig(prev => ({ ...prev, ...patch }));
  }

  function handlePrintNow() {
    const ok = printHtmlViaHiddenFrame(previewDocHtml);
    const msg = ok
      ? `Opened print dialog for "${previewMeta.title}" (${paperSpec.label} ${config.orientation}). Choose Save as PDF or your home printer.`
      : 'Could not open print frame—use Download Print HTML below.';
    setStatusMessage(msg);
    audio.playTone(587.33, 'chime', 0.2);
    onAnnounce?.(msg);
  }

  function handleDownloadHtml() {
    const slug =
      previewMeta.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'doodlewood-print';
    const blob = new Blob([previewDocHtml], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${slug}-${config.paperSize}.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    const msg = `Downloaded printable file ${slug}-${config.paperSize}.html (100% offline).`;
    setStatusMessage(msg);
    audio.playTone(523.25, 'chime', 0.2);
    onAnnounce?.(msg);
  }

  async function handleDownloadHighResPng() {
    setBusyPng(true);
    setStatusMessage(null);
    try {
      const inkSaver = config.inkMode === 'ink_saver_outline' || config.mode === 'coloring_page';
      let svgMarkup: string;
      if (isMusicMode) {
        const notes = activeCustomScore
          ? scoreToLessonNotes(activeCustomScore.score)
          : (activeLesson ?? MUSIC_LESSONS[0]).notes;
        svgMarkup = renderSheetMusicSvg(notes, {
          title: previewMeta.title,
          subtitle: activeLesson ? `${activeLesson.stage} · ${activeLesson.keyLabel}` : 'Doodlewood Song Book',
          timeSignature: activeLesson?.timeSignature ?? '4/4',
          tempo: activeLesson?.tempo ?? activeCustomScore?.score.tempo ?? 100,
          showNoteLetters: config.showNoteLetters,
          showSolfege: config.showSolfege,
          showRhythmSyllables: config.showRhythmSyllables,
          showFingerNumbers: config.showFingerNumbers,
          colorCodedNotes: !inkSaver,
          inkSaver,
          includeBlankPracticeStaves: config.mode === 'music_worksheet' ? 2 : 0,
        });
      } else {
        svgMarkup = renderCraftSvg({
          ...selectedRecipe,
          brassBrads: config.showBradDots ? selectedRecipe.brassBrads : false,
        });
      }

      const blob = await renderSvgToHighResPngBlob(
        svgMarkup,
        pngScale,
        isMusicMode ? '#ffffff' : null
      );
      const slug =
        previewMeta.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40) || 'doodlewood';
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${slug}-${pngScale}px.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      const msg = `Downloaded crisp ${pngScale}px PNG (${isMusicMode ? 'white page' : 'transparent background'}).`;
      setStatusMessage(msg);
      audio.playTone(659.25, 'chime', 0.22);
      onAnnounce?.(msg);
    } catch (err) {
      setStatusMessage(err instanceof Error ? err.message : 'High-res PNG export failed.');
    } finally {
      setBusyPng(false);
    }
  }

  return (
    <div
      className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
      data-testid="print-studio-panel"
    >
      {/* LEFT (7 cols): Live Scaled Paper Preview */}
      <section className="lg:col-span-7 min-w-0 dw-dotted-sheet p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="m-0 text-xl font-bold text-[#2b2a33]">Live Print Sheet Preview</h2>
            <p className="m-0 text-xs text-[#5d5560] tabular-nums">
              {paperSpec.label} ({paperSpec.dimensionsLabel})
              <span aria-hidden="true"> · </span>
              <span>{config.orientation === 'landscape' ? 'Landscape' : 'Portrait'}</span>
              <span aria-hidden="true"> · </span>
              <span>{config.inkMode === 'ink_saver_outline' || config.mode === 'coloring_page' ? 'Ink-Saver' : 'Full Color'}</span>
            </p>
          </div>
          <button
            type="button"
            data-testid="print-studio-print-btn"
            onClick={handlePrintNow}
            className="dw-btn dw-btn-leaf min-h-[42px] py-1.5 px-4 text-xs"
          >
            <Pic name="print" size={16} />
            <span>Print / Save as PDF</span>
          </button>
        </div>

        {/* Proportioned Archival Paper Sheet Frame */}
        <div className="rounded-2xl border-2 border-[#2b2a33]/20 bg-[#e5d8bf] p-3 sm:p-5 flex justify-center">
          <div
            className="w-full rounded-lg bg-[#ffffff] shadow-[0_8px_24px_rgba(43,42,51,0.18)] border border-[#2b2a33]/20 overflow-hidden"
            style={{
              maxWidth: config.orientation === 'landscape' ? '720px' : '560px',
            }}
          >
            <iframe
              title="Live Print Studio Preview"
              data-testid="print-studio-preview-frame"
              srcDoc={previewDocHtml}
              sandbox=""
              className="w-full border-0 bg-white block"
              style={{
                height: config.orientation === 'landscape' ? '440px' : '600px',
              }}
            />
          </div>
        </div>

        {statusMessage && (
          <div
            data-testid="print-studio-status"
            className="rounded-xl border-2 border-[#3f9b5f] bg-[#d6f0c2] p-3 text-xs font-bold text-[#2b2a33]"
          >
            {statusMessage}
          </div>
        )}
      </section>

      {/* RIGHT (5 cols): Print Customization Controls */}
      <aside className="lg:col-span-5 min-w-0 dw-dotted-sheet p-4 sm:p-5 space-y-4">
        <div>
          <h3 className="m-0 text-lg font-bold text-[#2b2a33]">Customize Your Print Sheet</h3>
          <p className="m-0 mt-0.5 text-xs text-[#5d5560]">
            Tailor sheet music lessons, practice worksheets, paper dolls, and coloring sheets for AirPrint, Mac, or PDF.
          </p>
        </div>

        {/* Mode Selector */}
        <div>
          <div className="text-xs font-bold text-[#5d5560] mb-1.5">Print Layout</div>
          <div className="grid grid-cols-2 gap-1.5">
            {PRINT_MODES.map(m => (
              <button
                key={m.id}
                type="button"
                data-testid={`print-mode-${m.id}`}
                onClick={() => {
                  audio.playPaperTap(calm);
                  updateConfig({
                    mode: m.id,
                    inkMode: m.id === 'coloring_page' ? 'ink_saver_outline' : config.inkMode,
                  });
                }}
                className={`rounded-xl border-2 p-2 text-left transition-colors ${
                  config.mode === m.id
                    ? 'border-[#2b2a33] bg-[#2b2a33] text-[#fffaf0]'
                    : 'border-[#2b2a33]/15 bg-[#fffaf0] text-[#2b2a33] hover:bg-[#f7f1e1]'
                }`}
              >
                <div className="text-xs font-bold truncate">{m.label}</div>
                <div
                  className={`text-[10px] truncate ${
                    config.mode === m.id ? 'text-[#f7f1e1]/80' : 'text-[#5d5560]'
                  }`}
                >
                  {m.sub}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Source Picker (adapts to selected Print Mode) */}
        <div className="space-y-2">
          {isMusicMode && (
            <label className="block">
              <span className="block text-xs font-bold text-[#5d5560] mb-1">
                Music Lesson or Saved Song
              </span>
              <select
                aria-label="Select music lesson or saved song"
                data-testid="print-music-source"
                value={selectedSongSceneId || selectedLessonId}
                onChange={e => {
                  const val = e.target.value;
                  if (val === '__passed_score__' || savedSongScenes.some(s => s.id === val)) {
                    setSelectedSongSceneId(val);
                  } else {
                    setSelectedSongSceneId('');
                    setSelectedLessonId(val);
                  }
                }}
                className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-xs font-bold text-[#2b2a33]"
              >
                <optgroup label="Progressive Kodály / Orff Lessons (8)">
                  {MUSIC_LESSONS.map(l => (
                    <option key={l.id} value={l.id}>
                      Lesson {l.lessonNumber}: {l.songTitle} ({l.timeSignature})
                    </option>
                  ))}
                </optgroup>
                {(initialScore || savedSongScenes.length > 0) && (
                  <optgroup label="Saved Song Book Scores">
                    {initialScore && (
                      <option value="__passed_score__">{initialScore.title} (Current Song)</option>
                    )}
                    {savedSongScenes.map(sc => (
                      <option key={sc.id} value={sc.id}>
                        {sc.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </label>
          )}

          {isCharacterMode && (
            <label className="block">
              <span className="block text-xs font-bold text-[#5d5560] mb-1">
                Saved Character to Print
              </span>
              <select
                aria-label="Select character to print"
                value={selectedRecipe.name}
                onChange={e => {
                  const found = savedCharacters.find(c => c.name === e.target.value);
                  if (found?.craftRecipe) setSelectedRecipe(found.craftRecipe);
                }}
                className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-xs font-bold text-[#2b2a33]"
              >
                {savedCharacters.map(c => (
                  <option key={c.id} value={c.name}>
                    {c.name} ({c.craftRecipe?.material.replace('_', ' ')})
                  </option>
                ))}
              </select>
            </label>
          )}

          {config.mode === 'storybook_sheet' && (
            <label className="block">
              <span className="block text-xs font-bold text-[#5d5560] mb-1">
                Saved Stationery Book
              </span>
              {savedBookScenes.length > 0 || initialBook ? (
                <select
                  aria-label="Select storybook to print"
                  value={selectedBookSceneId || savedBookScenes[0]?.id || ''}
                  onChange={e => setSelectedBookSceneId(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#2b2a33]/20 bg-[#fffaf0] px-3 py-2 text-xs font-bold text-[#2b2a33]"
                >
                  {initialBook && <option value="__passed_book__">{initialBook.title}</option>}
                  {savedBookScenes.map(sc => (
                    <option key={sc.id} value={sc.id}>
                      {sc.name}
                    </option>
                  ))}
                </select>
              ) : (
                <p className="m-0 text-xs text-[#5d5560]">
                  Save a book in Stationery Books to print custom story pages here.
                </p>
              )}
            </label>
          )}
        </div>

        {/* Paper Size, Orientation & Ink Mode */}
        <div className="grid grid-cols-3 gap-1.5">
          {(['letter', 'a4', 'card_5x7'] as PrintPaperSize[]).map(size => (
            <button
              key={size}
              type="button"
              data-testid={`paper-size-${size}`}
              onClick={() => updateConfig({ paperSize: size })}
              className={`rounded-xl border-2 py-2 px-2 text-center text-xs font-bold ${
                config.paperSize === size
                  ? 'border-[#3d8fd6] bg-[#cfe3f8] text-[#2b2a33]'
                  : 'border-[#2b2a33]/15 bg-[#fffaf0] text-[#2b2a33]'
              }`}
            >
              <div>{PAPER_SPECS[size].label}</div>
              <div className="text-[10px] font-normal text-[#5d5560] tabular-nums">
                {PAPER_SPECS[size].dimensionsLabel}
              </div>
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <div className="flex rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-1 min-w-0">
            {(['portrait', 'landscape'] as const).map(ori => (
              <button
                key={ori}
                type="button"
                onClick={() => updateConfig({ orientation: ori })}
                className={`flex-1 rounded-lg py-1.5 text-xs font-bold capitalize ${
                  config.orientation === ori ? 'bg-[#2b2a33] text-[#fffaf0]' : 'text-[#5d5560]'
                }`}
              >
                {ori}
              </button>
            ))}
          </div>

          <div className="flex rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-1">
            {(
              [
                ['full_color', 'Color'],
                ['ink_saver_outline', 'Ink-Saver'],
              ] as const
            ).map(([mode, label]) => (
              <button
                key={mode}
                type="button"
                data-testid={`ink-mode-${mode}`}
                onClick={() => updateConfig({ inkMode: mode })}
                className={`flex-1 rounded-lg py-1.5 text-xs font-bold ${
                  config.inkMode === mode ? 'bg-[#3f9b5f] text-[#fffaf0]' : 'text-[#5d5560]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Context-Aware Print Helper Toggles */}
        <div className="rounded-xl border border-[#2b2a33]/15 bg-[#fffaf0] p-3 space-y-2 text-xs">
          {isMusicMode ? (
            <>
              <label className="flex items-center justify-between font-bold text-[#2b2a33] cursor-pointer">
                <span>Show Note Letters (C · D · E)</span>
                <input
                  type="checkbox"
                  checked={config.showNoteLetters}
                  onChange={e => updateConfig({ showNoteLetters: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between font-bold text-[#2b2a33] cursor-pointer">
                <span>Show Kodály Solfège (Do · Re · Mi)</span>
                <input
                  type="checkbox"
                  checked={config.showSolfege}
                  onChange={e => updateConfig({ showSolfege: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between font-bold text-[#2b2a33] cursor-pointer">
                <span>Show Rhythm Syllables (Ta / Ti-ti)</span>
                <input
                  type="checkbox"
                  checked={config.showRhythmSyllables}
                  onChange={e => updateConfig({ showRhythmSyllables: e.target.checked })}
                />
              </label>
              <label className="flex items-center justify-between font-bold text-[#2b2a33] cursor-pointer">
                <span>Show Piano Finger Numbers &amp; Key Strip</span>
                <input
                  type="checkbox"
                  checked={config.showPianoGuide}
                  onChange={e =>
                    updateConfig({
                      showPianoGuide: e.target.checked,
                      showFingerNumbers: e.target.checked,
                    })
                  }
                />
              </label>
            </>
          ) : (
            <>
              <label className="flex items-center justify-between font-bold text-[#2b2a33] cursor-pointer">
                <span>Dashed Scissor Cut Guidelines</span>
                <input
                  type="checkbox"
                  checked={config.showCutLines}
                  onChange={e => updateConfig({ showCutLines: e.target.checked })}
                />
              </label>
              {config.mode === 'paper_doll' && (
                <label className="flex items-center justify-between font-bold text-[#2b2a33] cursor-pointer">
                  <span>Include Swappable Wardrobe Cutouts</span>
                  <input
                    type="checkbox"
                    checked={config.includeWardrobeSet}
                    onChange={e => updateConfig({ includeWardrobeSet: e.target.checked })}
                  />
                </label>
              )}
              {isCharacterMode && (
                <label className="flex items-center justify-between font-bold text-[#2b2a33] cursor-pointer">
                  <span>Print 2 Copies Side-by-Side</span>
                  <input
                    type="checkbox"
                    checked={config.copiesPerPage === 2}
                    onChange={e => updateConfig({ copiesPerPage: e.target.checked ? 2 : 1 })}
                  />
                </label>
              )}
            </>
          )}
        </div>

        {/* Nameplate Customization */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <label className="block">
            <span className="block text-[11px] font-bold text-[#5d5560] mb-1">Custom Sheet Title</span>
            <input
              type="text"
              placeholder="Auto title"
              value={config.customHeaderTitle}
              maxLength={48}
              onChange={e => updateConfig({ customHeaderTitle: e.target.value })}
              className="w-full rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] px-2.5 py-1.5 text-xs font-bold text-[#2b2a33]"
            />
          </label>
          <label className="block">
            <span className="block text-[11px] font-bold text-[#5d5560] mb-1">Maker / Student Name</span>
            <input
              type="text"
              placeholder="Leave blank to write"
              value={config.studentName}
              maxLength={32}
              onChange={e => updateConfig({ studentName: e.target.value })}
              className="w-full rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] px-2.5 py-1.5 text-xs font-bold text-[#2b2a33]"
            />
          </label>
        </div>

        {/* Secondary Export Actions (Offline HTML + High-Res PNG) */}
        <div className="pt-2 border-t border-[#2b2a33]/15 space-y-2">
          <button
            type="button"
            data-testid="print-studio-download-html"
            onClick={handleDownloadHtml}
            className="dw-btn dw-btn-sky w-full py-2 text-xs"
          >
            <Pic name="export" size={15} />
            <span>Download Print-Ready HTML (.html)</span>
          </button>

          {config.mode !== 'storybook_sheet' && (
            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="PNG resolution"
                value={pngScale}
                onChange={e => setPngScale(Number(e.target.value) as 512 | 1024 | 2048)}
                className="rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] px-2.5 py-2 text-xs font-bold text-[#2b2a33] tabular-nums"
              >
                <option value={512}>1× (512px)</option>
                <option value={1024}>2× (1024px)</option>
                <option value={2048}>4× (2048px)</option>
              </select>
              <button
                type="button"
                data-testid="print-studio-download-png"
                disabled={busyPng}
                onClick={() => void handleDownloadHighResPng()}
                className="dw-btn dw-btn-sun flex-1 py-2 text-xs"
              >
                <span>{busyPng ? 'Rendering PNG...' : 'Download High-Res PNG'}</span>
              </button>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
