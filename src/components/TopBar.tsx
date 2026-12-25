import React from 'react';
import { Pic } from '../data/icons';
import type { IconName } from '../data/icons';

interface TopBarProps {
  title: string;
  icon: IconName;
  calm: boolean;
  onToggleCalm: () => void;
  onHome: () => void;
  rightSlot?: React.ReactNode;
}

export function TopBar({ title, icon, calm, onToggleCalm, onHome, rightSlot }: TopBarProps) {
  return (
    <header className="no-print mb-4 sm:mb-5 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onHome}
          className="dw-btn shrink-0 px-3 sm:px-4"
          aria-label="Back to Home desk"
        >
          <Pic name="home" size={20} />
          <span className="hidden sm:inline">Home</span>
        </button>
        <div className="flex items-center gap-2 rounded-xl bg-[#fffaf0] px-3 sm:px-4 py-2 border-2 border-[#2b2a33]/15 shadow-[2px_3px_0_rgba(74,48,22,0.3)] min-w-0">
          <Pic name={icon} size={22} className="shrink-0" />
          <h1 className="m-0 text-base sm:text-xl font-bold tracking-tight text-[#2b2a33] truncate">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        {rightSlot}
        <button
          type="button"
          data-testid="calm"
          aria-pressed={calm}
          onClick={onToggleCalm}
          className={`dw-btn px-3 sm:px-4 ${calm ? 'dw-btn-plum' : ''}`}
        >
          <Pic name="calm" size={18} />
          <span>{calm ? 'Calm on' : 'Calm'}</span>
        </button>
      </div>
    </header>
  );
}
