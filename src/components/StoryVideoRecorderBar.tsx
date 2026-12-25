import React, { useEffect, useMemo, useRef, useState } from 'react';
import { blobToDataUrl, saveMediaRecord } from '../core/mediaVault';
import { audio } from '../core/music';
import { pickSupportedVideoMime, renderStoryStageFrameToCanvas } from '../core/storyVideoEngine';
import { Pic } from '../data/icons';
import { makeHexId } from '../storage';
import type { Creation, DioramaSceneData, StageActor } from '../types';

interface StoryVideoRecorderBarProps {
  showTitle: string;
  diorama: DioramaSceneData;
  actors: StageActor[];
  creations: Creation[];
  wavePhase: number;
  allowMicrophone: boolean;
  ownerProfileId?: string;
  calm: boolean;
  onMovieRecorded?: () => void;
  onNotice?: (msg: string) => void;
  onOpenScreeningRoom?: () => void;
}

export function StoryVideoRecorderBar({
  showTitle,
  diorama,
  actors,
  creations,
  wavePhase,
  allowMicrophone,
  ownerProfileId,
  calm,
  onMovieRecorded,
  onNotice,
  onOpenScreeningRoom,
}: StoryVideoRecorderBarProps) {
  const supportedFormat = useMemo(() => pickSupportedVideoMime(), []);
  const [includeMic, setIncludeMic] = useState(false);
  const [recordingVideo, setRecordingVideo] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [previewVideo, setPreviewVideo] = useState<{
    url: string;
    filename: string;
    mimeType: string;
    byteSize: number;
  } | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const drawIntervalRef = useRef<number | null>(null);
  const startMsRef = useRef<number>(0);

  // Latest live refs so the 15fps capture loop never goes stale
  const latestRef = useRef({ diorama, actors, creations, wavePhase, showTitle });
  latestRef.current = { diorama, actors, creations, wavePhase, showTitle };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (drawIntervalRef.current) window.clearInterval(drawIntervalRef.current);
      micStreamRef.current?.getTracks().forEach(t => t.stop());
      if (previewVideo?.url) URL.revokeObjectURL(previewVideo.url);
    };
  }, [previewVideo?.url]);

  async function startVideoRecording() {
    setErrorMsg(null);
    if (!supportedFormat || typeof MediaRecorder === 'undefined') {
      setErrorMsg('Browser video recording is not supported on this device. Use Export Bench for Animated GIF or HTML.');
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Render initial frame right away
    const snap = latestRef.current;
    renderStoryStageFrameToCanvas(ctx, snap.diorama, snap.actors, snap.creations, snap.wavePhase, snap.showTitle);

    const canvasStream = canvas.captureStream(15);
    const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];

    if (includeMic && allowMicrophone && navigator.mediaDevices?.getUserMedia) {
      try {
        const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
        micStreamRef.current = mic;
        tracks.push(...mic.getAudioTracks());
      } catch {
        setErrorMsg('Microphone permission was declined. Recording silent puppet movie instead.');
      }
    }

    const combined = new MediaStream(tracks);
    chunksRef.current = [];
    const rec = supportedFormat.mimeType
      ? new MediaRecorder(combined, { mimeType: supportedFormat.mimeType })
      : new MediaRecorder(combined);

    rec.ondataavailable = ev => {
      if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
    };

    rec.onstop = async () => {
      micStreamRef.current?.getTracks().forEach(t => t.stop());
      micStreamRef.current = null;
      const mime = rec.mimeType || supportedFormat.mimeType || 'video/webm';
      const blob = new Blob(chunksRef.current, { type: mime });
      if (blob.size === 0) return;
      const ext = mime.includes('mp4') ? 'mp4' : 'webm';
      const slug = (latestRef.current.showTitle || 'doodlewood-story')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      const filename = `${slug}.${ext}`;
      const objectUrl = URL.createObjectURL(blob);

      setPreviewVideo(prev => {
        if (prev?.url) URL.revokeObjectURL(prev.url);
        return { url: objectUrl, filename, mimeType: mime, byteSize: blob.size };
      });

      // Save to local IndexedDB vault (cap at 12MB for snappy offline vault storage)
      if (blob.size <= 12 * 1024 * 1024) {
        const dataUrl = await blobToDataUrl(blob);
        await saveMediaRecord({
          id: `vid-${makeHexId()}`,
          kind: 'story_video',
          mimeType: mime,
          label: latestRef.current.showTitle || 'Puppet Story Movie',
          durationMs: Date.now() - startMsRef.current,
          ownerProfileId,
          createdAt: Date.now(),
          byteSize: blob.size,
          dataUrl,
        });
      }

      audio.playTone(587.33, 'chime', 0.25);
      onMovieRecorded?.();
      onNotice?.(`Story movie recorded (${(blob.size / 1024).toFixed(0)} KB ${ext.toUpperCase()}). Watch or download below!`);
    };

    recorderRef.current = rec;
    startMsRef.current = Date.now();
    setElapsedSec(0);
    setRecordingVideo(true);
    rec.start(250);

    drawIntervalRef.current = window.setInterval(() => {
      const s = latestRef.current;
      renderStoryStageFrameToCanvas(ctx, s.diorama, s.actors, s.creations, s.wavePhase, s.showTitle);
    }, 66);

    timerRef.current = window.setInterval(() => {
      const sec = Math.floor((Date.now() - startMsRef.current) / 1000);
      setElapsedSec(sec);
      if (sec >= 45) {
        stopVideoRecording();
      }
    }, 250);

    onNotice?.('Recording live Story Movie! Drag puppets across the shadowbox while recording.');
  }

  function stopVideoRecording() {
    if (drawIntervalRef.current) {
      window.clearInterval(drawIntervalRef.current);
      drawIntervalRef.current = null;
    }
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRecordingVideo(false);
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }

  function downloadMovie() {
    if (!previewVideo) return;
    const a = document.createElement('a');
    a.href = previewVideo.url;
    a.download = previewVideo.filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  return (
    <>
      {/* Hidden 760x430 compositor canvas */}
      <canvas ref={canvasRef} width={760} height={430} className="hidden" aria-hidden="true" />

      <div
        data-testid="story-video-recorder-bar"
        className="rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0] px-3 py-2.5 flex flex-wrap items-center justify-between gap-2.5"
      >
        <div className="flex items-center gap-2 min-w-0">
          <Pic name="record" size={20} />
          <div className="min-w-0">
            <div className="text-xs font-bold text-[#2b2a33]">
              Story Movie Recorder ({supportedFormat?.extension.toUpperCase() ?? 'WebM'})
            </div>
            <div className="text-[11px] text-[#5d5560]">
              {recordingVideo
                ? `Capturing live puppet theatre (${elapsedSec}s / 45s max)`
                : 'Export your puppet show and backlit shadowbox as a shareable movie.'}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {allowMicrophone && !recordingVideo && (
            <label className="flex items-center gap-1.5 text-xs font-bold text-[#2b2a33] cursor-pointer px-1">
              <input
                type="checkbox"
                checked={includeMic}
                onChange={e => setIncludeMic(e.target.checked)}
              />
              <span>With Voiceover Mic</span>
            </label>
          )}

          {!recordingVideo ? (
            <button
              type="button"
              data-testid="record-story-movie-btn"
              onClick={() => void startVideoRecording()}
              className="dw-btn dw-btn-plum min-h-[38px] py-1 px-3 text-xs"
            >
              <Pic name="record" size={16} />
              <span>Record Movie</span>
            </button>
          ) : (
            <button
              type="button"
              data-testid="stop-story-movie-btn"
              onClick={stopVideoRecording}
              className="dw-btn dw-btn-berry min-h-[38px] py-1 px-3 text-xs"
            >
              <Pic name="stop" size={16} />
              <span>Stop &amp; Preview ({elapsedSec}s)</span>
            </button>
          )}

          {previewVideo && !recordingVideo && (
            <button
              type="button"
              onClick={downloadMovie}
              className="dw-btn dw-btn-leaf min-h-[38px] py-1 px-3 text-xs"
            >
              <Pic name="export" size={15} />
              <span>Download {previewVideo.filename.endsWith('.mp4') ? 'MP4' : 'WebM'}</span>
            </button>
          )}

          {onOpenScreeningRoom && !recordingVideo && (
            <button
              type="button"
              data-testid="open-screening-room-stage"
              onClick={onOpenScreeningRoom}
              className="dw-btn min-h-[38px] py-1 px-3 text-xs"
            >
              <Pic name="play" size={14} />
              <span>Screening Room</span>
            </button>
          )}
        </div>

        {errorMsg && (
          <div className="w-full text-[11px] font-bold text-[#c83f35]">{errorMsg}</div>
        )}
      </div>

      {/* Screening Preview Modal */}
      {previewVideo && !recordingVideo && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Story Movie Screening"
          data-testid="story-video-preview-modal"
          className="fixed inset-0 z-[72] flex items-center justify-center bg-[#2b2a33]/60 p-4 no-print"
          onClick={() => {
            if (!calm) audio.playPaperTap(calm);
            setPreviewVideo(null);
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl border-3 border-[#2b2a33]/25 bg-[#f7f1e1] p-5 shadow-[0_14px_36px_rgba(43,42,51,0.4)] space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="m-0 text-xl font-bold text-[#2b2a33]">Story Movie Ready!</h2>
                <p className="m-0 text-xs text-[#5d5560] tabular-nums">
                  {previewVideo.filename} · {(previewVideo.byteSize / 1024).toFixed(0)} KB
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewVideo(null)}
                className="dw-btn min-h-[36px] py-1 px-3 text-xs"
              >
                Close
              </button>
            </div>

            <video
              src={previewVideo.url}
              controls
              playsInline
              className="w-full rounded-2xl border-3 border-[#a9835a] bg-[#2b2a33] aspect-video"
            />

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewVideo(null)}
                className="dw-btn text-xs"
              >
                Back to Stage
              </button>
              <button
                type="button"
                onClick={downloadMovie}
                className="dw-btn dw-btn-leaf text-xs"
              >
                <Pic name="export" size={16} />
                <span>Download Movie File</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
