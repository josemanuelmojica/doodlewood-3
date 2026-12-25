import React from 'react';
import { audio } from '../core/music';
import { DESK_THEMES, FONT_THEMES } from '../core/textures';
import { Pic } from '../data/icons';
import type { DeskThemeId, FontScaleId, FontThemeId, StudioPreferences } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface AppearanceDrawerProps {
  open: boolean;
  prefs: StudioPreferences;
  calm: boolean;
  forcedMobile?: boolean;
  onToggleForcedMobile?: (next: boolean) => void;
  onClose: () => void;
  onUpdatePrefs: (patch: Partial<StudioPreferences>) => void;
}

export function AppearanceDrawer({
  open,
  prefs,
  calm,
  forcedMobile = false,
  onToggleForcedMobile,
  onClose,
  onUpdatePrefs,
}: AppearanceDrawerProps) {
  if (!open) return null;

  function handleCustomDeskUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdatePrefs({ customDeskUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2b2a33]/55 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Studio Desk and Font Customizer"
      data-testid="appearance-drawer"
    >
      <div className="dw-dotted-sheet w-full max-w-2xl max-h-[86vh] overflow-y-auto p-6 space-y-6">
        <div className="flex items-center justify-between gap-3 border-b-2 border-dashed border-[#2b2a33]/18 pb-3">
          <div className="flex items-center gap-2.5">
            <Pic name="palette" size={26} />
            <div>
              <h2 className="m-0 text-xl font-bold text-[#2b2a33]">
                Studio Desk &amp; Typography
              </h2>
              <p className="m-0 text-xs text-[#5d5560]">
                Swap the craft table surface or change studio fonts and letter size at any time.
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="close-appearance"
            onClick={onClose}
            className="dw-btn min-h-[38px] py-1 px-3 text-sm"
          >
            Done
          </button>
        </div>

        {/* 6 Desk Surface Options + Custom Upload */}
        <section>
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
            <h3 className="m-0 text-base font-bold text-[#2b2a33]">
              Craft Table Background (6 Surfaces)
            </h3>
            <div className="flex items-center gap-2">
              <label className="dw-btn min-h-[34px] py-1 px-2.5 text-xs cursor-pointer">
                <span>Upload Custom Backdrop</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleCustomDeskUpload}
                  className="hidden"
                />
              </label>
              {prefs.customDeskUrl && (
                <button
                  type="button"
                  onClick={() => onUpdatePrefs({ customDeskUrl: null })}
                  className="dw-btn min-h-[34px] py-1 px-2.5 text-xs"
                >
                  Clear Custom
                </button>
              )}
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {DESK_THEMES.map(desk => (
              <button
                key={desk.id}
                type="button"
                data-testid={`desk-opt-${desk.id}`}
                onClick={() => {
                  audio.playPaperTap(calm);
                  onUpdatePrefs({ deskTheme: desk.id as DeskThemeId, customDeskUrl: null });
                }}
                className={`rounded-xl border-2 p-3 text-left bg-[#fffaf0] transition-transform hover:-translate-y-0.5 ${
                  prefs.deskTheme === desk.id && !prefs.customDeskUrl
                    ? 'border-[#3f9b5f] ring-2 ring-[#3f9b5f]/40'
                    : 'border-[#2b2a33]/18'
                }`}
              >
                <div
                  className="h-9 w-full rounded-lg border border-[#2b2a33]/25 mb-2"
                  style={{
                    background: `linear-gradient(135deg, ${desk.previewColor}, ${desk.accentColor})`,
                  }}
                />
                <div className="text-xs font-bold text-[#2b2a33]">{desk.label}</div>
                <div className="text-[11px] text-[#5d5560] mt-0.5 leading-snug">
                  {desk.description}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 6 Artisanal Web-Font Pairings */}
        <section>
          <h3 className="m-0 mb-2.5 text-base font-bold text-[#2b2a33]">
            Artisanal Web Fonts (6 Pairings)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {FONT_THEMES.map(f => (
              <button
                key={f.id}
                type="button"
                data-testid={`font-opt-${f.id}`}
                onClick={() => {
                  audio.playPaperTap(calm);
                  onUpdatePrefs({ fontTheme: f.id as FontThemeId });
                }}
                className={`rounded-xl border-2 p-3 text-left bg-[#fffaf0] ${
                  prefs.fontTheme === f.id
                    ? 'border-[#3d8fd6] ring-2 ring-[#3d8fd6]/40'
                    : 'border-[#2b2a33]/18'
                }`}
              >
                <div
                  className="text-base font-bold text-[#2b2a33]"
                  style={{ fontFamily: f.headStack }}
                >
                  {f.label}
                </div>
                <div
                  className="text-xs text-[#5d5560] mt-1"
                  style={{ fontFamily: f.bodyStack }}
                >
                  {f.sampleLine}
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Accessible Font Scale */}
        <section className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-dashed border-[#2b2a33]/18">
          <div>
            <div className="text-sm font-bold text-[#2b2a33]">Text Size</div>
            <div className="text-xs text-[#5d5560]">
              Increase letter size across all labels, books, and instructions.
            </div>
          </div>
          <div className="flex items-center gap-2">
            {(
              [
                ['normal', 'Standard'],
                ['large', 'Large'],
                ['xl', 'Extra Large'],
              ] as [FontScaleId, string][]
            ).map(([scale, label]) => (
              <button
                key={scale}
                type="button"
                onClick={() => onUpdatePrefs({ fontScale: scale })}
                className={`dw-btn min-h-[38px] py-1 px-3 text-xs ${
                  prefs.fontScale === scale ? 'dw-btn-sky' : ''
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Mobile Mode Preview & Installable App */}
        <section className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-dashed border-[#2b2a33]/18">
          <div>
            <div className="text-sm font-bold text-[#2b2a33]">Mobile Mode &amp; Offline App</div>
            <div className="text-xs text-[#5d5560]">
              Preview the phone bottom-sheet layout on any screen or install Doodlewood offline.
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onToggleForcedMobile && (
              <button
                type="button"
                data-testid="toggle-mobile-preview"
                aria-pressed={forcedMobile}
                onClick={() => {
                  audio.playPaperTap(calm);
                  onToggleForcedMobile(!forcedMobile);
                }}
                className={`dw-btn min-h-[38px] py-1 px-3 text-xs ${
                  forcedMobile ? 'dw-btn-sun' : ''
                }`}
              >
                {forcedMobile ? 'Phone Preview: On' : 'Phone Layout Preview'}
              </button>
            )}
            <PWAInstallButton compact showGuideFallback />
          </div>
        </section>
      </div>
    </div>
  );
}
