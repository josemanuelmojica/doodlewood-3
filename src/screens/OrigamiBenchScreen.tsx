import React, { useMemo, useState } from 'react';
import { TopBar } from '../components/TopBar';
import { audio } from '../core/music';
import {
  ORIGAMI_MODELS,
  ORIGAMI_PAPERS,
  buildPrintableOrigamiPatternHtml,
  getOrigamiModel,
  getOrigamiPaper,
  origamiToDataUri,
} from '../core/origamiEngine';
import { Pic } from '../data/icons';
import { makeHexId } from '../storage';
import type { Creation, DioramaPropKind, OrigamiModelId, OrigamiPaperId } from '../types';

interface OrigamiBenchScreenProps {
  initialModelId?: OrigamiModelId;
  activeProfileId?: string;
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  onSaveCreation: (creation: Creation) => void;
  onSendToDiorama: (propKind: DioramaPropKind, color: string, label: string) => void;
  onOrigamiCompleted?: () => void;
  onAnnounce?: (text: string) => void;
}

export function OrigamiBenchScreen({
  initialModelId,
  activeProfileId,
  calm,
  onToggleCalm,
  onHome,
  onSaveCreation,
  onSendToDiorama,
  onOrigamiCompleted,
  onAnnounce,
}: OrigamiBenchScreenProps) {
  const [modelId, setModelId] = useState<OrigamiModelId>(initialModelId ?? 'boat');
  const [paperId, setPaperId] = useState<OrigamiPaperId>('washi_teal');
  const [stepIndex, setStepIndex] = useState(0);
  const [creaseAnim, setCreaseAnim] = useState(false);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const model = useMemo(() => getOrigamiModel(modelId), [modelId]);
  const paper = useMemo(() => getOrigamiPaper(paperId), [paperId]);
  const step = model.steps[stepIndex] ?? model.steps[0];
  const isFinished = stepIndex === model.steps.length - 1;

  const previewUri = useMemo(
    () => origamiToDataUri(modelId, paperId, stepIndex),
    [modelId, paperId, stepIndex]
  );

  function goToStep(next: number) {
    const clamped = Math.max(0, Math.min(model.steps.length - 1, next));
    if (clamped === stepIndex) return;
    audio.playPaperTap(calm);
    if (!calm) {
      setCreaseAnim(true);
      window.setTimeout(() => setCreaseAnim(false), 220);
    }
    setStepIndex(clamped);
    setStatusNote(null);
    if (clamped === model.steps.length - 1) {
      onOrigamiCompleted?.();
      onAnnounce?.(`Finished folding ${model.title}!`);
    }
  }

  function handleSelectModel(nextModel: OrigamiModelId) {
    audio.playPaperTap(calm);
    setModelId(nextModel);
    setStepIndex(0);
    setStatusNote(null);
  }

  function handleSaveToShelf() {
    audio.playPaperTap(calm);
    const finalUri = origamiToDataUri(modelId, paperId, model.steps.length - 1);
    const creation: Creation = {
      id: makeHexId(),
      name: `${model.title}`,
      kind: 'critter',
      status: 'ready',
      thumb_url: finalUri,
      cutout_url: finalUri,
      size: [320, 320],
      accent: paper.frontHex,
      ownerProfileId: activeProfileId,
      rig: {
        eyes: [
          { x: 132, y: 150, r: 9 },
          { x: 188, y: 150, r: 9 },
        ],
        ground: { x: 160, y: 268 },
        center: { x: 160, y: 160 },
      },
      sketch: {
        v: 1,
        w: 320,
        h: 320,
        strokes: [],
      },
    };
    onSaveCreation(creation);
    onOrigamiCompleted?.();
    setStatusNote(`Saved ${model.title} to your Wooden Shelf!`);
    onAnnounce?.(`Saved ${model.title} to your wooden shelf.`);
  }

  function handleFloatInDiorama() {
    audio.playPaperTap(calm);
    onOrigamiCompleted?.();
    onSendToDiorama(model.dioramaPropKind, paper.frontHex, `${model.title} (${paper.label})`);
  }

  function handleDownloadPattern() {
    audio.playPaperTap(calm);
    const html = buildPrintableOrigamiPatternHtml(modelId, paperId);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `doodlewood-origami-${modelId}.html`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setStatusNote(`Downloaded printable folding sheet for ${model.title}.`);
  }

  return (
    <main className="dw-desk-shell" data-testid="origami-bench-screen">
      <TopBar
        title="Origami Fold Bench"
        icon="origami"
        calm={calm}
        onToggleCalm={onToggleCalm}
        onHome={onHome}
        rightSlot={
          <button
            type="button"
            data-testid="origami-download-pattern"
            onClick={handleDownloadPattern}
            className="dw-btn text-xs sm:text-sm"
          >
            <Pic name="export" size={16} />
            <span>Print Pattern</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Interactive Folding Mat */}
        <section className="lg:col-span-7 dw-dotted-sheet p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-[#7a5210] tabular-nums">
                Step {step.stepNumber} of {model.steps.length} · {model.difficulty} · {paper.label}
              </div>
              <h2 className="m-0 dw-head text-xl sm:text-2xl font-bold text-[#2b2a33]">
                {model.title}: {step.title}
              </h2>
            </div>
            <button
              type="button"
              data-testid="origami-fold-all"
              onClick={() => goToStep(model.steps.length - 1)}
              className="dw-btn text-xs"
            >
              <span>Jump to Final Fold</span>
            </button>
          </div>

          <div
            className="relative rounded-2xl border-2 border-[#2b2a33]/20 overflow-hidden flex items-center justify-center p-6 min-h-[320px] sm:min-h-[370px]"
            style={{
              backgroundColor: '#e5efd9',
              backgroundImage:
                'linear-gradient(rgba(45,95,62,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(45,95,62,0.12) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          >
            <img
              src={previewUri}
              alt={`${model.title} step ${step.stepNumber}: ${step.title}`}
              className="w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] object-contain transition-transform duration-200 select-none"
              style={{
                transform: creaseAnim ? 'scale(0.94) rotate(-3deg)' : 'scale(1) rotate(0deg)',
                filter: 'drop-shadow(0 12px 14px rgba(43,42,51,0.22))',
              }}
            />

            <div className="absolute bottom-3 left-3 right-3 rounded-xl bg-[#fffaf0]/95 border border-[#2b2a33]/15 px-3.5 py-2.5 text-sm font-medium text-[#2b2a33]">
              <span className="font-bold text-[#2d6a4f] uppercase text-xs mr-2">
                {step.foldKind === 'finish' ? 'Finished' : `${step.foldKind} fold`}
              </span>
              <span>{step.instruction}</span>
            </div>
          </div>

          {/* Step progress scrubber + big Fold Next / Unfold controls */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1.5" role="group" aria-label="Origami fold steps">
              {model.steps.map((st, idx) => (
                <button
                  key={st.stepNumber}
                  type="button"
                  data-testid={`origami-step-${idx + 1}`}
                  onClick={() => goToStep(idx)}
                  className={`h-10 w-10 rounded-lg border-2 font-bold text-sm tabular-nums transition-colors ${
                    idx === stepIndex
                      ? 'bg-[#2b2a33] text-[#fffaf0] border-[#2b2a33]'
                      : idx < stepIndex
                        ? 'bg-[#d6f0c2] text-[#1f5032] border-[#3f9b5f]'
                        : 'bg-[#fffaf0] text-[#5d5560] border-[#2b2a33]/20'
                  }`}
                >
                  {st.stepNumber}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                data-testid="origami-prev-step"
                disabled={stepIndex === 0}
                onClick={() => goToStep(stepIndex - 1)}
                className="dw-btn text-sm"
              >
                Unfold Back
              </button>
              <button
                type="button"
                data-testid="origami-next-step"
                disabled={isFinished}
                onClick={() => goToStep(stepIndex + 1)}
                className="dw-btn dw-btn-leaf text-sm"
              >
                {isFinished ? 'Model Folded' : 'Crease Next Fold'}
              </button>
            </div>
          </div>

          {/* Completion actions */}
          <div className="pt-2 border-t border-[#2b2a33]/12 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              data-testid="origami-save-shelf"
              onClick={handleSaveToShelf}
              className="dw-btn dw-btn-sun text-sm"
            >
              <Pic name="save" size={16} />
              <span>Save to Wooden Shelf</span>
            </button>
            <button
              type="button"
              data-testid="origami-send-diorama"
              onClick={handleFloatInDiorama}
              className="dw-btn dw-btn-sky text-sm"
            >
              <Pic name="world" size={16} />
              <span>Place in Diorama Studio</span>
            </button>
          </div>

          {statusNote && (
            <div
              data-testid="origami-status"
              className="rounded-xl border border-[#3f9b5f] bg-[#e9f8df] px-3.5 py-2 text-sm font-bold text-[#1f5032]"
            >
              {statusNote}
            </div>
          )}
        </section>

        {/* RIGHT: Model Picker + Paper Stock Swatches */}
        <aside className="lg:col-span-5 space-y-4">
          <section className="dw-dotted-sheet p-5 space-y-3">
            <h3 className="m-0 dw-head text-lg font-bold text-[#2b2a33]">
              Choose an Origami Model (6)
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {ORIGAMI_MODELS.map(m => {
                const active = m.id === modelId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-testid={`origami-model-${m.id}`}
                    onClick={() => handleSelectModel(m.id)}
                    className={`rounded-xl border-2 p-2.5 text-left transition-colors flex items-center gap-2.5 ${
                      active
                        ? 'bg-[#e9f8df] border-[#3f9b5f]'
                        : 'bg-[#fffaf0] border-[#2b2a33]/15 hover:border-[#2b2a33]/40'
                    }`}
                  >
                    <img
                      src={origamiToDataUri(m.id, paperId, m.steps.length - 1)}
                      alt=""
                      className="h-11 w-11 object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-xs sm:text-sm text-[#2b2a33] leading-tight">{m.title}</div>
                      <div className="text-[11px] text-[#5d5560] mt-0.5">
                        {m.difficulty} · {m.steps.length} folds
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="dw-dotted-sheet p-5 space-y-3">
            <h3 className="m-0 dw-head text-lg font-bold text-[#2b2a33]">
              Square Craft Paper Stock (6)
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {ORIGAMI_PAPERS.map(p => {
                const active = p.id === paperId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    data-testid={`origami-paper-${p.id}`}
                    onClick={() => {
                      audio.playPaperTap(calm);
                      setPaperId(p.id);
                    }}
                    className={`rounded-xl border-2 px-3 py-2.5 text-left flex items-center gap-2.5 transition-colors ${
                      active
                        ? 'bg-[#fff3d6] border-[#c88a2e]'
                        : 'bg-[#fffaf0] border-[#2b2a33]/15 hover:border-[#2b2a33]/35'
                    }`}
                  >
                    <span
                      className="h-7 w-7 rounded-md border border-[#2b2a33]/30 shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${p.frontHex} 0%, ${p.frontHex} 62%, ${p.backHex} 62%)`,
                      }}
                    />
                    <span className="font-bold text-xs text-[#2b2a33] leading-tight">{p.label}</span>
                  </button>
                );
              })}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
