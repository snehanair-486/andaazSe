import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileAudio,
  Mic,
  RotateCcw,
  Square,
  Trash2,
  Upload,
} from 'lucide-react';

const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024; // 25 MB
const ACCEPTED_EXTENSIONS = ['.mp3', '.wav', '.m4a', '.webm', '.ogg', '.aac'];
const ACCEPTED_MIME_PREFIXES = ['audio/'];

function formatDuration(seconds) {
  const safe = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(safe / 60)).padStart(2, '0');
  const secs = String(safe % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function pickSupportedMimeType() {
  if (typeof window === 'undefined' || !window.MediaRecorder) return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
  ];
  return candidates.find((type) => window.MediaRecorder.isTypeSupported?.(type)) || '';
}

export default function AudioRecorder({ audioData, onAudioReady, onClear }) {
  const [mode, setMode] = useState('record'); // 'record' | 'upload'
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const fileInputRef = useRef(null);
  const elapsedRef = useRef(0);

  const isSupported =
    typeof window !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof window.MediaRecorder !== 'undefined';

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch {
          // ignore
        }
      }
    };
  }, []);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  const startRecording = async () => {
    setError('');
    if (!isSupported) {
      setError(
        'Audio recording is not supported in this browser. Please switch to the Upload Audio option below.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      elapsedRef.current = 0;
      setElapsedSec(0);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };

      recorder.onstop = () => {
        const finalType = recorder.mimeType || mimeType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: finalType });
        const url = URL.createObjectURL(blob);
        const seconds = Math.max(1, elapsedRef.current);

        onAudioReady({
          blob,
          url,
          source: 'recording',
          fileName: null,
          fileSize: blob.size,
          durationSec: seconds,
          durationLabel: formatDuration(seconds),
          mimeType: finalType,
        });

        stopStream();
        setIsRecording(false);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      };

      recorder.onerror = () => {
        setError('Something went wrong while recording. Please try again or upload a file.');
        stopStream();
        setIsRecording(false);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);

      timerRef.current = setInterval(() => {
        elapsedRef.current += 1;
        setElapsedSec(elapsedRef.current);
      }, 1000);
    } catch (err) {
      stopStream();
      setIsRecording(false);
      if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
        setError(
          'Microphone permission was denied. Allow microphone access in your browser settings or upload an audio file instead.'
        );
      } else if (err?.name === 'NotFoundError') {
        setError(
          'No microphone was detected on this device. Connect a mic or upload an existing audio recording.'
        );
      } else {
        setError(
          'Unable to access your microphone right now. You can upload an audio file instead.'
        );
      }
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleResetAudio = () => {
    setError('');
    setElapsedSec(0);
    elapsedRef.current = 0;
    if (audioData?.url) {
      URL.revokeObjectURL(audioData.url);
    }
    onClear();
  };

  const handleFile = (file) => {
    setError('');
    if (!file) return;

    const lowerName = file.name.toLowerCase();
    const hasValidExt = ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
    const hasValidMime = ACCEPTED_MIME_PREFIXES.some((prefix) => file.type?.startsWith(prefix));

    if (!hasValidExt && !hasValidMime) {
      setError('Unsupported file type. Please upload an MP3, WAV, M4A, WebM, OGG, or AAC audio file.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError('File is larger than 25 MB. Please choose a shorter or compressed recording.');
      return;
    }

    if (audioData?.url) {
      URL.revokeObjectURL(audioData.url);
    }

    const url = URL.createObjectURL(file);
    onAudioReady({
      blob: file,
      url,
      source: 'upload',
      fileName: file.name,
      fileSize: file.size,
      durationSec: null,
      durationLabel: null,
      mimeType: file.type || 'audio/mpeg',
    });
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer?.files?.[0];
    handleFile(file);
  };

  return (
    <div className="space-y-5">
      {/* Mode Switcher */}
      <div className="inline-flex w-full rounded-2xl border border-[#E8CEB8] bg-[#FCF3E6] p-1 sm:w-auto">
        <button
          type="button"
          onClick={() => {
            if (!isRecording) {
              setMode('record');
              setError('');
            }
          }}
          disabled={isRecording}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition sm:flex-none ${
            mode === 'record'
              ? 'bg-[#FFFDF9] text-[#51372C] shadow-sm'
              : 'text-[#765B4E] hover:text-[#51372C]'
          }`}
        >
          <Mic className="h-4 w-4 text-[#C66B45]" />
          Record Audio
        </button>
        <button
          type="button"
          onClick={() => {
            if (!isRecording) {
              setMode('upload');
              setError('');
            }
          }}
          disabled={isRecording}
          className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition sm:flex-none ${
            mode === 'upload'
              ? 'bg-[#FFFDF9] text-[#51372C] shadow-sm'
              : 'text-[#765B4E] hover:text-[#51372C]'
          }`}
        >
          <Upload className="h-4 w-4 text-[#78866B]" />
          Upload File
        </button>
      </div>

      {/* Preview state once audio is captured or uploaded */}
      {audioData ? (
        <div className="rounded-3xl border border-[#C9D3BF] bg-[#F3F6EF] p-6 sm:p-7 animate-fade-rise">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#78866B] text-[#FFF9F0]">
                {audioData.source === 'recording' ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <FileAudio className="h-5 w-5" />
                )}
              </div>
              <div>
                <p className="text-sm font-semibold text-[#51372C]">
                  {audioData.source === 'recording'
                    ? 'Recording captured & ready'
                    : audioData.fileName}
                </p>
                <p className="mt-0.5 text-xs text-[#5F6C54]">
                  {audioData.source === 'recording'
                    ? `Duration ${audioData.durationLabel} · Stored locally in your browser`
                    : `${formatFileSize(audioData.fileSize)} · Stored locally in your browser`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleResetAudio}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#D4DFCA] bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-[#51372C] transition hover:bg-[#F5E3D5]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {audioData.source === 'recording' ? 'Re-record' : 'Choose Another'}
              </button>
              <button
                type="button"
                onClick={handleResetAudio}
                aria-label="Remove audio"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#D4DFCA] bg-[#FFFDF9] text-[#765B4E] transition hover:border-[#B84532] hover:text-[#B84532]"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-[#FFFDF9] p-3 border border-[#E2E8DB]">
            <audio controls src={audioData.url} className="w-full h-10" preload="metadata">
              Your browser does not support audio playback.
            </audio>
          </div>
        </div>
      ) : mode === 'record' ? (
        /* Large Recording Studio Area */
        <div
          className={`relative flex flex-col items-center justify-center overflow-hidden rounded-3xl border-2 border-dashed px-6 py-12 text-center transition-colors duration-300 ${
            isRecording
              ? 'border-[#C66B45] bg-[#FDF1E8]'
              : 'border-[#E2C6AE] bg-[#FCF3E6]/70'
          }`}
        >
          {/* Decorative soundwaves while recording */}
          <div className="mb-6 flex h-12 items-center justify-center gap-1.5" aria-hidden="true">
            {[0.4, 0.7, 1, 0.65, 0.9, 0.5, 0.85, 0.45, 0.75, 0.55, 0.95, 0.4].map(
              (height, idx) => (
                <span
                  key={idx}
                  className={`w-1.5 rounded-full transition-colors ${
                    isRecording ? 'animate-wave bg-[#C66B45]' : 'bg-[#DCC2AC]'
                  }`}
                  style={{
                    height: isRecording ? `${22 + height * 24}px` : `${10 + height * 16}px`,
                    animationDelay: isRecording ? `${idx * 90}ms` : '0ms',
                  }}
                />
              )
            )}
          </div>

          {/* Primary circular button */}
          <div className="relative flex items-center justify-center">
            {isRecording && (
              <>
                <span className="animate-record-ring absolute h-24 w-24 rounded-full bg-[#C66B45]/30" />
                <span
                  className="animate-record-ring absolute h-24 w-24 rounded-full bg-[#C66B45]/20"
                  style={{ animationDelay: '0.6s' }}
                />
              </>
            )}

            {isRecording ? (
              <button
                type="button"
                onClick={stopRecording}
                aria-label="Stop recording"
                className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-[#51372C] text-[#FFF9F0] shadow-[0_14px_30px_-8px_rgba(81,55,44,0.5)] transition hover:scale-105 hover:bg-[#3A251D]"
              >
                <Square className="h-8 w-8 fill-current" />
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                aria-label="Start recording"
                className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full bg-[#C66B45] text-[#FFF9F0] shadow-[0_14px_30px_-8px_rgba(198,107,69,0.55)] transition hover:scale-105 hover:bg-[#A95432]"
              >
                <Mic className="h-9 w-9" />
              </button>
            )}
          </div>

          {/* Timer & status */}
          <div className="mt-6">
            <p className="font-mono text-2xl font-semibold tracking-wider text-[#51372C]">
              {formatDuration(elapsedSec)}
            </p>
            <p className="mt-1.5 text-sm font-medium text-[#765B4E]">
              {isRecording
                ? 'Listening… tap Stop when the story is complete.'
                : 'Tap the microphone and let your loved one walk through the recipe naturally.'}
            </p>
            {!isSupported && (
              <p className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#F5E3D5] px-3.5 py-1.5 text-xs font-medium text-[#8C3D20]">
                <AlertCircle className="h-3.5 w-3.5" />
                Browser mic API unavailable — use Upload File instead
              </p>
            )}
          </div>

          {/* Explicit text action button */}
          <div className="mt-5">
            {isRecording ? (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-2 rounded-full border border-[#51372C] bg-[#51372C] px-5 py-2 text-xs font-semibold text-[#FFF9F0] transition hover:bg-[#3A251D]"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                Stop Recording
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                className="inline-flex items-center gap-2 rounded-full border border-[#C66B45]/40 bg-[#FFFDF9] px-5 py-2 text-xs font-semibold text-[#C66B45] transition hover:border-[#C66B45] hover:bg-[#C66B45] hover:text-[#FFF9F0]"
              >
                <Mic className="h-3.5 w-3.5" />
                Start Recording
              </button>
            )}
          </div>
        </div>
      ) : (
        /* Upload Audio Dropzone */
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center rounded-3xl border-2 border-dashed px-6 py-12 text-center transition-all ${
            isDragging
              ? 'border-[#78866B] bg-[#E8EDE3]/80 scale-[1.01]'
              : 'border-[#DCC2AC] bg-[#FCF3E6]/70 hover:border-[#C66B45]/60'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.webm,.ogg,.aac"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8EDE3] text-[#5F6C54]">
            <Upload className="h-7 w-7" />
          </div>
          <h3 className="font-display mt-5 text-xl font-bold text-[#51372C]">
            Drop a voice note or audio file here
          </h3>
          <p className="mt-2 max-w-md text-sm text-[#765B4E]">
            Upload a WhatsApp voice note, phone recording, or kitchen walkthrough saved on your
            device.
          </p>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#78866B] px-6 py-2.5 text-sm font-semibold text-[#FFF9F0] shadow-sm transition hover:bg-[#5F6C54]"
          >
            <FileAudio className="h-4 w-4" />
            Choose Audio File
          </button>
          <p className="mt-4 text-xs text-[#765B4E]">
            Supported: <span className="font-semibold text-[#51372C]">MP3, WAV, M4A, WebM, OGG, AAC</span> · Max size{' '}
            <span className="font-semibold text-[#51372C]">25 MB</span>
          </p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-[#E5B8AC] bg-[#FDF2EE] px-4 py-3 text-sm text-[#8C3D20] animate-fade-rise"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
