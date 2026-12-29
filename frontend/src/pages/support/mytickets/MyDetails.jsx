// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { dummyTickets } from "../../../data/support/MyTickets.js";
import { defaultMessages } from "../../../data/support/TicketMessages.js";
import arrowLeftIcon from "../../../assets/icons/support/arrow_left_icon.svg";
import SupportMessageThread from "../../../components/support/SupportMessageThread.jsx";
import {
  fetchMyTicketDetails,
  getSupportToken,
  sendMyTicketReply,
} from "../../../services/support/mySupportApi.js";

const THREAD_STORAGE_KEY = "support_ticket_threads_v1";

const STATUS_TEXT_COLOR = {
  open: "text-azul",
  "in progress": "text-retro-vibe",
  resolved: "text-liberty-green",
  closed: "text-whero-red",
};

const initialLocalMessages = defaultMessages.map((msg) => ({
  ...msg,
  isUser: msg.sender === "user",
  sender: msg.sender === "user" ? "You" : "Support",
}));

const formatCurrentTime = () =>
  new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

const readStoredThreads = () => {
  try {
    const raw = localStorage.getItem(THREAD_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

// -------------------------------------------------------- Component -----------------------------------------------//
const MyDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { ticketId } = useParams();
  const hasToken = Boolean(getSupportToken());

  const fallbackTicket =
    location.state?.ticket ||
    dummyTickets.find(
      (item) => item.id.toLowerCase() === String(ticketId || "").toLowerCase()
    ) ||
    null;

  const [apiTicket, setApiTicket] = useState(null);
  const [apiMessages, setApiMessages] = useState([]);
  const [threadsByTicket, setThreadsByTicket] = useState(readStoredThreads);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  useEffect(() => {
    if (!hasToken || !ticketId) return undefined;

    let active = true;

    (async () => {
      await Promise.resolve();
      if (!active) return;

      setLoading(true);
      setError("");

      try {
        const response = await fetchMyTicketDetails(ticketId);
        if (!active) return;
        setApiTicket(response.data?.ticket || null);
        setApiMessages(Array.isArray(response.data?.messages) ? response.data.messages : []);
      } catch (err) {
        if (!active) return;
        setApiTicket(null);
        setApiMessages([]);
        setError(err.message || "Unable to load ticket details");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [hasToken, ticketId]);

  const activeTicket = hasToken ? apiTicket : fallbackTicket;
  const threadKey = activeTicket?.ticket_code || activeTicket?.id || ticketId;
  const localMessages = Array.isArray(threadsByTicket[threadKey])
    ? threadsByTicket[threadKey]
    : initialLocalMessages;
  const messages = hasToken ? apiMessages : localMessages;

  const handleSendMessage = async (text) => {
    setSendError("");

    if (!hasToken) {
      const nextMsg = {
        id: Date.now(),
        sender: "You",
        time: formatCurrentTime(),
        text,
        isUser: true,
      };
      const nextMessages = [...localMessages, nextMsg];
      const nextThreads = { ...threadsByTicket, [threadKey]: nextMessages };
      setThreadsByTicket(nextThreads);
      try {
        localStorage.setItem(THREAD_STORAGE_KEY, JSON.stringify(nextThreads));
      } catch {
        // Ignore storage quota errors
      }
      return true;
    }

    setSending(true);
    try {
      const response = await sendMyTicketReply(ticketId, { message: text });
      if (response.data) {
        setApiMessages((prev) => [...prev, response.data]);
      }
      const refreshed = await fetchMyTicketDetails(ticketId);
      setApiTicket(refreshed.data?.ticket || null);
      setApiMessages(Array.isArray(refreshed.data?.messages) ? refreshed.data.messages : []);
      return true;
    } catch (err) {
      setSendError(err.message || "Failed to send message");
      return false;
    } finally {
      setSending(false);
    }
  };

  const goBack = () => navigate("/support/my-tickets");
  const statusColorClass =
    STATUS_TEXT_COLOR[String(activeTicket?.status || "").toLowerCase()] || "text-azul";

  return (
    <div className="w-full max-w-[96%] mx-auto bg-white px-3 py-4 pb-28 md:px-5 md:pt-6 md:pb-16 flex flex-col gap-5 font-poppins">
      {loading && (
        <div className="rounded-2xl bg-venerable-white p-6 text-sm text-dim-grey">
          Loading ticket details...
        </div>
      )}

      {!loading && error && (
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-venerable-white p-6">
          <p className="text-sm text-whero-red">{error}</p>
          <button
            type="button"
            onClick={goBack}
            className="cursor-pointer rounded-xl bg-biloxi-blue px-5 py-2 text-sm text-white hover:bg-primaryBlueHover"
          >
            Back to My Tickets
          </button>
        </div>
      )}

      {!loading && !error && !activeTicket && (
        <div className="flex flex-col items-start gap-4 rounded-2xl bg-venerable-white p-6">
          <p className="text-sm text-dim-grey">Ticket not found.</p>
          <button
            type="button"
            onClick={goBack}
            className="cursor-pointer rounded-xl bg-biloxi-blue px-5 py-2 text-sm text-white hover:bg-primaryBlueHover"
          >
            Back to My Tickets
          </button>
        </div>
      )}

      {!loading && activeTicket && (
        <>
          {/* ----------------------------------------------- Back Button & Summary Card ----------------------------------------------- */}
          <div className="w-full flex flex-col gap-5 font-poppins">
            <div className="w-full flex items-center justify-end">
              <button
                type="button"
                onClick={goBack}
                className="flex items-center gap-2 font-lato text-base sm:text-lg text-azul cursor-pointer bg-transparent"
              >
                <img src={arrowLeftIcon} alt="Back" className="w-5 h-5 sm:w-6 sm:h-6 object-contain" />
                <p>Back</p>
              </button>
            </div>

            <div className="w-full max-w-[752px] bg-venerable-white rounded-2xl border-r-[6px] border-woven-cashmere py-8 px-6 flex flex-col gap-2.5">
              <div className="font-lato font-medium text-xl sm:text-2xl text-blackberry-black">
                Ticket ID : {activeTicket.ticket_code || activeTicket.id}
              </div>

              <div className={`font-lato font-semibold text-lg sm:text-xl ${statusColorClass}`}>
                Status : {activeTicket.status}
              </div>

              <div className="font-lato font-normal text-[22px] text-shadow-gargoyle">
                Category : {activeTicket.category}
              </div>

              <div className="font-lato font-normal text-[22px] text-shadow-gargoyle">
                Created Date : {activeTicket.createdDate}
              </div>
            </div>
          </div>

          <SupportMessageThread
            ticket={activeTicket}
            messages={messages}
            onSendMessage={handleSendMessage}
            sending={sending}
            sendError={sendError}
          />
        </>
      )}
    </div>
  );
};

export default MyDetails;
