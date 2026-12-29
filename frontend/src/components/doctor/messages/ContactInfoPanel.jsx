
import { useEffect, useState } from "react";
import closeIcon from "../../../assets/icons/admin/close.svg";
import imageIcon from "../../../assets/icons/doctor/image1.svg";
import audioIcon from "../../../assets/icons/doctor/audio.svg";
import pdfIcon from "../../../assets/icons/doctor/message_pdf_file.svg";
import downloadIcon from "../../../assets/icons/doctor/message_download.svg";
import { downloadDoctorMessageAttachment } from "../../../services/doctor/messagesApi";

const extractLinks = (messages) => {
  const links = new Map();
  const urlPattern = /https?:\/\/[^\s<>"')]+/gi;

  messages.filter((message) => message.type === "text").forEach((message) => {
    for (const match of message.text?.match(urlPattern) || []) {
      try {
        const url = new URL(match);
        if (url.protocol === "http:" || url.protocol === "https:") {
          links.set(url.href, { url: url.href, messageId: message.id });
        }
      } catch {
        // Ignore malformed URLs in message text.
      }
    }
  });

  return [...links.values()];
};

const SharedImageThumbnail = ({ message, onOpen }) => {
  const [src, setSrc] = useState("");

  useEffect(() => {
    let isMounted = true;
    let objectUrl = "";

    downloadDoctorMessageAttachment(message.conversationId, message.id)
      .then((blob) => {
        if (!isMounted) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [message.conversationId, message.id]);

  return (
    <button type="button" onClick={() => onOpen(message)} className="w-[92px] shrink-0 overflow-hidden rounded-lg bg-orochimaru text-left 640:w-[110px]" aria-label={`View ${message.fileName || "shared image"}`}>
      <div className="flex aspect-square items-center justify-center">
        {src ? <img src={src} alt={message.fileName || "Shared image"} className="h-full w-full object-cover" /> : <img src={imageIcon} alt="" className="h-6 w-6" />}
      </div>
      <span className="block truncate px-1.5 py-1 text-xs text-asteroid-53545b">{message.fileName || "Image"}</span>
    </button>
  );
};

const SharedAudioItem = ({ message, onDownload }) => {
  const [src, setSrc] = useState("");

  useEffect(() => {
    let isMounted = true;
    let objectUrl = "";

    downloadDoctorMessageAttachment(message.conversationId, message.id)
      .then((blob) => {
        if (!isMounted) return;
        objectUrl = URL.createObjectURL(blob);
        setSrc(objectUrl);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [message.conversationId, message.id]);

  return (
    <div className="w-[190px] shrink-0 rounded-lg bg-orochimaru p-2">
      <div className="mb-1 flex items-center gap-1.5 truncate text-xs text-asteroid-53545b">
        <img src={audioIcon} alt="" className="h-4 w-4 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{message.fileName || "Voice message"}</span>
        <button type="button" onClick={() => onDownload(message)} aria-label="Download voice message" className="shrink-0">
          <img src={downloadIcon} alt="" className="h-4 w-4" />
        </button>
      </div>
      {src ? <audio controls preload="none" src={src} className="h-8 w-full" aria-label="Shared voice message" /> : <span className="text-xs text-comfort-graphite">Loading audio…</span>}
    </div>
  );
};

const ContactInfoPanel = (props) => {

  //---------------------Patient Data----------------//

  // Get the selected patient's details from Messages.jsx.
  const conversation = props.conversation;
  const messages = props.messages || [];
  const mediaMessages = messages.filter((message) => message.type === "image" || message.type === "audio");
  const documentMessages = messages.filter((message) => message.type === "file");
  const sharedLinks = extractLinks(messages);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [selectedMediaUrl, setSelectedMediaUrl] = useState("");
  const [mediaError, setMediaError] = useState("");

  useEffect(() => {
    if (!selectedMedia) return undefined;

    let isMounted = true;
    let objectUrl = "";

    downloadDoctorMessageAttachment(selectedMedia.conversationId, selectedMedia.id)
      .then((blob) => {
        if (!isMounted) return;
        objectUrl = URL.createObjectURL(blob);
        setSelectedMediaUrl(objectUrl);
      })
      .catch(() => {
        if (isMounted) setMediaError("Image preview load nahi hui.");
      });

    return () => {
      isMounted = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [selectedMedia]);

  const downloadSharedDocument = async (message) => {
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
      setMediaError("File download nahi hui.");
    }
  };

  const openMediaPreview = (message) => {
    setSelectedMediaUrl("");
    setMediaError("");
    setSelectedMedia(message);
  };


  //---------------------Return UI----------------//

  return (
    <div className="flex h-full w-full flex-col overflow-x-hidden overflow-y-auto border-l border-ghost bg-white">

      {/*---------------------Close Button----------------*/}

      {/* Close the contact information panel when clicked. */}
      <div className="flex h-[46px] shrink-0 items-center justify-end px-3">

        <button
          type="button"
          onClick={props.onClose}
          aria-label="Close contact information"
          className="flex h-[36px] w-[36px] cursor-pointer items-center justify-center rounded-full hover:bg-cloud-gray"
        >
          <img
            src={closeIcon}
            alt=""
            className="h-[24px] w-[24px] object-contain"
          />
        </button>

      </div>


      {/*---------------------Patient Profile----------------*/}

      <div className="flex shrink-0 flex-col items-center px-5 pb-6 1536:pb-[25px]">

        {/* Patient Profile Image */}
        <img
          src={conversation.avatar}
          alt={conversation.name}
          className="size-[112px] rounded-full object-cover 640:size-[144px] 1536:size-[208px]"
        />

        {/* Patient Name */}
        <h2 className="mt-4 text-center font-poppins text-xl font-semibold text-ink-black 640:text-2xl 1536:mt-[26px] 1536:font-lato 1536:text-[35px] 1536:leading-[42px]">
          {conversation.name}
        </h2>

        {/* Patient Online Status */}
        <p className="mt-1 font-lato text-sm text-comfort-graphite 1536:text-[20px] 1536:leading-6">
          {conversation.online ? "Online" : "Offline"}
        </p>

      </div>


      {/*---------------------Media, Links and Documents----------------*/}

      <div className="px-3 pb-5 640:px-4 1536:px-[22px]">

        <h3 className="border-b border-message-divider pb-2 font-lato text-sm text-asteroid-53545b 640:text-base 1536:text-[20px]">
          Media, links and docs
        </h3>

        <div className="mt-3 space-y-4">
          <section>
            <h4 className="mb-2 font-lato text-xs font-semibold text-asteroid-53545b">Media ({mediaMessages.length})</h4>
            {mediaMessages.length ? (
              <div className="flex w-full gap-2 overflow-x-auto pb-1">
                {mediaMessages.map((message) => (
                  message.type === "image" ? (
                    <SharedImageThumbnail key={message.id} message={message} onOpen={openMediaPreview} />
                  ) : <SharedAudioItem key={message.id} message={message} onDownload={downloadSharedDocument} />
                ))}
              </div>
            ) : <p className="text-xs text-comfort-graphite">No media shared yet.</p>}
          </section>

          <section>
            <h4 className="mb-2 font-lato text-xs font-semibold text-asteroid-53545b">Documents ({documentMessages.length})</h4>
            {documentMessages.length ? (
              <div className="space-y-2">
                {documentMessages.map((message) => (
                  <div key={message.id} className="flex min-w-0 items-center gap-2 rounded-lg border border-ghost p-2">
                    <img src={pdfIcon} alt="" className="h-6 w-6 shrink-0" />
                    <span className="min-w-0 flex-1 truncate text-xs text-asteroid-53545b">{message.fileName || "Attachment"}</span>
                    <button type="button" onClick={() => downloadSharedDocument(message)} aria-label={`Download ${message.fileName || "document"}`} className="shrink-0">
                      <img src={downloadIcon} alt="" className="h-5 w-5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : <p className="text-xs text-comfort-graphite">No documents shared yet.</p>}
          </section>

          <section>
            <h4 className="mb-2 font-lato text-xs font-semibold text-asteroid-53545b">Links ({sharedLinks.length})</h4>
            {sharedLinks.length ? (
              <div className="space-y-1">
                {sharedLinks.map(({ url, messageId }) => (
                  <a key={`${messageId}-${url}`} href={url} target="_blank" rel="noopener noreferrer" className="block truncate text-xs text-blue-700 underline">{url}</a>
                ))}
              </div>
            ) : <p className="text-xs text-comfort-graphite">No links shared yet.</p>}
          </section>
          {mediaError && <p role="alert" className="text-xs text-red-600">{mediaError}</p>}
        </div>

      </div>


      {/*---------------------Encryption Information----------------*/}

      <div className="px-3 pb-4 640:px-4 1536:px-[22px]">

        <h3 className="border-b border-message-divider pb-2 font-lato text-sm text-asteroid-53545b 640:text-base 1536:text-[20px]">
          Encryption
        </h3>

        {/* Show the encryption information in a highlighted box. */}
        <p className="mt-3 rounded-xl border border-khaki bg-vibrant-cream p-3 font-lato text-sm leading-5 text-asteroid-53545b">
          Messages are end to end encrypted. Only the people in this
          chat can read, listen to or share them.
        </p>

      </div>


      {/*---------------------Emergency Information----------------*/}

      <div className="px-3 pb-5 640:px-4 1536:px-[22px]">

        <h3 className="border-b border-message-divider pb-2 font-lato text-sm text-asteroid-53545b 640:text-base 1536:text-[20px]">
          Emergency information
        </h3>

        {/* Show the emergency notice in a highlighted box. */}
        <p className="mt-3 rounded-xl border border-american-pink bg-spicy-pastel-pink-ffc9c9 p-3 font-lato text-sm leading-5 text-message-notice">
          Messages are not monitored for emergencies. In case of
          emergency, contact local emergency services.
        </p>

      </div>

      {selectedMedia && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="Shared image preview">
          <div className="flex max-h-full max-w-full flex-col items-end gap-2 rounded-lg bg-white p-3">
            <div className="flex gap-2">
              <button type="button" onClick={() => downloadSharedDocument(selectedMedia)} className="rounded px-3 py-1 text-sm text-blue-700 hover:bg-gray-100">Download</button>
              <button type="button" onClick={() => setSelectedMedia(null)} aria-label="Close image preview" className="rounded px-3 py-1 text-xl leading-none hover:bg-gray-100">×</button>
            </div>
            {selectedMediaUrl ? (
              <img src={selectedMediaUrl} alt={selectedMedia.fileName || "Shared image"} className="max-h-[80vh] max-w-[90vw] object-contain" />
            ) : <p className="p-8 text-sm text-comfort-graphite">{mediaError || "Loading image…"}</p>}
          </div>
        </div>
      )}

    </div>
  );
};

export default ContactInfoPanel;
