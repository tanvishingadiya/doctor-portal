import { useEffect, useRef, useState } from "react";
import DoctorTextField from "../common/DoctorTextField";

import plusIcon from "../../../assets/icons/doctor/plus.svg";
import sendIcon from "../../../assets/icons/doctor/send_message.svg";
import documentIcon from "../../../assets/icons/doctor/document.svg";
import imageIcon from "../../../assets/icons/doctor/image1.svg";
import audioIcon from "../../../assets/icons/doctor/audio.svg";
import microphoneIcon from "../../../assets/icons/doctor/voice_mic.svg";

const MAX_RECORDING_MS = 30 * 60 * 1000;
const ACCEPT_BY_KIND = {
  file: ".pdf,application/pdf",
  image: ".png,.jpg,.jpeg,image/png,image/jpeg",
  audio: ".webm,.ogg,.opus,.mp3,.m4a,.mp4,.wav,audio/*",
};

const isFileAllowedForKind = (file, kind) => {
  const mimeType = String(file.type || "").toLowerCase().split(";")[0];
  const extension = file.name.split(".").pop()?.toLowerCase();
  if (kind === "file") return mimeType === "application/pdf" || extension === "pdf";
  if (kind === "image") {
    return ["image/png", "image/jpeg"].includes(mimeType)
      || ["png", "jpg", "jpeg"].includes(extension);
  }
  return mimeType.startsWith("audio/")
    || ["webm", "ogg", "opus", "mp3", "m4a", "mp4", "wav"].includes(extension);
};

const formatDuration = (durationMs) => {
  const totalSeconds = Math.floor(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
};

const MessageComposer = ({ onSend, onSendAttachment, disabled = false }) => {
  const [draft, setDraft] = useState("");
  const [showAttachments, setShowAttachments] = useState(false);
  const [fileKind, setFileKind] = useState("file");
  const [isRecording, setIsRecording] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [recordingDurationMs, setRecordingDurationMs] = useState(0);
  const [recordedAudio, setRecordedAudio] = useState(null);
  const [audioPreviewUrl, setAudioPreviewUrl] = useState("");
  const [composerError, setComposerError] = useState("");

  const composerRef = useRef(null);
  const fileInputRef = useRef(null);
  const fileKindRef = useRef("file");
  const recorderRef = useRef(null);
  const streamRef = useRef(null);
  const chunksRef = useRef([]);
  const startedAtRef = useRef(0);
  const timerRef = useRef(null);

  useEffect(() => {
    if (!showAttachments) return undefined;

    const handleOutsideClick = (event) => {
      if (!composerRef.current?.contains(event.target)) {
        setShowAttachments(false);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);
    return () => document.removeEventListener("pointerdown", handleOutsideClick);
  }, [showAttachments]);

  useEffect(() => () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
  }, [audioPreviewUrl]);

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (recorderRef.current?.state === "recording") {
      try {
        recorderRef.current.requestData();
      } catch {
        // stop() emits the last dataavailable event if requestData is unavailable.
      }
      recorderRef.current.stop();
    }
  };

  const startRecording = async () => {
    setComposerError("");

    if (!onSendAttachment) {
      setComposerError("Audio sending abhi available nahi hai.");
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setComposerError("Is browser mein audio recording supported nahi hai.");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      if (!stream.getAudioTracks().some((track) => track.enabled && track.readyState === "live")) {
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setComposerError("Microphone se active audio input nahi mila. Device permission check karo.");
        return;
      }

      const supportedTypes = [
        "audio/webm;codecs=opus",
        "audio/ogg;codecs=opus",
        "audio/mp4",
      ];
      const mimeType = supportedTypes.find((type) =>
        window.MediaRecorder.isTypeSupported(type),
      );
      const recorder = mimeType
        ? new window.MediaRecorder(stream, { mimeType })
        : new window.MediaRecorder(stream);

      recorderRef.current = recorder;
      chunksRef.current = [];
      startedAtRef.current = Date.now();
      setRecordingDurationMs(0);

      recorder.ondataavailable = (event) => {
        if (event.data?.size) chunksRef.current.push(event.data);
      };

      recorder.onerror = () => {
        if (timerRef.current) window.clearInterval(timerRef.current);
        timerRef.current = null;
        setComposerError("Recording mein problem aayi. Dobara try karo.");
        setIsRecording(false);
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };

      recorder.onstop = () => {
        const durationMs = Math.min(
          Math.max(Date.now() - startedAtRef.current, 1),
          MAX_RECORDING_MS,
        );
        const type = recorder.mimeType || chunksRef.current[0]?.type || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });

        if (blob.size === 0) {
          setComposerError("Audio capture nahi hua. Microphone check karke dobara record karo.");
          setIsRecording(false);
          stream.getTracks().forEach((track) => track.stop());
          streamRef.current = null;
          return;
        }

        const extension = type.includes("ogg")
          ? "ogg"
          : type.includes("mp4")
            ? "m4a"
            : "webm";
        const file = new File([blob], `voice-message-${Date.now()}.${extension}`, {
          type: type.split(";")[0],
        });

        setRecordedAudio(file);
        setRecordingDurationMs(durationMs);
        setAudioPreviewUrl(URL.createObjectURL(blob));
        setIsRecording(false);
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      };

      // Let MediaRecorder produce its final complete data chunk when stopped.
      recorder.start();
      setIsRecording(true);
      timerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startedAtRef.current;
        setRecordingDurationMs(Math.min(elapsed, MAX_RECORDING_MS));
        if (elapsed >= MAX_RECORDING_MS) stopRecording();
      }, 250);
    } catch (error) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setComposerError(
        error.name === "NotAllowedError"
          ? "Voice message ke liye microphone permission allow karo."
          : "Microphone start nahi hua. Device aur browser permission check karo.",
      );
    }
  };

  const handleSendText = async () => {
    const text = draft.trim();
    if (!text || disabled || !onSend) return;

    setComposerError("");
    try {
      const sent = await onSend(text);
      if (sent !== false) setDraft("");
    } catch (error) {
      setComposerError(error.message || "Message send nahi hua.");
    }
  };

  const handleSendAudio = async () => {
    if (!recordedAudio || !onSendAttachment || isUploading) return;

    setIsUploading(true);
    setComposerError("");
    try {
      const sent = await onSendAttachment(recordedAudio, recordingDurationMs);
      if (sent !== false) {
        setRecordedAudio(null);
        setRecordingDurationMs(0);
        if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
        setAudioPreviewUrl("");
      }
    } finally {
      setIsUploading(false);
    }
  };

  const discardAudio = () => {
    setRecordedAudio(null);
    setRecordingDurationMs(0);
    setComposerError("");
    if (audioPreviewUrl) URL.revokeObjectURL(audioPreviewUrl);
    setAudioPreviewUrl("");
  };

  const selectFile = (kind) => {
    setFileKind(kind);
    fileKindRef.current = kind;
    setShowAttachments(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
      // Update the DOM before opening the picker; React state has not rendered yet.
      fileInputRef.current.accept = ACCEPT_BY_KIND[kind];
      fileInputRef.current.click();
    }
  };

  const handleFileSelected = async (event) => {
    const file = event.target.files?.[0];
    if (!file || !onSendAttachment) return;

    const selectedKind = fileKindRef.current;
    if (!isFileAllowedForKind(file, selectedKind)) {
      const expected = selectedKind === "file"
        ? "Select a PDF document."
        : selectedKind === "image"
          ? "Select a PNG or JPG image."
          : "Select a supported audio file.";
      setComposerError(expected);
      event.target.value = "";
      return;
    }

    setIsUploading(true);
    setComposerError("");
    try {
      await onSendAttachment(file, null);
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  const handleKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendText();
    }
  };

  const accept = ACCEPT_BY_KIND[fileKind];

  return (
    <div ref={composerRef} className="relative shrink-0 bg-white px-3 py-2 640:px-5 640:py-3 1536:px-[30px]">
      {showAttachments && (
        <div className="absolute bottom-full left-3 z-50 mb-0 w-[166.5px] overflow-hidden rounded-xl border border-ghost bg-white py-1 shadow-lg 640:left-5">
          <button type="button" onClick={() => selectFile("file")} className="flex w-full items-center gap-2.5 py-2 pl-3.5 pr-4 text-left font-poppins text-[15px] text-ink-black">
            <img src={documentIcon} alt="" className="h-6 w-6 shrink-0 object-contain" /><span>Document</span>
          </button>
          <button type="button" onClick={() => selectFile("image")} className="flex w-full items-center gap-3 px-4 py-2 text-left font-poppins text-[15px] text-ink-black">
            <img src={imageIcon} alt="" className="h-5 w-5 shrink-0 object-contain" /><span>Image</span>
          </button>
          <button type="button" onClick={() => selectFile("audio")} className="flex w-full items-center gap-3 px-4 py-2 text-left font-poppins text-[15px] text-ink-black">
            <img src={audioIcon} alt="" className="h-5 w-5 shrink-0 object-contain" /><span>Audio</span>
          </button>
        </div>
      )}

      <input ref={fileInputRef} type="file" className="hidden" accept={accept} onChange={handleFileSelected} />

      {isRecording && (
        <div className="mb-2 flex items-center gap-2 text-sm text-red-600">
          <span className="size-2 animate-pulse rounded-full bg-red-600" />
          <span>Recording {formatDuration(recordingDurationMs)}</span>
          <span className="text-xs text-gray-500">Max 30 minutes</span>
        </div>
      )}

      {recordedAudio && audioPreviewUrl && (
        <div className="mb-2 flex flex-wrap items-center gap-2 rounded-lg border border-ghost p-2">
          <audio controls preload="metadata" src={audioPreviewUrl} className="min-w-0 flex-1" aria-label="Preview voice recording" />
          <span className="text-xs text-gray-600">{formatDuration(recordingDurationMs)}</span>
          <button type="button" onClick={discardAudio} disabled={isUploading} className="text-sm text-red-600 underline">Remove</button>
          <button type="button" onClick={handleSendAudio} disabled={isUploading} className="rounded-md bg-biloxi-blue px-3 py-1.5 text-sm text-white disabled:opacity-50">
            {isUploading ? "Sending…" : "Send audio"}
          </button>
        </div>
      )}

      {composerError && <p role="alert" className="mb-2 text-sm text-red-600">{composerError}</p>}

      <div className="flex min-h-[46px] items-center gap-2 rounded-[10px] border border-ghost bg-white px-3 640:min-h-[52px] 640:gap-3 640:px-4">
        <button type="button" onClick={() => setShowAttachments((visible) => !visible)} aria-label="Add attachment" aria-expanded={showAttachments} className="flex h-[36px] w-[36px] shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-dr-white 640:h-[40px] 640:w-[40px]">
          <img src={plusIcon} alt="" className="h-[20px] w-[20px] object-contain" />
        </button>

        <DoctorTextField type="text" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={handleKeyDown} placeholder="Type a message...." aria-label="Type a message" disabled={disabled || isRecording || Boolean(recordedAudio)} className="h-[36px] flex-1 bg-transparent font-lato text-[13px] text-ink-black placeholder:text-comfort-graphite 640:text-sm 1536:text-sm" />

        {draft.trim() !== "" ? (
          <button type="button" onClick={handleSendText} disabled={disabled} aria-label="Send message" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-biloxi-blue disabled:cursor-not-allowed disabled:opacity-50 640:h-9 640:w-9">
            <img src={sendIcon} alt="" className="h-[20px] w-[20px] object-contain" />
          </button>
        ) : isRecording ? (
          <button type="button" onClick={stopRecording} aria-label="Stop voice recording" className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full bg-red-600 640:h-[40px] 640:w-[40px]">
            <span className="size-3 rounded-sm bg-white" />
          </button>
        ) : recordedAudio ? (
          <span className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full 640:h-[40px] 640:w-[40px]">
            <img src={microphoneIcon} alt="" className="h-[20px] w-[20px] object-contain 640:h-[24px] 640:w-[24px]" />
          </span>
        ) : (
          <button type="button" onClick={startRecording} aria-label="Record voice message" className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full hover:bg-dr-white 640:h-[40px] 640:w-[40px]">
            <img src={microphoneIcon} alt="" className="h-[20px] w-[20px] object-contain 640:h-[24px] 640:w-[24px]" />
          </button>
        )}
      </div>
    </div>
  );
};

export default MessageComposer;
