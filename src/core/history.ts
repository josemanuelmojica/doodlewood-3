/**
 * Pure bounded Undo / Redo state engine for Doodlewood studio editors
 * (Diorama Studio, Story Stage, and Stationery Books).
 */

export interface HistoryState<T> {
  past: T[];
  present: T;
  future: T[];
  maxDepth: number;
}

export function createHistory<T>(initial: T, maxDepth = 30): HistoryState<T> {
  return {
    past: [],
    present: initial,
    future: [],
    maxDepth: Math.max(5, maxDepth),
  };
}

export function pushHistory<T>(state: HistoryState<T>, next: T): HistoryState<T> {
  if (Object.is(state.present, next)) return state;
  const past = [...state.past, state.present];
  const trimmed = past.length > state.maxDepth ? past.slice(past.length - state.maxDepth) : past;
  return {
    past: trimmed,
    present: next,
    future: [],
    maxDepth: state.maxDepth,
  };
}

export function undoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (state.past.length === 0) return state;
  const previous = state.past[state.past.length - 1];
  return {
    past: state.past.slice(0, -1),
    present: previous,
    future: [state.present, ...state.future].slice(0, state.maxDepth),
    maxDepth: state.maxDepth,
  };
}

export function redoHistory<T>(state: HistoryState<T>): HistoryState<T> {
  if (state.future.length === 0) return state;
  const next = state.future[0];
  return {
    past: [...state.past, state.present].slice(-state.maxDepth),
    present: next,
    future: state.future.slice(1),
    maxDepth: state.maxDepth,
  };
}

export function resetHistory<T>(initial: T, maxDepth = 30): HistoryState<T> {
  return createHistory(initial, maxDepth);
}

export function canUndo<T>(state: HistoryState<T>): boolean {
  return state.past.length > 0;
}

export function canRedo<T>(state: HistoryState<T>): boolean {
  return state.future.length > 0;
}
