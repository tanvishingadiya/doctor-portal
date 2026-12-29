
import { useCallback, useEffect, useRef, useState } from "react";
import MessageFooter from "./MessageFooter";
import { downloadDoctorMessageAttachment } from "../../../services/doctor/messagesApi";

//---------------------Images and Icons----------------//

import imageIcon from "../../../assets/icons/doctor/message_image_preview.svg";
import pdfIcon from "../../../assets/icons/doctor/message_pdf_file.svg";
import downloadIcon from "../../../assets/icons/doctor/message_download.svg";
import playIcon from "../../../assets/icons/doctor/message_play.svg";
import microphoneIcon from "../../../assets/icons/doctor/voice_mic.svg";
import doctorAvatar from "../../../assets/images/doctor/standard_doctor_avatar.png";


const AudioMessage = ({ message }) => {
  const audioRef = useRef(null);
  const objectUrlRef = useRef("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getAudioUrl = useCallback(async () => {
    if (objectUrlRef.current) return objectUrlRef.current;

    setLoading(true);
    setError("");
    try {
      const blob = await downloadDoctorMessageAttachment(
        message.conversationId,
        message.id,
      );
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      if (audioRef.current) audioRef.current.src = url;
      return url;
    } catch (requestError) {
      setError("Unable to load audio. Please try again.");
      return "";
    } finally {
      setLoading(false);
    }
  }, [message.conversationId, message.id]);

  // Fetch the protected audio before the user clicks Play. This preserves the
  // click's browser gesture so playback is not blocked after an async request.
  useEffect(() => {
    const preloadTimer = window.setTimeout(() => {
      getAudioUrl();
    }, 0);
    return () => {
      window.clearTimeout(preloadTimer);
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = "";
      }
    };
  }, [getAudioUrl]);

  const togglePlayback = async () => {
    if (isPlaying && audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      return;
    }

    if (!audioRef.current) {
      setError("Audio player ready nahi hai. Page refresh karke dobara try karo.");
      return;
    }

    try {
      const url = objectUrlRef.current || await getAudioUrl();
      if (!url) return;
      audioRef.current.src = url;
      await audioRef.current.play();
      setIsPlaying(!audioRef.current.paused);
      setError("");
    } catch {
      setError("Audio play nahi hua. Dobara Play dabao.");
    }
  };

  const downloadAudio = async () => {
    const url = await getAudioUrl();
    if (!url) return;
    const link = document.createElement("a");
    link.href = url;
    link.download = message.fileName || `voice-message-${message.id}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <>
      <audio
        ref={audioRef}
        preload="none"
        className="hidden"
        aria-label="Voice message playback"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={() => setIsPlaying(false)}
      />

      <div className="flex shrink-0 flex-col items-start">
        <button
          type="button"
          onClick={togglePlayback}
          disabled={loading}
          aria-label={loading ? "Loading audio" : isPlaying ? "Pause voice message" : "Play voice message"}
          className="flex h-6 w-6 items-center justify-center text-hydrocarbon disabled:opacity-50"
        >
          {loading ? (
            <span className="text-xs">…</span>
          ) : isPlaying ? (
            <span className="flex h-[14px] w-[13px] items-center justify-center gap-[3px]" aria-hidden="true">
              <span className="h-[12px] w-[3px] rounded-[1px] bg-current" />
              <span className="h-[12px] w-[3px] rounded-[1px] bg-current" />
            </span>
          ) : (
            <img src={playIcon} alt="" aria-hidden="true" className="h-[14px] w-[13px]" />
          )}
        </button>
        <span className="font-lato text-base leading-5 text-asteroid-514f56">
          {message.duration}
        </span>
      </div>

      <div className="flex h-7 min-w-0 flex-1 items-center" aria-hidden="true">
        <div className="flex shrink-0 items-center gap-[2px]">
          {(message.waveformBars || []).slice(0, 8).map((height, index) => (
            <span key={index} className="w-[2px] rounded-full bg-hydrocarbon opacity-80" style={{ height }} />
          ))}
        </div>
        <span className="ml-1 flex-1 border-b border-dotted border-hydrocarbon" />
      </div>

      <button
        type="button"
        onClick={downloadAudio}
        disabled={loading}
        className="shrink-0 disabled:opacity-50"
        aria-label="Download audio"
      >
        <img src={downloadIcon} alt="" className="h-[29px] w-[29px]" />
      </button>

      {error && <span role="alert" className="absolute left-2 top-full text-xs text-red-600">{error}</span>}
    </>
  );
};

const ImageAttachmentMessage = ({ message }) => {
  const [previewUrl, setPreviewUrl] = useState("");
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const loadPreview = useCallback(async () => {
    if (previewUrl) return previewUrl;
    setLoading(true);
    setError("");
    try {
      const blob = await downloadDoctorMessageAttachment(message.conversationId, message.id);
      const url = URL.createObjectURL(blob);
      setPreviewUrl(url);
      return url;
    } catch {
      setError("Unable to load image. Please try again.");
      return "";
    } finally {
      setLoading(false);
    }
  }, [message.conversationId, message.id, previewUrl]);

  useEffect(() => {
    const preloadTimer = window.setTimeout(() => {
      loadPreview();
    }, 0);
    return () => window.clearTimeout(preloadTimer);
  }, [loadPreview]);

  const openPreview = async () => {
    const url = await loadPreview();
    if (url) setIsPreviewOpen(true);
  };

  const downloadImage = async () => {
    const url = await loadPreview();
    if (!url) return;
    const link = document.createElement("a");
    link.href = url;
    link.download = message.fileName || `image-${message.id}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <>
      <div className="relative h-[108px] w-full max-w-[360px] overflow-hidden rounded-[10px] border border-ghost bg-orochimaru 640:h-[120px] 1024:h-[138px] 1024:max-w-[449px]">
        <button
          type="button"
          onClick={openPreview}
          disabled={loading}
          aria-label="Preview image attachment"
          className="flex h-full w-full flex-col items-center justify-center gap-3 px-3 text-center text-asteroid-514f56 disabled:opacity-70"
        >
          {previewUrl ? (
            <img src={previewUrl} alt={message.fileName || "Image attachment"} className="h-full w-full object-contain" />
          ) : (
            <>
              <img src={imageIcon} alt="" className="shrink-0" />
              <span className="font-lato text-sm 640:text-base 640:leading-5">
                {loading ? "Loading image…" : "Image unavailable"}
              </span>
            </>
          )}
        </button>
        {previewUrl && (
          <button
            type="button"
            onClick={downloadImage}
            aria-label="Download image"
            className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 shadow"
          >
            <img src={downloadIcon} alt="" className="h-6 w-6" />
          </button>
        )}
        {error && <span role="alert" className="absolute bottom-5 left-2 rounded bg-white px-1 text-xs text-red-600">{error}</span>}
        <div className="absolute bottom-1 right-2"><MessageFooter message={message} /></div>
      </div>

      {isPreviewOpen && previewUrl && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="Image preview">
          <div className="relative flex max-h-full max-w-full flex-col items-end gap-2 rounded-lg bg-white p-3">
            <div className="flex gap-2">
              <button type="button" onClick={downloadImage} className="rounded px-3 py-1 text-sm text-blue-700 hover:bg-gray-100">Download</button>
              <button type="button" onClick={() => setIsPreviewOpen(false)} aria-label="Close image preview" className="rounded px-3 py-1 text-xl leading-none hover:bg-gray-100">×</button>
            </div>
            <img src={previewUrl} alt={message.fileName || "Image attachment"} className="max-h-[80vh] max-w-[90vw] object-contain" />
          </div>
        </div>
      )}
    </>
  );
};

const DocumentAttachmentMessage = ({ message }) => {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  const downloadDocument = async () => {
    setDownloading(true);
    setError("");
    try {
      const blob = await downloadDoctorMessageAttachment(message.conversationId, message.id);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = message.fileName || `attachment-${message.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Document download nahi hua. Dobara try karo.");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="relative h-[124px] w-full max-w-[466px] rounded-[10px] border border-ghost bg-white 640:h-[135px]">
      <div className="absolute inset-x-2 top-2 flex h-[88px] items-center gap-2 rounded-[10px] bg-orochimaru px-3 640:top-[12px] 640:h-[98px] 640:gap-2.5 640:pl-4 640:pr-8">
        <img src={pdfIcon} alt="PDF" className="shrink-0" />
        <div className="flex-1">
          <p className="truncate font-lato text-sm text-asteroid-514f56 640:text-base 640:leading-6">{message.fileName}</p>
          <p className="font-lato text-sm text-asteroid-514f56 640:text-base 640:leading-6">{message.fileSize}</p>
        </div>
        <button type="button" onClick={downloadDocument} disabled={downloading} className="mr-2 shrink-0 disabled:opacity-50 640:mr-0" aria-label="Download document">
          <img src={downloadIcon} alt="" className="h-[29px] w-[29px]" />
        </button>
      </div>
      {error && <p role="alert" className="absolute bottom-5 left-3 text-xs text-red-600">{error}</p>}
      <div className="absolute bottom-px right-2"><MessageFooter message={message} /></div>
    </div>
  );
};

const MessageBubble = (props) => {

  //---------------------Message Data----------------//

  // Get the message details passed from Messages.jsx.
  const message = props.message;


  //---------------------Message Styling----------------//

  // Set message position and background according to the sender.
  let alignmentClass = "mr-auto items-start";
  let messageColorClass = "bg-white";
  let senderWidthClass = "640:max-w-[449px]";

  if (message.sender === "doctor") {
    alignmentClass = "ml-auto items-end";
    messageColorClass = "bg-soothing-baby-blue";
    senderWidthClass = "640:max-w-[449px]";
  }

  if (message.dateLabel) {
    senderWidthClass = "640:max-w-[670px]";
  }


  //---------------------Return UI----------------//

  return (
    <div className={"flex w-full flex-col " + alignmentClass}>


      {/*---------------------Text Message----------------*/}

      {message.type === "text" && (
        <div
          className={
            "relative w-fit min-w-[86px] max-w-[92%] rounded-[10px] border border-ghost px-3.5 py-2.5 640:min-h-[56px] 640:px-[22px] 640:py-[15px] " +
            senderWidthClass + " " + messageColorClass
          }
        >

          {/* Display the message text from dummy data. */}
          <p className="break-words font-lato text-[13px] leading-[18px] text-asteroid-514f56 640:text-base 640:leading-[22px]">
            {message.text}
          </p>

          {/* Display message time and read status. */}
          <div className="640:absolute 640:bottom-0 640:right-2">
            <MessageFooter message={message} />
          </div>

        </div>
      )}


      {/*---------------------Image Message----------------*/}

      {message.type === "image" && (
        <ImageAttachmentMessage message={message} />
      )}


      {/*---------------------Audio Message----------------*/}

      {message.type === "audio" && (
        <div className="relative h-[112px] w-full max-w-[380px] rounded-[10px] border border-ghost bg-white 640:h-[120px] 1024:h-[135px] 1024:max-w-[466px]">

          <div className="absolute inset-x-2 top-2 flex h-[72px] items-center gap-2 rounded-[10px] border border-soothing-baby-blue bg-soothing-baby-blue px-2 640:h-[82px] 640:gap-2 640:pl-2 640:pr-6 1024:top-[12px] 1024:h-[98px] 1024:gap-3">

            {/* Show doctor profile image with microphone icon. */}
            <div className="relative shrink-0">

              <img
                src={doctorAvatar}
                alt="Doctor"
                className="size-[44px] rounded-full object-cover 640:size-[56px] 1024:size-[66px]"
              />

              <img
                src={microphoneIcon}
                alt=""
                className="absolute -bottom-1 -right-1 h-[14px] w-[10px] object-contain"
              />

            </div>


            {/* Keep the original waveform layout and connect its controls to the API. */}
            <AudioMessage message={message} />


          </div>

          {/* Display message time below the audio. */}
          <div className="absolute bottom-px right-2">
            <MessageFooter message={message} />
          </div>

        </div>
      )}


      {/*---------------------Document Message----------------*/}

      {message.type === "file" && (
        <DocumentAttachmentMessage message={message} />
      )}

    </div>
  );
};

export default MessageBubble;
