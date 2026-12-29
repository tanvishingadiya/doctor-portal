/* Messages tab imports */
import { useEffect, useState } from "react";
import patientAvatar from "../../../../assets/images/doctor/patient_avatar.png";
import doctorAvatar from "../../../../assets/images/doctor/standard_doctor_avatar.png";

import messageIcon from "../../../../assets/icons/support/messagebar_icon.svg";
import attachIcon from "../../../../assets/icons/patient/attachment.svg";
import micIcon from "../../../../assets/icons/patient/microphone.svg";
import sendIcon from "../../../../assets/icons/support/send_icon.svg";

import {
  getMessages,
  sendMessage,
} from "../../../../services/patient/appointmentservice";

// One chat message: "patient" = right side (blue), "doctor"/"support" = left side (white)
const ChatBubble = ({ message }) => {
  const isMine = message.sender_role === "patient";

  return (
    <div className={`flex items-start gap-2 ${isMine ? "flex-row-reverse" : ""}`}>
      <img
        src={isMine ? patientAvatar : doctorAvatar}
        alt=""
        className="h-9 w-9 shrink-0 rounded-full object-cover sm:h-[50px] sm:w-[50px]"
      />

      <p
        className={`mt-3 max-w-[80%] rounded-[8px] px-4 py-2 font-poppins text-[14px] leading-6 sm:px-5 sm:text-[16px] ${
          isMine ? "bg-azul text-white" : "border border-lilac-murmur bg-white text-noble-black"
        }`}
      >
        {message.message_text}
      </p>
    </div>
  );
};

const MessagesTab = ({ appointmentId }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        const rows = await getMessages(appointmentId);
        if (active) setMessages(rows);
      } finally {
        if (active) setLoading(false);
      }
    };
    if (appointmentId) load();
    return () => {
      active = false;
    };
  }, [appointmentId]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!draft.trim() || sending) return;

    try {
      setSending(true);
      const created = await sendMessage(appointmentId, draft.trim());
      setMessages((prev) => [...prev, created]);
      setDraft("");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="flex min-w-0 flex-col gap-[17px] rounded-2xl bg-cloud-break px-[10px] py-5">
      <h3 className="font-poppins text-[20px] font-medium leading-[30px] text-noble-black">
        Chat Support
      </h3>

      <div className="flex min-w-0 flex-col gap-6 rounded-2xl bg-white px-4 py-6 sm:px-[41px]">
        {loading ? (
          <p className="text-center font-poppins text-sm text-dim-grey">
            Loading messages...
          </p>
        ) : messages.length === 0 ? (
          <p className="text-center font-poppins text-sm text-dim-grey">
            No messages yet. Start a conversation below.
          </p>
        ) : (
          messages.map((message) => (
            <ChatBubble key={message.message_id} message={message} />
          ))
        )}

        {/* "Type a message" box at the bottom */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-3 rounded-[10px] border border-rainy-grey bg-white px-4 py-3"
        >
          <img src={messageIcon} alt="" className="h-5 w-5 shrink-0" />

          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type a message..."
            className="min-w-0 flex-1 bg-transparent font-poppins text-[14px] text-noble-black outline-none placeholder:text-santas-grey"
          />

          <img src={attachIcon} alt="" className="h-5 w-5 shrink-0" />
          <img src={micIcon} alt="" className="h-5 w-5 shrink-0" />

          <button
            type="submit"
            disabled={sending || !draft.trim()}
            className="shrink-0 cursor-pointer rounded-full p-0 disabled:opacity-50"
          >
            <img src={sendIcon} alt="Send" className="h-7 w-7" />
          </button>
        </form>
      </div>
    </section>
  );
};

export default MessagesTab;
