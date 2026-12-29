// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import sendIcon from "../../assets/images/send_final.png";
import clipIcon from "../../assets/icons/support/clip_icon.svg";
import messageIcon from "../../assets/icons/support/notimessage_icon.svg";
import warningIcon from "../../assets/icons/support/warning_icon.svg";
import SupportEditForm from "./SupportEditForm.jsx";
import { sampleTicketMessages } from "../../data/support/SupportTicketsData.js";
import userAvatar from "../../assets/images/doctor/male.png";

const SupportMessageThread = ({
  ticket,
  messages,
  onSendMessage,
  sending = false,
  sendError = "",
  onSaveSuccess,
  onCancel,
  showStaffControls = true,
  ticketAttachments = [],
  onDownloadAttachment,
  allowAssignment = true,
  allowedStatusOptions,
  staffSaveError = "",
}) => {
  // -------------------------------------------------------- Route & State ----------------------------------------------------//
  const location = useLocation();
  const isMyTickets = location.pathname.includes("my-tickets");
  const isInteractive = typeof onSendMessage === "function";
  const isClosed = String(ticket?.status || "").toLowerCase() === "closed";

  const [messageText, setMessageText] = useState("");
  const [attachment, setAttachment] = useState(null);
  const [submitError, setSubmitError] = useState("");
  const fileInputRef = useRef(null);

  const threadMessages = Array.isArray(messages) ? messages : sampleTicketMessages;

  const handleSubmit = async () => {
    if (!isInteractive || isClosed || sending) return;

    const trimmed = messageText.trim();
    if (!trimmed && !attachment) return;

    setSubmitError("");
    try {
      const ok = await onSendMessage(trimmed, attachment);
      if (ok !== false) {
        setMessageText("");
        setAttachment(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    } catch (error) {
      setSubmitError(error?.response?.data?.message || "Could not send your message. Please try again.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) setAttachment(file);
  };

  return (
    <div className="w-full flex flex-col gap-5 font-poppins">

      {/* ----------------------------------------------- Message Thread Container ----------------------------------------------- */}
      <div className="w-full bg-venerable-white rounded-2xl p-4 sm:p-5 flex flex-col gap-4">
        <h2 className="font-poppins font-medium text-lg sm:text-xl text-black px-2">
          Message Thread
        </h2>

        {/* ----------------------------------------------- Chat Box ----------------------------------------------- */}
        <div className="w-full bg-white rounded-2xl py-4 sm:py-6 px-3 sm:px-6 md:px-8 xl:px-12 flex flex-col">

          {/* ----------------------------------------------- Messages List ----------------------------------------------- */}
          <div className="w-full flex flex-col gap-4">
            {threadMessages.length === 0 && (
              <p className="py-4 text-center font-lato text-sm text-dim-grey">
                No messages yet. Send a message below to start the conversation.
              </p>
            )}

            {threadMessages.map((msg) => {
              const messageAttachments = msg.attachments || [];
              const attachmentContent = messageAttachments.length ? (
                <div className="mt-2 flex flex-col gap-2">
                  {messageAttachments.map((file) => <button key={file.id} type="button" onClick={() => onDownloadAttachment?.(file)} className="max-w-full truncate text-left text-sm underline underline-offset-2">Download {file.name}</button>)}
                </div>
              ) : null;
              if (!msg.isUser) {
                return (
                  <div key={msg.id} className="w-full flex flex-row-reverse items-start gap-3 sm:gap-5">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden shrink-0 border border-bellflower-blue">
                      <img src={userAvatar} alt="Doctor" className="w-full h-full object-cover" />
                    </div>
                    <div className="flex flex-col items-end gap-1.5 max-w-[85%] sm:max-w-[75%]">
                      <span className="font-lato text-xs sm:text-sm text-rainy-grey px-2">
                        {msg.time}
                      </span>
                      <div className="w-fit min-h-[40px] flex items-center px-4 py-2.5 rounded-xl font-lato text-sm sm:text-base bg-azul text-white">
                        <span>{msg.text || msg.message}</span>
                      </div>
                      {attachmentContent}
                    </div>
                  </div>
                );
              }

              // Aligns user messages to the left with sender name and timestamp
              return (
                <div key={msg.id} className="w-full flex items-start gap-3 sm:gap-5">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden shrink-0 border border-bellflower-blue">
                    <img src={userAvatar} alt="User" className="w-full h-full object-cover" />
                  </div>
                  <div className="flex flex-col items-start gap-1.5 max-w-[85%] sm:max-w-[75%]">
                    <div className="flex w-full min-w-44 items-center justify-between gap-4 px-2 font-lato">
                      <span className="text-sm sm:text-base text-black font-medium">
                        {msg.sender}
                      </span>
                      <span className="text-xs sm:text-sm text-rainy-grey">
                        {msg.time}
                      </span>
                    </div>
                    <div className="w-fit min-h-[40px] flex items-center px-4 py-2.5 rounded-xl font-lato text-sm sm:text-base bg-white border border-lilac-murmur text-black shadow-xs">
                      <span>{msg.text || msg.message}</span>
                    </div>
                    {attachmentContent}
                  </div>
                </div>
              );
            })}
            {ticketAttachments.length > 0 && <div className="flex flex-col gap-2 border-t border-child-of-light pt-3"><span className="text-xs font-medium text-dim-grey">Ticket attachments</span>{ticketAttachments.map((file) => <button key={file.id} type="button" onClick={() => onDownloadAttachment?.(file)} className="w-fit max-w-full truncate text-left text-sm text-azul underline underline-offset-2">Download {file.name}</button>)}</div>}
          </div>

          {attachment && (
            <div className="mt-4 flex items-center justify-between rounded-lg border border-bellflower-blue bg-venerable-white px-3 py-1.5 text-xs sm:text-sm text-liberty-blue">
              <span className="truncate">Selected file: {attachment.name}</span>
              <button
                type="button"
                onClick={() => {
                  setAttachment(null);
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="ml-3 cursor-pointer text-whero-red hover:underline shrink-0"
              >
                Remove
              </button>
            </div>
          )}

          {(sendError || submitError) && (
            <p role="alert" className="mt-4 font-lato text-xs sm:text-sm text-whero-red">{sendError || submitError}</p>
          )}

          {/* ----------------------------------------------- Message Input Bar ----------------------------------------------- */}
          <div className="w-full h-12 sm:h-14 rounded-lg border border-overcast-concrete px-3 sm:px-4 flex items-center justify-between bg-white gap-2 mt-6">
            {/* Message icon and text input field */}
            <div className="flex items-center gap-3 sm:gap-4 flex-1">
              <img src={messageIcon} alt="" className="w-5 h-5 sm:w-6 sm:h-6 object-contain shrink-0" />
              <input
                type="text"
                value={messageText}
                disabled={isInteractive && (isClosed || sending)}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isInteractive && isClosed ? "This ticket is closed" : "Type a message..."}
                className="w-full font-lato text-sm sm:text-base text-black placeholder:text-black outline-none disabled:cursor-not-allowed disabled:opacity-60"
              />
            </div>

            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Attachment, voice, and send action buttons */}
            <div className="flex items-center gap-3 sm:gap-4 shrink-0">
              <button
                type="button"
                disabled={isInteractive && (isClosed || sending)}
                onClick={() => fileInputRef.current?.click()}
                className="w-5 h-5 sm:w-6 sm:h-6 cursor-pointer disabled:opacity-40"
              >
                <img src={clipIcon} alt="Attach" className="w-full h-full object-contain" />
              </button>
              <button
                type="button"
                disabled={isInteractive && (isClosed || sending || (!messageText.trim() && !attachment))}
                onClick={handleSubmit}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-azul flex items-center justify-center cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
              >
                <img src={sendIcon} alt="Send" className="w-4 h-4 object-contain" />
              </button>
            </div>
          </div>

        </div>
      </div>

      {/* ----------------------------------------------- Bottom Section: Warning or Edit Form ----------------------------------------------- */}
      {/* Shows medical disclaimer on user's my-tickets view, otherwise renders staff edit form */}
      {!showStaffControls || isMyTickets ? (
        <div className="w-full flex items-start sm:items-center gap-3 sm:gap-4 rounded-xl border-l-4 border-bicycle-yellow bg-glamour-white p-4 sm:p-5">
          <img src={warningIcon} alt="warning" className="h-6 w-6 sm:h-7 sm:w-7 shrink-0 object-contain" />
          <p className="font-poppins font-medium text-xs sm:text-sm md:text-base leading-relaxed text-korichnewyi-brown">
            Support is for platform-related issues only. Not for medical emergencies or medical advice.
          </p>
        </div>
      ) : (
        <SupportEditForm
          ticket={ticket}
          onSaveSuccess={onSaveSuccess}
          onCancel={onCancel}
          allowAssignment={allowAssignment}
          allowedStatusOptions={allowedStatusOptions}
          saveError={staffSaveError}
        />
      )}

    </div>
  );
};

export default SupportMessageThread;
