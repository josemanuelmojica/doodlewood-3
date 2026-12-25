import React, { useEffect, useState } from 'react';
import { deleteMediaRecord, listMediaRecords, saveMediaRecord } from '../core/mediaVault';
import { audio } from '../core/music';
import { Pic } from '../data/icons';
import type { MediaBlobRecord } from '../types';

interface ScreeningRoomModalProps {
  open: boolean;
  calm: boolean;
  onClose: () => void;
  onOpenStoryStage?: () => void;
}

export function ScreeningRoomModal({
  open,
  calm,
  onClose,
  onOpenStoryStage,
}: ScreeningRoomModalProps) {
  const [movies, setMovies] = useState<MediaBlobRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    setLoading(true);
    listMediaRecords('story_video')
      .then(list => {
        if (cancelled) return;
        const sorted = [...list].sort((a, b) => b.createdAt - a.createdAt);
        setMovies(sorted);
        setActiveId(prev => (prev && sorted.some(m => m.id === prev) ? prev : sorted[0]?.id ?? null));
      })
      .catch(() => {
        if (!cancelled) setMovies([]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open]);

  if (!open) return null;

  const activeMovie = movies.find(m => m.id === activeId) ?? movies[0] ?? null;

  function formatDuration(ms?: number): string {
    if (!ms || ms <= 0) return 'Short reel';
    const sec = Math.max(1, Math.round(ms / 1000));
    return `${sec}s`;
  }

  function downloadMovie(movie: MediaBlobRecord) {
    audio.playPaperTap(calm);
    const ext = movie.mimeType.includes('mp4') ? 'mp4' : 'webm';
    const slug = (movie.label || 'doodlewood-story').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const a = document.createElement('a');
    a.href = movie.dataUrl;
    a.download = `${slug}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function handleDelete(id: string) {
    audio.playPaperTap(calm);
    await deleteMediaRecord(id);
    setMovies(prev => {
      const next = prev.filter(m => m.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id ?? null);
      }
      return next;
    });
  }

  async function commitRename(movie: MediaBlobRecord) {
    const trimmed = renameText.trim();
    if (!trimmed) {
      setRenamingId(null);
      return;
    }
    const updated: MediaBlobRecord = { ...movie, label: trimmed.slice(0, 80) };
    await saveMediaRecord(updated);
    setMovies(prev => prev.map(m => (m.id === movie.id ? updated : m)));
    setRenamingId(null);
  }

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-[#2b2a33]/65 p-4 no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Puppet Movie Screening Room"
      data-testid="screening-room-modal"
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        className="dw-dotted-sheet max-w-4xl w-full max-h-[88vh] overflow-y-auto p-5 sm:p-6 space-y-4 shadow-[0_14px_32px_rgba(30,18,8,0.45)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#2b2a33]/20 bg-[#ffd9d2]">
              <Pic name="stage" size={22} />
            </span>
            <div>
              <h2 className="m-0 text-xl font-bold text-[#2b2a33]">Movie Screening Room</h2>
              <p className="m-0 text-xs text-[#5d5560]">
                Rewatch, rename, download, or tidy up puppet shows recorded in Story Stage.
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="close-screening-room"
            onClick={onClose}
            className="dw-btn min-h-[38px] py-1 px-3 text-xs"
          >
            Close
          </button>
        </div>

        {loading ? (
          <div className="rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-8 text-center text-sm text-[#5d5560]">
            Opening film reel vault...
          </div>
        ) : movies.length === 0 ? (
          <div
            data-testid="screening-room-empty"
            className="rounded-2xl border-2 border-dashed border-[#2b2a33]/25 bg-[#fffaf0] p-8 text-center space-y-3"
          >
            <p className="m-0 text-base font-bold text-[#2b2a33]">
              No recorded puppet movies yet!
            </p>
            <p className="m-0 text-sm text-[#5d5560] max-w-md mx-auto">
              Visit Story Stage, add puppets and speech bubbles, tap Record Movie, and every finished show will appear right here on your screening reel.
            </p>
            {onOpenStoryStage && (
              <button
                type="button"
                data-testid="screening-go-stage"
                onClick={() => {
                  onClose();
                  onOpenStoryStage();
                }}
                className="dw-btn dw-btn-leaf"
              >
                <Pic name="stage" size={18} />
                <span>Go Record a Story Movie</span>
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-[1.45fr_1fr] gap-4 items-start">
            {/* Main Cinema Player */}
            {activeMovie && (
              <div className="space-y-3">
                <div className="overflow-hidden rounded-2xl border-4 border-[#8e633a] bg-[#2b2a33] shadow-[inset_0_0_24px_rgba(0,0,0,0.5)]">
                  <video
                    key={activeMovie.id}
                    src={activeMovie.dataUrl}
                    controls
                    playsInline
                    className="w-full aspect-video bg-black"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border-2 border-[#2b2a33]/15 bg-[#fffaf0] p-3">
                  <div className="min-w-0 flex-1">
                    {renamingId === activeMovie.id ? (
                      <form
                        onSubmit={e => {
                          e.preventDefault();
                          void commitRename(activeMovie);
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={renameText}
                          onChange={e => setRenameText(e.target.value)}
                          aria-label="Rename movie"
                          className="w-full rounded-lg border-2 border-[#2b2a33]/25 bg-white px-2.5 py-1 text-sm font-bold text-[#2b2a33]"
                        />
                        <button type="submit" className="dw-btn dw-btn-leaf min-h-[34px] py-1 px-2.5 text-xs">
                          Save
                        </button>
                      </form>
                    ) : (
                      <>
                        <div className="text-base font-bold text-[#2b2a33] truncate">
                          {activeMovie.label || 'Puppet Story Movie'}
                        </div>
                        <div className="text-xs text-[#5d5560] tabular-nums">
                          {formatDuration(activeMovie.durationMs)} · {(activeMovie.byteSize / 1024).toFixed(0)} KB ·{' '}
                          {new Date(activeMovie.createdAt).toLocaleDateString()}
                        </div>
                      </>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setRenamingId(activeMovie.id);
                        setRenameText(activeMovie.label || '');
                      }}
                      className="dw-btn min-h-[36px] py-1 px-2.5 text-xs"
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      onClick={() => downloadMovie(activeMovie)}
                      className="dw-btn dw-btn-leaf min-h-[36px] py-1 px-3 text-xs"
                    >
                      <Pic name="export" size={14} />
                      <span>Download</span>
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete movie ${activeMovie.label || 'Puppet Story Movie'}`}
                      onClick={() => void handleDelete(activeMovie.id)}
                      className="dw-btn dw-btn-berry min-h-[36px] py-1 px-2.5 text-xs"
                    >
                      <Pic name="trash" size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Saved Movie Reels List */}
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wide text-[#5d5560]">
                Saved Reels ({movies.length})
              </div>
              <div className="space-y-2 max-h-[360px] overflow-y-auto pr-1">
                {movies.map(movie => (
                  <button
                    key={movie.id}
                    type="button"
                    onClick={() => {
                      audio.playPaperTap(calm);
                      setActiveId(movie.id);
                      setRenamingId(null);
                    }}
                    className={`w-full rounded-xl border-2 p-3 text-left transition-colors ${
                      movie.id === activeMovie?.id
                        ? 'border-[#3f9b5f] bg-[#d6f0c2]'
                        : 'border-[#2b2a33]/15 bg-[#fffaf0] hover:bg-[#ffe9c4]/50'
                    }`}
                  >
                    <div className="text-sm font-bold text-[#2b2a33] truncate">
                      {movie.label || 'Puppet Story Movie'}
                    </div>
                    <div className="text-[11px] text-[#5d5560] tabular-nums mt-0.5">
                      {formatDuration(movie.durationMs)} · {(movie.byteSize / 1024).toFixed(0)} KB ·{' '}
                      {new Date(movie.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
