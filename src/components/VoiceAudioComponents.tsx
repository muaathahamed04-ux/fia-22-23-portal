import React, { useEffect, useRef, useState } from 'react';
import {
  Mic,
  Pause,
  Play,
  Square,
  Trash2,
  Upload,
  Volume2,
} from 'lucide-react';
import { useFia } from '../store/FiaContext';

const MAX_AUDIO_DATA_URL_LENGTH = 440000;
const MAX_RECORDING_SECONDS = 90;

function formatAudioSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export const VoiceAudioPlayer: React.FC<{
  src: string;
  durationSec?: number;
  variant?: 'urgent' | 'notice' | 'admin';
  label?: string;
}> = ({ src, durationSec, variant = 'notice', label }) => {
  const { strings } = useFia();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState<number>(durationSec ?? 0);

  useEffect(() => {
    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(durationSec ?? 0);
  }, [src, durationSec]);

  const togglePlay = () => {
    const el = audioRef.current;
    if (!el) return;
    if (el.paused) {
      void el.play().catch(() => setIsPlaying(false));
    } else {
      el.pause();
    }
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = audioRef.current;
    if (!el || !duration || duration <= 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    el.currentTime = ratio * duration;
    setCurrentTime(el.currentTime);
  };

  const effectiveDuration = duration > 0 ? duration : durationSec ?? 0;
  const progressPct =
    effectiveDuration > 0
      ? Math.min(100, Math.max(0, (currentTime / effectiveDuration) * 100))
      : 0;

  const isUrgent = variant === 'urgent';
  const isAdmin = variant === 'admin';

  const containerCls = isUrgent
    ? 'border-white/20 bg-black/22 text-white'
    : isAdmin
      ? 'border-[#E4E0D5] bg-[#F7F6F2] text-[#0B253A]'
      : 'border-[#F43F5E]/20 bg-[#FFF5F7]/90 text-[#881337]';

  const buttonCls = isUrgent
    ? 'bg-[#FDE68A] text-[#6B0F2B] hover:bg-[#FEF3C7]'
    : isAdmin
      ? 'bg-[#0B253A] text-[#FDE68A] hover:bg-[#123C59]'
      : 'bg-[#BE123C] text-white hover:bg-[#9F1239]';

  const trackBgCls = isUrgent
    ? 'bg-white/20'
    : isAdmin
      ? 'bg-[#E4E0D5]'
      : 'bg-[#FDA4AF]/35';

  const trackFillCls = isUrgent
    ? 'bg-[#FDE68A]'
    : isAdmin
      ? 'bg-[#0E7490]'
      : 'bg-[#BE123C]';

  const subTextCls = isUrgent
    ? 'text-[#FDE68A]'
    : isAdmin
      ? 'text-[#0E7490]'
      : 'text-[#BE123C]';

  return (
    <div
      className={`rounded-2xl border px-3 py-2.5 backdrop-blur-md transition-colors ${containerCls}`}
      data-testid="voice_audio_player"
    >
      <audio
        ref={audioRef}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) {
            setDuration(Math.round(d));
          }
        }}
        onTimeUpdate={(e) => {
          setCurrentTime(e.currentTarget.currentTime);
        }}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause voice announcement' : 'Play voice announcement'}
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl shadow-xs transition-transform active:scale-95 ${buttonCls}`}
        >
          {isPlaying ? (
            <Pause className="h-4.5 w-4.5 fill-current" />
          ) : (
            <Play className="h-4.5 w-4.5 fill-current translate-x-[1px]" />
          )}
        </button>

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Volume2 className={`h-3.5 w-3.5 shrink-0 ${subTextCls}`} />
              <span className="truncate text-[11px] font-semibold">
                {label ?? strings.voicePlayerLabel}
              </span>
            </div>
            <span className="font-mono text-[11px] font-semibold tabular-nums shrink-0 opacity-85">
              {formatAudioSeconds(currentTime)} / {formatAudioSeconds(effectiveDuration)}
            </span>
          </div>

          <div
            role="slider"
            tabIndex={0}
            aria-label="Audio progress"
            aria-valuemin={0}
            aria-valuemax={effectiveDuration || 100}
            aria-valuenow={Math.round(currentTime)}
            onClick={handleSeek}
            className={`relative h-2 w-full cursor-pointer overflow-hidden rounded-full ${trackBgCls}`}
          >
            <div
              className={`h-full rounded-full transition-[width] duration-150 ${trackFillCls}`}
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const VoiceRecorderWidget: React.FC<{
  audioDataUrl: string;
  audioDurationSec?: number;
  onChange: (nextAudioUrl: string, nextDurationSec: number) => void;
}> = ({ audioDataUrl, audioDurationSec, onChange }) => {
  const { strings } = useFia();
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorText, setErrorText] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const startedAtRef = useRef<number>(0);

  const cleanupRecording = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    recorderRef.current = null;
  };

  useEffect(() => {
    return () => {
      cleanupRecording();
    };
  }, []);

  const stopRecording = () => {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== 'inactive') {
      recorder.stop();
    }
    setIsRecording(false);
  };

  const startRecording = async () => {
    setErrorText(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setErrorText(strings.voiceMicPermissionError);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const candidateTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/mp4',
        'audio/ogg;codecs=opus',
      ];
      const mimeType = candidateTypes.find(
        (t) => typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(t)
      );

      const recorder = new MediaRecorder(stream, {
        ...(mimeType ? { mimeType } : {}),
        audioBitsPerSecond: 24000,
      });
      recorderRef.current = recorder;
      chunksRef.current = [];
      startedAtRef.current = Date.now();
      setElapsedSec(0);

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      recorder.onstop = () => {
        const finalDuration = Math.max(
          1,
          Math.round((Date.now() - startedAtRef.current) / 1000)
        );
        const blobType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: blobType });
        cleanupRecording();

        const reader = new FileReader();
        reader.onload = () => {
          const result = typeof reader.result === 'string' ? reader.result : '';
          if (!result) return;
          if (result.length > MAX_AUDIO_DATA_URL_LENGTH) {
            setErrorText(strings.voiceSizeTooLargeError);
            return;
          }
          onChange(result, finalDuration);
        };
        reader.readAsDataURL(blob);
      };

      recorder.start(250);
      setIsRecording(true);

      timerRef.current = window.setInterval(() => {
        const sec = Math.floor((Date.now() - startedAtRef.current) / 1000);
        setElapsedSec(sec);
        if (sec >= MAX_RECORDING_SECONDS) {
          stopRecording();
        }
      }, 250);
    } catch {
      cleanupRecording();
      setIsRecording(false);
      setErrorText(strings.voiceMicPermissionError);
    }
  };

  const handleAudioFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setErrorText(null);

    if (file.size > 325 * 1024) {
      setErrorText(strings.voiceSizeTooLargeError);
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl || dataUrl.length > MAX_AUDIO_DATA_URL_LENGTH) {
        setErrorText(strings.voiceSizeTooLargeError);
        return;
      }

      const probe = new Audio(dataUrl);
      probe.onloadedmetadata = () => {
        const sec =
          Number.isFinite(probe.duration) && probe.duration > 0
            ? Math.round(probe.duration)
            : 15;
        onChange(dataUrl, sec);
      };
      probe.onerror = () => {
        onChange(dataUrl, 15);
      };
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-2.5 rounded-xl border border-[#E4E0D5] bg-[#FAF9F6] p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          {!isRecording ? (
            <button
              type="button"
              onClick={() => void startRecording()}
              data-testid="admin_voice_record_btn"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#BE123C] px-3.5 py-1.5 text-xs font-bold text-white hover:bg-[#9F1239] transition-colors whitespace-nowrap"
            >
              <Mic className="h-3.5 w-3.5" />
              <span>{strings.voiceRecordStartBtn}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              data-testid="admin_voice_stop_btn"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0B253A] px-3.5 py-1.5 text-xs font-bold text-[#FDE68A] hover:bg-[#123C59] transition-colors whitespace-nowrap"
            >
              <Square className="h-3.5 w-3.5 fill-current" />
              <span>
                {strings.voiceRecordStopBtn} ({formatAudioSeconds(elapsedSec)})
              </span>
            </button>
          )}

          {!isRecording && (
            <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl border border-[#E4E0D5] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B253A] hover:bg-[#F3F1EC] transition-colors whitespace-nowrap">
              <Upload className="h-3.5 w-3.5 text-[#0E7490]" />
              <span>{strings.voiceUploadBtn}</span>
              <input
                type="file"
                accept="audio/*"
                onChange={handleAudioFileUpload}
                data-testid="admin_voice_upload_input"
                className="hidden"
              />
            </label>
          )}
        </div>

        {audioDataUrl && !isRecording && (
          <button
            type="button"
            onClick={() => {
              setErrorText(null);
              onChange('', 0);
            }}
            data-testid="admin_voice_remove_btn"
            className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] px-3 py-1 text-xs font-bold text-[#B91C1C] hover:bg-[#FECACA] whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>{strings.voiceRemoveBtn}</span>
          </button>
        )}
      </div>

      {isRecording && (
        <div className="flex items-center gap-2 text-xs font-semibold text-[#BE123C]">
          <span>{strings.voiceRecordingStatus}</span>
          <span className="font-mono tabular-nums">
            {formatAudioSeconds(elapsedSec)} / {formatAudioSeconds(MAX_RECORDING_SECONDS)}
          </span>
        </div>
      )}

      {errorText && (
        <div className="rounded-lg border border-[#FCA5A5] bg-[#FEE2E2] px-3 py-1.5 text-xs font-medium text-[#B91C1C]">
          {errorText}
        </div>
      )}

      {audioDataUrl && !isRecording && (
        <VoiceAudioPlayer
          src={audioDataUrl}
          durationSec={audioDurationSec}
          variant="admin"
        />
      )}
    </div>
  );
};
