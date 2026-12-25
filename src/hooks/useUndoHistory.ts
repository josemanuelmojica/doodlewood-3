import { useCallback, useEffect, useState } from 'react';
import {
  canRedo,
  canUndo,
  createHistory,
  pushHistory,
  redoHistory,
  resetHistory,
  undoHistory,
  type HistoryState,
} from '../core/history';

export interface UndoHistoryHandle<T> {
  state: T;
  setWithHistory: (updater: T | ((prev: T) => T)) => void;
  setSilent: (updater: T | ((prev: T) => T)) => void;
  reset: (next: T) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

/**
 * React hook wrapping pure bounded Undo/Redo history with silent updates
 * (for live physics ticks or drag previews) and Cmd/Ctrl+Z keyboard shortcuts.
 */
export function useUndoHistory<T>(
  initial: T | (() => T),
  options?: { maxDepth?: number; bindKeyboard?: boolean }
): UndoHistoryHandle<T> {
  const maxDepth = options?.maxDepth ?? 30;
  const bindKeyboard = options?.bindKeyboard ?? true;

  const [history, setHistory] = useState<HistoryState<T>>(() =>
    createHistory(typeof initial === 'function' ? (initial as () => T)() : initial, maxDepth)
  );

  const setWithHistory = useCallback((updater: T | ((prev: T) => T)) => {
    setHistory(prev => {
      const next = typeof updater === 'function' ? (updater as (p: T) => T)(prev.present) : updater;
      return pushHistory(prev, next);
    });
  }, []);

  const setSilent = useCallback((updater: T | ((prev: T) => T)) => {
    setHistory(prev => {
      const next = typeof updater === 'function' ? (updater as (p: T) => T)(prev.present) : updater;
      if (Object.is(next, prev.present)) return prev;
      return { ...prev, present: next };
    });
  }, []);

  const reset = useCallback(
    (next: T) => {
      setHistory(resetHistory(next, maxDepth));
    },
    [maxDepth]
  );

  const undo = useCallback(() => {
    setHistory(prev => undoHistory(prev));
  }, []);

  const redo = useCallback(() => {
    setHistory(prev => redoHistory(prev));
  }, []);

  useEffect(() => {
    if (!bindKeyboard || typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!(e.metaKey || e.ctrlKey)) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        setHistory(prev => undoHistory(prev));
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault();
        setHistory(prev => redoHistory(prev));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bindKeyboard]);

  return {
    state: history.present,
    setWithHistory,
    setSilent,
    reset,
    undo,
    redo,
    canUndo: canUndo(history),
    canRedo: canRedo(history),
  };
}
