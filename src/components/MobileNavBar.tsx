import React, { useState } from 'react';
import {
  MOBILE_BOTTOM_TABS,
  MOBILE_TIER_DETAILS,
  getMobileTabForRoute,
  getRoomsByTier,
  type MobileTierId,
} from '../core/mobileTiers';
import { audio } from '../core/music';
import { Pic } from '../data/icons';
import type { AppRoute, RouteName } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface MobileNavBarProps {
  activeRoute: RouteName;
  calm: boolean;
  voiceOpen: boolean;
  forcedMobile: boolean;
  onNavigate: (route: AppRoute) => void;
  onToggleVoice: () => void;
  onOpenAppearance: () => void;
  onToggleCalm: () => void;
  onExitPreview?: () => void;
}

const TIER_ORDER: MobileTierId[] = ['tier1_core', 'tier2_lite', 'tier3_pro'];

export function MobileNavBar({
  activeRoute,
  calm,
  voiceOpen,
  forcedMobile,
  onNavigate,
  onToggleVoice,
  onOpenAppearance,
  onToggleCalm,
  onExitPreview,
}: MobileNavBarProps) {
  const [roomsOpen, setRoomsOpen] = useState(false);
  const activeTab = getMobileTabForRoute(activeRoute);

  function go(route: RouteName) {
    audio.playPaperTap(calm);
    setRoomsOpen(false);
    onNavigate({ name: route });
  }

  return (
    <>
      {/* Expandable Segmented All-Rooms Bottom Sheet */}
      {roomsOpen && (
        <div
          className="fixed inset-0 z-[55] flex flex-col justify-end bg-[#2b2a33]/50 no-print"
          role="dialog"
          aria-modal="true"
          aria-label="All Doodlewood Studio Rooms"
          data-testid="mobile-rooms-sheet"
          onClick={() => setRoomsOpen(false)}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="mx-auto w-full max-w-[520px] max-h-[80vh] overflow-y-auto rounded-t-3xl border-t-3 border-x-2 border-[#2b2a33]/25 bg-[#f7f1e1] px-4 pt-3 pb-24 shadow-[0_-8px_24px_rgba(58,36,14,0.3)] space-y-5"
          >
            <div className="mx-auto h-1.5 w-12 rounded-full bg-[#2b2a33]/20" aria-hidden="true" />

            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="m-0 text-lg font-bold text-[#2b2a33]">Studio Rooms by Mode</h2>
                <p className="m-0 text-xs text-[#5d5560]">
                  Organized for phone crafting, touch-lite benches, and big-canvas tools.
                </p>
              </div>
              <button
                type="button"
                data-testid="close-mobile-rooms"
                onClick={() => setRoomsOpen(false)}
                className="dw-btn min-h-[36px] py-1 px-3 text-xs"
              >
                Done
              </button>
            </div>

            {/* Quick Studio Controls + PWA Install */}
            <div className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-2.5">
              <button
                type="button"
                onClick={() => {
                  setRoomsOpen(false);
                  onOpenAppearance();
                }}
                className="dw-btn min-h-[38px] py-1 px-2.5 text-xs"
              >
                <Pic name="palette" size={16} />
                <span>Desk &amp; Fonts</span>
              </button>
              <button
                type="button"
                onClick={onToggleCalm}
                className={`dw-btn min-h-[38px] py-1 px-2.5 text-xs ${calm ? 'dw-btn-plum' : ''}`}
              >
                <Pic name="calm" size={16} />
                <span>{calm ? 'Calm On' : 'Calm'}</span>
              </button>
              <PWAInstallButton
                compact
                showGuideFallback
                onOpenDeviceSetup={() => {
                  setRoomsOpen(false);
                  onNavigate({ name: 'export', param: 'devices' });
                }}
              />
              {forcedMobile && onExitPreview && (
                <button
                  type="button"
                  data-testid="exit-mobile-preview"
                  onClick={() => {
                    setRoomsOpen(false);
                    onExitPreview();
                  }}
                  className="dw-btn dw-btn-sun min-h-[38px] py-1 px-2.5 text-xs"
                >
                  Desktop View
                </button>
              )}
            </div>

            {/* Segmented Tiers 1, 2, and 3 */}
            {TIER_ORDER.map(tierId => {
              const meta = MOBILE_TIER_DETAILS[tierId];
              const rooms = getRoomsByTier(tierId);
              return (
                <section key={tierId} data-testid={`mobile-tier-${tierId}`} className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="m-0 text-sm font-bold text-[#2b2a33]">{meta.title}</h3>
                      <p className="m-0 text-[11px] text-[#5d5560]">{meta.subtitle}</p>
                    </div>
                    <span
                      style={{ backgroundColor: meta.accent }}
                      className="shrink-0 rounded-md border border-[#2b2a33]/20 px-2 py-0.5 text-[10px] font-bold text-[#2b2a33]"
                    >
                      {meta.badge}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {rooms.map(room => (
                      <button
                        key={room.route}
                        type="button"
                        data-testid={`mobile-room-${room.route}`}
                        onClick={() => go(room.route)}
                        style={{ backgroundColor: room.accent }}
                        className={`rounded-xl border-2 p-2.5 text-left transition-transform active:scale-95 flex items-start gap-2 ${
                          activeRoute === room.route
                            ? 'border-[#2b2a33] ring-2 ring-[#3f9b5f]/40'
                            : 'border-[#2b2a33]/18'
                        }`}
                      >
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#fffaf0] border border-[#2b2a33]/18">
                          <Pic name={room.icon} size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-xs font-bold text-[#2b2a33] truncate">
                            {room.shortLabel}
                          </span>
                          <span className="block text-[10px] text-[#5d5560] leading-tight line-clamp-2 mt-0.5">
                            {room.tagline}
                          </span>
                        </span>
                      </button>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* Fixed Thumb-Friendly Mobile Bottom Tab Bar */}
      <nav
        aria-label="Mobile studio navigation"
        data-testid="mobile-nav-bar"
        className="fixed bottom-0 inset-x-0 z-[50] border-t-3 border-[#2b2a33]/25 bg-[#f7f1e1]/97 backdrop-blur-sm shadow-[0_-4px_16px_rgba(58,36,14,0.22)] pb-[env(safe-area-inset-bottom)] no-print"
      >
        <div className="mx-auto max-w-[520px] grid grid-cols-6 gap-0.5 px-1.5 py-1.5">
          {MOBILE_BOTTOM_TABS.slice(0, 4).map(tab => {
            const isActive = !roomsOpen && !voiceOpen && activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-testid={`mobile-tab-${tab.id}`}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => {
                  if (tab.route) go(tab.route);
                }}
                className={`flex flex-col items-center justify-center rounded-xl py-1.5 px-1 min-h-[50px] border-2 transition-colors ${
                  isActive
                    ? 'border-[#2b2a33]/30 bg-[#ffe9c4] text-[#2b2a33]'
                    : 'border-transparent bg-transparent text-[#5d5560]'
                }`}
              >
                <Pic name={tab.icon} size={20} />
                <span className="mt-0.5 text-[10px] font-bold leading-none">{tab.label}</span>
              </button>
            );
          })}

          {/* One-Tap Voice & Natural-Language Sheet Toggle */}
          <button
            type="button"
            data-testid="mobile-voice-toggle"
            aria-pressed={voiceOpen}
            onClick={() => {
              audio.playPaperTap(calm);
              setRoomsOpen(false);
              onToggleVoice();
            }}
            className={`flex flex-col items-center justify-center rounded-xl py-1.5 px-1 min-h-[50px] border-2 transition-colors ${
              voiceOpen
                ? 'border-[#256199] bg-[#3d8fd6] text-[#fffaf0]'
                : 'border-transparent bg-transparent text-[#5d5560]'
            }`}
          >
            <Pic name="mic" size={20} />
            <span className="mt-0.5 text-[10px] font-bold leading-none">Voice</span>
          </button>

          {/* All Studio Rooms Bottom Sheet Toggle */}
          <button
            type="button"
            data-testid="mobile-tab-more"
            aria-expanded={roomsOpen}
            onClick={() => {
              audio.playPaperTap(calm);
              if (voiceOpen) onToggleVoice();
              setRoomsOpen(prev => !prev);
            }}
            className={`flex flex-col items-center justify-center rounded-xl py-1.5 px-1 min-h-[50px] border-2 transition-colors ${
              roomsOpen || activeTab === 'more'
                ? 'border-[#2b2a33]/30 bg-[#d6f0c2] text-[#2b2a33]'
                : 'border-transparent bg-transparent text-[#5d5560]'
            }`}
          >
            <Pic name="compass" size={20} />
            <span className="mt-0.5 text-[10px] font-bold leading-none">Rooms</span>
          </button>
        </div>
      </nav>
    </>
  );
}
