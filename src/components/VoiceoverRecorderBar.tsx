import React, { useEffect, useRef, useState } from 'react';
import { blobToDataUrl, deleteMediaRecord, getMediaRecord, saveMediaRecord } from '../core/mediaVault';
import { Pic } from '../data/icons';
import { makeHexId } from '../storage';

interface VoiceoverRecorderBarProps {
  mediaId?: string;
  label: string;
  allowMicrophone: boolean;
  ownerProfileId?: string;
  linkedEntityId?: string;
  compact?: boolean;
  onChangeMediaId: (nextId: string | undefined) => void;
  onRecorded?: () => void;
}

export function VoiceoverRecorderBar({
  mediaId,
  label,
  allowMicrophone,
  ownerProfileId,
  linkedEntityId,
  compact = false,
  onChangeMediaId,
  onRecorded,
}: VoiceoverRecorderBarProps) {
  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [hasAudio, setHasAudio] = useState(Boolean(mediaId));

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const startMsRef = useRef<number>(0);

  useEffect(() => {
    setHasAudio(Boolean(mediaId));
    setPlaying(false);
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
  }, [mediaId]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach(t => t.stop());
      audioElRef.current?.pause();
    };
  }, []);

  async function startRecording() {
    setNotice(null);
    if (!allowMicrophone) {
      setNotice('Microphone recording is turned off in Grown-ups safety settings.');
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setNotice('Microphone recording is not available in this browser.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      const rec = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
      chunksRef.current = [];
      rec.ondataavailable = ev => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      rec.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: rec.mimeType || 'audio/webm' });
        stream.getTracks().forEach(t => t.stop());
        streamRef.current = null;
        if (blob.size === 0) return;
        const dataUrl = await blobToDataUrl(blob);
        const newId = `vo-${makeHexId()}`;
        await saveMediaRecord({
          id: newId,
          kind: 'voiceover_audio',
          mimeType: blob.type || 'audio/webm',
          label,
          durationMs: Date.now() - startMsRef.current,
          ownerProfileId,
          linkedEntityId,
          createdAt: Date.now(),
          byteSize: blob.size,
          dataUrl,
        });
        setHasAudio(true);
        onChangeMediaId(newId);
        onRecorded?.();
        setNotice('Voiceover saved privately on this device.');
      };
      recorderRef.current = rec;
      startMsRef.current = Date.now();
      setElapsedSec(0);
      setRecording(true);
      rec.start();
      timerRef.current = window.setInterval(() => {
        setElapsedSec(Math.floor((Date.now() - startMsRef.current) / 1000));
      }, 250);
    } catch {
      setNotice('Microphone permission was declined or unavailable.');
    }
  }

  function stopRecording() {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setRecording(false);
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    }
  }

  async function togglePlayback() {
    setNotice(null);
    if (playing && audioElRef.current) {
      audioElRef.current.pause();
      setPlaying(false);
      return;
    }
    if (!mediaId) return;
    const rec = await getMediaRecord(mediaId);
    if (!rec?.dataUrl) {
      setNotice('Voiceover clip not found in local vault.');
      return;
    }
    const el = new Audio(rec.dataUrl);
    audioElRef.current = el;
    el.onended = () => setPlaying(false);
    el.onerror = () => {
      setPlaying(false);
      setNotice('Could not play audio clip.');
    };
    setPlaying(true);
    void el.play();
  }

  async function removeVoiceover() {
    if (mediaId) {
      await deleteMediaRecord(mediaId);
    }
    audioElRef.current?.pause();
    setPlaying(false);
    setHasAudio(false);
    onChangeMediaId(undefined);
    setNotice('Removed voiceover recording.');
  }

  return (
    <div
      data-testid="voiceover-recorder-bar"
      className={`rounded-xl border-2 border-[#2b2a33]/18 bg-[#fffaf0]/90 ${
        compact ? 'px-2.5 py-2' : 'px-3.5 py-2.5'
      } space-y-1.5`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <Pic name="mic" size={18} />
          <span className="text-xs font-bold text-[#2b2a33] truncate">{label}</span>
          {recording && (
            <span className="text-[11px] font-bold text-[#e2574c] tabular-nums">
              Recording {elapsedSec}s
            </span>
          )}
          {!recording && hasAudio && (
            <span className="text-[11px] font-bold text-[#286a3f]">Narration ready</span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {!recording ? (
            <button
              type="button"
              data-testid="voiceover-record-btn"
              disabled={!allowMicrophone}
              onClick={() => void startRecording()}
              className="dw-btn dw-btn-sky min-h-[34px] py-1 px-2.5 text-xs"
            >
              <Pic name="mic" size={14} />
              <span>{hasAudio ? 'Re-record' : 'Record Voiceover'}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="dw-btn dw-btn-berry min-h-[34px] py-1 px-2.5 text-xs"
            >
              <Pic name="stop" size={14} />
              <span>Stop Mic</span>
            </button>
          )}

          {hasAudio && !recording && (
            <>
              <button
                type="button"
                onClick={() => void togglePlayback()}
                className={`dw-btn min-h-[34px] py-1 px-2.5 text-xs ${
                  playing ? 'dw-btn-sun' : 'dw-btn-leaf'
                }`}
              >
                <Pic name={playing ? 'stop' : 'play'} size={14} />
                <span>{playing ? 'Pause' : 'Listen'}</span>
              </button>
              <button
                type="button"
                onClick={() => void removeVoiceover()}
                className="rounded-lg border border-[#e2574c]/40 bg-[#fffaf0] px-2 py-1 text-[11px] font-bold text-[#c83f35]"
              >
                Clear
              </button>
            </>
          )}
        </div>
      </div>
      {notice && <div className="text-[11px] font-semibold text-[#5d5560]">{notice}</div>}
    </div>
  );
}
