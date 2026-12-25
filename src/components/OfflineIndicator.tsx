import React from 'react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      data-testid="offline-indicator"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[65] rounded-xl border-2 border-[#b47d19] bg-[#fff3b8] px-4 py-1.5 text-xs font-bold text-[#2b2a33] shadow-[2px_4px_0_rgba(58,36,14,0.35)] no-print"
    >
      Offline craft mode: saved shelf, local commands, and craft tools still work.
    </div>
  );
}
