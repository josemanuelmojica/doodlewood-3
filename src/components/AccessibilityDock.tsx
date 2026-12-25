import React, { useMemo, useRef, useState } from 'react';
import { parseLocalNaturalLanguage, type StudioAction } from '../core/nlRouter';
import { Pic } from '../data/icons';
import type { RouteName, StudioPreferences } from '../types';

interface AccessibilityDockProps {
  activeRoute: RouteName;
  prefs: StudioPreferences;
  isMobileMode?: boolean;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
  onUpdatePrefs: (patch: Partial<StudioPreferences>) => void;
  onExecuteActions: (actions: StudioAction[]) => void;
  onSpeak: (text: string) => void;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export function AccessibilityDock({
  activeRoute,
  prefs,
  isMobileMode = false,
  mobileOpen = false,
  onCloseMobile,
  onUpdatePrefs,
  onExecuteActions,
  onSpeak,
}: AccessibilityDockProps) {
  const [input, setInput] = useState('');
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState<string | null>(null);
  const [minimized, setMinimized] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const suggestions = useMemo(() => {
    if (activeRoute === 'diorama' || activeRoute === 'stage') {
      return [
        'Add mountains and water',
        'Add origami boat and felt tree',
        'Open Lantern Village diorama',
        'Turn up stage breeze',
        'Use Hand-Lettered Sketchbook font',
      ];
    }
    if (activeRoute === 'craftbox') {
      return [
        'Snip the googly eye',
        'Glue everything back',
        'Make a corrugated cardboard bot with googly eyes',
        'Make a glitter fox with a crown',
        'Export animated GIF',
      ];
    }
    if (activeRoute === 'books') {
      return [
        'Open Pressed-Flower Letterpress',
        'Open Starlight Indigo Scrapbook',
        'Use Heirloom Letterpress font',
        'Export playable HTML show',
      ];
    }
    if (activeRoute === 'export') {
      return [
        'Animate woodland hop',
        'Animate paper flutter',
        'Export animated GIF',
        'Export printable craft sheet',
      ];
    }
    return [
      'Open Diorama Studio',
      'Add mountains and water',
      'Make a felt frog with googly eyes',
      'Use Hand-Lettered Sketchbook font',
      'Switch background to Sage Cutting Mat',
      'Open Craft Adventure',
    ];
  }, [activeRoute]);

  async function submitCommand(rawText: string) {
    const command = rawText.trim();
    if (!command) return;
    setInput('');

    // 1. Try instant local deterministic command router first (zero latency, offline-safe)
    const local = parseLocalNaturalLanguage(command);
    if (local.matched) {
      onExecuteActions(local.actions);
      setReply(local.reply);
      onSpeak(local.reply);
      return;
    }

    // 2. For open-ended phrasing, call local studio command endpoint (supports offline parser + optional local LLM)
    setBusy(true);
    try {
      const res = await fetch('/api/nl/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command, activeRoute }),
      });
      if (!res.ok) {
        const msg =
          'Offline studio mode: try built-in commands like "Make a felt frog", "Open Diorama Studio", "Switch to Birch desk", "Fold a fox", or "Open Music Room".';
        setReply(msg);
        onSpeak(msg);
        return;
      }
      const data = (await res.json()) as {
        actions?: StudioAction[];
        reply?: string;
        error?: string;
      };
      if (Array.isArray(data.actions) && data.actions.length > 0) {
        onExecuteActions(data.actions);
      }
      const msg = data.reply || 'Done! Updated the studio.';
      setReply(msg);
      onSpeak(msg);
    } catch {
      const msg =
        'Offline studio mode: built-in commands like "Make a felt frog", "Switch to Birch desk", or "Open Books" work anytime.';
      setReply(msg);
      onSpeak(msg);
    } finally {
      setBusy(false);
    }
  }

  function toggleVoiceMic() {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setReply('Voice dictation is not available in this browser. Type a command or use One-Tap Suggestions.');
      return;
    }
    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }
    const rec = new SpeechRec();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = event => {
      const transcript = event.results?.[0]?.[0]?.transcript ?? '';
      if (transcript) {
        void submitCommand(transcript);
      }
    };
    rec.onerror = () => {
      setListening(false);
      setReply('Could not hear microphone input. Try typing or tapping a suggestion.');
    };
    rec.onend = () => setListening(false);
    recognitionRef.current = rec;
    setListening(true);
    rec.start();
  }

  if (isMobileMode && !mobileOpen) {
    return null;
  }

  if (!isMobileMode && minimized) {
    return (
      <div className="fixed bottom-3 right-3 z-40 no-print">
        <button
          type="button"
          data-testid="nl-expand"
          onClick={() => setMinimized(false)}
          className="dw-btn dw-btn-sky text-xs py-2 px-3.5"
        >
          <Pic name="mic" size={16} />
          <span>Voice &amp; Command Bar</span>
        </button>
      </div>
    );
  }

  return (
    <aside
      aria-label="Natural-language accessibility controller"
      data-testid="accessibility-dock"
      className={
        isMobileMode
          ? 'fixed bottom-[68px] inset-x-0 z-[52] mx-auto max-w-[520px] rounded-t-2xl border-t-3 border-x-2 border-[#2b2a33]/25 bg-[#f7f1e1]/98 backdrop-blur-sm shadow-[0_-6px_22px_rgba(58,36,14,0.28)] no-print'
          : 'fixed bottom-0 inset-x-0 z-40 border-t-3 border-[#2b2a33]/25 bg-[#f7f1e1]/96 backdrop-blur-sm shadow-[0_-4px_16px_rgba(58,36,14,0.22)] no-print'
      }
    >
      <div className="mx-auto max-w-[1200px] px-2.5 sm:px-5 py-2">
        {isMobileMode && (
          <div className="mb-2 flex items-center justify-between gap-2 border-b border-dashed border-[#2b2a33]/18 pb-1.5">
            <span className="text-xs font-bold text-[#2b2a33]">Voice &amp; One-Tap Commands</span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                data-testid="nl-readback-toggle"
                aria-pressed={prefs.voiceReadback}
                onClick={() => onUpdatePrefs({ voiceReadback: !prefs.voiceReadback })}
                className={`rounded-lg border px-2 py-0.5 text-[11px] font-bold ${
                  prefs.voiceReadback
                    ? 'border-[#5f3a8e] bg-[#8a5fbf] text-[#fffaf0]'
                    : 'border-[#2b2a33]/20 bg-[#fffaf0] text-[#2b2a33]'
                }`}
              >
                Read: {prefs.voiceReadback ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                data-testid="nl-mobile-close"
                onClick={() => onCloseMobile?.()}
                className="rounded-lg border border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-0.5 text-[11px] font-bold text-[#5d5560]"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Toggleable One-Tap Suggestion Chips */}
        {prefs.showOneTapChips && (
          <div
            data-testid="nl-suggestion-chips"
            className="mb-1.5 flex items-center gap-1.5 overflow-x-auto pb-0.5"
          >
            {suggestions.map(s => (
              <button
                key={s}
                type="button"
                onClick={() => void submitCommand(s)}
                className="shrink-0 rounded-lg border-2 border-[#2b2a33]/18 bg-[#fffaf0] px-2.5 py-1 text-[11px] sm:text-xs font-bold text-[#2b2a33] hover:bg-[#ffe9c4] transition-colors"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Primary Natural-Language Input + Voice + Read-Back + One-Tap Toggle */}
        <form
          onSubmit={e => {
            e.preventDefault();
            void submitCommand(input);
          }}
          className="flex flex-nowrap items-center gap-1.5 sm:gap-2"
        >
          <button
            type="button"
            data-testid="nl-mic"
            onClick={toggleVoiceMic}
            title="Speak a command"
            aria-label={listening ? 'Stop listening' : 'Speak a command'}
            className={`dw-btn min-h-[38px] py-1 px-2.5 text-xs shrink-0 ${
              listening ? 'dw-btn-berry' : 'dw-btn-sky'
            }`}
          >
            <Pic name="mic" size={16} />
            <span className="hidden sm:inline">{listening ? 'Listening...' : 'Speak'}</span>
          </button>

          <input
            type="text"
            data-testid="nl-input"
            aria-label="Type or speak a studio command"
            placeholder='Tell Doodlewood what to do... e.g. "Make a felt frog"'
            value={input}
            onChange={e => setInput(e.target.value)}
            className="min-w-0 flex-1 rounded-xl border-2 border-[#2b2a33]/22 bg-[#fffaf0] px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-medium text-[#2b2a33]"
          />

          <button
            type="submit"
            data-testid="nl-submit"
            disabled={busy}
            className="dw-btn dw-btn-leaf min-h-[38px] py-1 px-2.5 sm:px-3.5 text-xs shrink-0"
          >
            {busy ? '...' : 'Run'}
          </button>

          <button
            type="button"
            data-testid="nl-chips-toggle"
            aria-pressed={prefs.showOneTapChips}
            onClick={() => onUpdatePrefs({ showOneTapChips: !prefs.showOneTapChips })}
            className={`dw-btn min-h-[38px] py-1 px-2 sm:px-2.5 text-[11px] sm:text-xs shrink-0 ${
              prefs.showOneTapChips ? 'dw-btn-sun' : ''
            }`}
          >
            <span className="sm:hidden">Chips</span>
            <span className="hidden sm:inline">One-Tap: {prefs.showOneTapChips ? 'On' : 'Off'}</span>
          </button>

          {!isMobileMode && (
            <>
              <span className="hidden md:inline-flex shrink-0">
                <button
                  type="button"
                  data-testid="nl-readback-toggle"
                  aria-pressed={prefs.voiceReadback}
                  onClick={() => onUpdatePrefs({ voiceReadback: !prefs.voiceReadback })}
                  className={`dw-btn min-h-[38px] py-1 px-2.5 text-xs ${
                    prefs.voiceReadback ? 'dw-btn-plum' : ''
                  }`}
                >
                  Read Aloud: {prefs.voiceReadback ? 'On' : 'Off'}
                </button>
              </span>

              <button
                type="button"
                onClick={() => setMinimized(true)}
                aria-label="Hide command bar"
                className="rounded-lg border border-[#2b2a33]/20 bg-[#fffaf0] px-2 py-1 text-[11px] sm:text-xs font-bold text-[#5d5560] shrink-0"
              >
                Hide
              </button>
            </>
          )}
        </form>

        {reply && (
          <div
            role="status"
            aria-live="polite"
            data-testid="nl-reply"
            className="mt-1.5 text-xs font-bold text-[#286a3f] truncate"
          >
            {reply}
          </div>
        )}
      </div>
    </aside>
  );
}
