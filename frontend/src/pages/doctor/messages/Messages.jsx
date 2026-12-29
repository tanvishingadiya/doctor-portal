import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { useLocation } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import ConversationSidebar from "../../../components/doctor/messages/ConversationSidebar";
import ChatHeader from "../../../components/doctor/messages/ChatHeader";
import MessageBubble from "../../../components/doctor/messages/MessageBubble";
import ContactInfoPanel from "../../../components/doctor/messages/ContactInfoPanel";
import MessageComposer from "../../../components/doctor/messages/MessageComposer";

import emptyMessagesImage from "../../../assets/images/doctor/messages_empty_state.png";
import defaultAvatar from "../../../assets/images/doctor/patient_avatar.png";

import { authStore } from "../../../services/store/authStore";
import {
  listDoctorConversations,
  listDoctorAssignedPatients,
  listAllDoctorMessages,
  listDoctorMessages,
  markDoctorConversationRead,
  createDoctorConversation,
  uploadDoctorMessageAttachment,
} from "../../../services/doctor/messagesApi";

const formatTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit",
  });
};

const formatFileSize = (sizeBytes) => {
  if (!sizeBytes) return "";

  if (sizeBytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(sizeBytes / 1024))} KB`;
  }

  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
};

const formatDuration = (durationMs) => {
  if (!durationMs) return "0:00";

  const totalSeconds = Math.floor(durationMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = String(totalSeconds % 60).padStart(2, "0");

  return `${minutes}:${seconds}`;
};

const Messages = () => {
  const location = useLocation();
  const patientId = location.state?.patientId;
  const queryClient = useQueryClient();
  const socketRef = useRef(null);
  const messagesContainerRef = useRef(null);

  const [selectedConversationId, setSelectedConversationId] = useState(null);
  const [isExpanded, setIsExpanded] = useState(true);
  const [mobileChatOpen, setMobileChatOpen] = useState(Boolean(patientId));
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);
  const [sendError, setSendError] = useState("");
  const [onlineUserIds, setOnlineUserIds] = useState(() => new Set());
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [presenceFilter, setPresenceFilter] = useState("all");
  const activeConversationIdRef = useRef(null);
  const pendingScrollRestoreRef = useRef(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setSearchTerm(searchInput.trim()), 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const [dismissed, setDismissed] = useState(false);
  const direct = Boolean(patientId && !dismissed && selectedConversationId == null);
  const target = useQuery({
    queryKey: ["doctor", "open-chat", authStore.getSession()?.sessionId, location.key, patientId],
    queryFn: () => createDoctorConversation(patientId),
    enabled: direct,
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  });
  const pinnedId = direct ? target.data?.id : undefined;
  const conversationsQuery = useQuery({
    queryKey: ["doctor", "messages", "conversations", searchTerm, activeFilter, pinnedId],
    enabled: !direct || Boolean(pinnedId),
    queryFn: () =>
      listDoctorConversations({
        search: searchTerm,
        unreadOnly: activeFilter === "unread",
        pinnedId,
      }),
  });

  const assignedPatientsQuery = useQuery({
    queryKey: ["doctor", "messages", "assigned-patients"],
    queryFn: listDoctorAssignedPatients,
    enabled: activeFilter === "patients",
  });

  const visiblePatients = (assignedPatientsQuery.data || []).filter((patient) => {
    const name = `${patient.first_name || ""} ${patient.last_name || ""}`.toLowerCase();
    const patientId = String(patient.patient_id || "");
    const query = searchTerm.toLowerCase();
    return !query || name.includes(query) || patientId.includes(query);
  });

  const conversations = (conversationsQuery.data || []).map((conversation) => ({
    ...conversation,
    avatar: defaultAvatar,
    online: onlineUserIds.has(Number(conversation.peerUserId)),
    time: formatTime(conversation.lastMessageAt),
    isPatient: true,
  }));
  const visibleConversations = conversations.filter((conversation) => {
    if (presenceFilter === "online") return conversation.online;
    if (presenceFilter === "offline") return !conversation.online;
    return true;
  });
  // Never load or mark the first unrelated thread as read on a patient redirect.
  const activeConversationId = direct
    ? conversations.find(row => row.id === pinnedId && String(row.peerId) === String(patientId))?.id ?? null
    : conversations.find(row => row.id === selectedConversationId)?.id ?? conversations[0]?.id ?? null;
  const conversationIdsKey = conversations.map(({ id }) => id).join(",");

  useEffect(() => {
    activeConversationIdRef.current = activeConversationId;
  }, [activeConversationId]);

  const activeConversation =
    conversations.find(
      (conversation) => conversation.id === activeConversationId,
    ) || null;

  const messagesQuery = useQuery({
    queryKey: ["doctor", "messages", "history", activeConversationId],
    queryFn: () => listDoctorMessages(activeConversationId),
    enabled: Boolean(activeConversationId),
  });

  const sharedMessagesQuery = useQuery({
    queryKey: ["doctor", "messages", "shared-history", activeConversationId],
    queryFn: () => listAllDoctorMessages(activeConversationId),
    enabled: Boolean(activeConversationId && showContactInfo),
  });

  useEffect(() => {
    if (!activeConversationId) return;

    markDoctorConversationRead(activeConversationId)
      .then(() =>
        queryClient.invalidateQueries({
          queryKey: ["doctor", "messages", "conversations"],
        }),
      )
      .catch((error) => {
        console.error("Could not mark conversation as read:", error);
      });
  }, [activeConversationId, queryClient]);

  useEffect(() => {
    const token = authStore.getToken();

    if (!token || !conversationIdsKey) return undefined;

    const socketUrl = (
      import.meta.env.VITE_API_BASE_URL || "http://localhost:5000"
    ).replace(/\/+$/, "");

    const socket = io(socketUrl, {
      auth: { token },
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      setSocketConnected(true);
      setSendError("");

      conversationIdsKey.split(",").filter(Boolean).forEach((conversationId) => {
        socket.emit("conversation:join", { conversationId });
      });
    });

    socket.on("disconnect", () => {
      setSocketConnected(false);
      setOnlineUserIds(new Set());
    });

    socket.on("connect_error", (error) => {
      setSocketConnected(false);
      setOnlineUserIds(new Set());
      setSendError(error.message || "Message server se connect nahi hua.");
    });

    socket.on("message:new", (message) => {
      const conversationId = Number(message.conversationId);
      const historyKey = ["doctor", "messages", "history", conversationId];

      if (conversationId === Number(activeConversationIdRef.current)) {
        queryClient.setQueryData(historyKey, (current) => {
          if (!current) return current;
          if (current.messages.some((item) => item.id === message.id)) return current;
          return { ...current, messages: [...current.messages, message] };
        });
      } else {
        queryClient.invalidateQueries({ queryKey: historyKey });
      }

      queryClient.invalidateQueries({
        queryKey: ["doctor", "messages", "shared-history", conversationId],
      });

      queryClient.invalidateQueries({
        queryKey: ["doctor", "messages", "conversations"],
      });
    });

    socket.on("presence:update", ({ userId, online }) => {
      const peerUserId = Number(userId);
      if (!Number.isSafeInteger(peerUserId)) return;

      setOnlineUserIds((current) => {
        const next = new Set(current);
        if (online) next.add(peerUserId);
        else next.delete(peerUserId);
        return next;
      });
    });

    socket.on("conversation:read", () => {
      queryClient.invalidateQueries({
        queryKey: ["doctor", "messages", "conversations"],
      });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      setSocketConnected(false);
    };
  }, [conversationIdsKey, queryClient]);

  const handleSendMessage = (text) =>
    new Promise((resolve) => {
      const socket = socketRef.current;

      if (!socket?.connected || !activeConversationId) {
        setSendError("Message server se connect nahi hai.");
        resolve(false);
        return;
      }

      setSendError("");

      socket.timeout(10000).emit(
        "message:send",
        {
          conversationId: activeConversationId,
          text,
        },
        (timeoutError, result) => {
          if (timeoutError || !result?.success) {
            setSendError(
              result?.message || "Message send nahi hua. Dobara try karo.",
            );
            resolve(false);
            return;
          }

          queryClient.invalidateQueries({
            queryKey: [
              "doctor",
              "messages",
              "history",
              activeConversationId,
            ],
          });

          queryClient.invalidateQueries({
            queryKey: ["doctor", "messages", "conversations"],
          });

          resolve(true);
        },
      );
    });

  const handleSendAttachment = async (file, durationMs) => {
    if (!activeConversationId) {
      setSendError("Pehle conversation select karo.");
      return false;
    }

    try {
      setSendError("");
      await uploadDoctorMessageAttachment(activeConversationId, file, durationMs);
      await queryClient.invalidateQueries({
        queryKey: ["doctor", "messages", "history", activeConversationId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["doctor", "messages", "shared-history", activeConversationId],
      });
      await queryClient.invalidateQueries({
        queryKey: ["doctor", "messages", "conversations"],
      });
      return true;
    } catch (error) {
      setSendError(
        error.response?.data?.message || error.message || "Attachment upload nahi hua.",
      );
      return false;
    }
  };

  const loadOlderMessages = async () => {
    const history = messagesQuery.data;
    const conversationId = activeConversationId;
    const messageBox = messagesContainerRef.current;

    if (!history?.nextBeforeId || !conversationId || isLoadingOlder) return;

    if (messageBox) {
      pendingScrollRestoreRef.current = {
        conversationId,
        scrollHeight: messageBox.scrollHeight,
        scrollTop: messageBox.scrollTop,
      };
    }

    setIsLoadingOlder(true);
    try {
      const olderPage = await listDoctorMessages(conversationId, {
        beforeId: history.nextBeforeId,
        limit: 50,
      });
      if (olderPage.messages.length === 0) {
        pendingScrollRestoreRef.current = null;
      }

      queryClient.setQueryData(
        ["doctor", "messages", "history", conversationId],
        (current) => {
          if (!current) return olderPage;
          const existingIds = new Set(current.messages.map((message) => message.id));
          const uniqueOlderMessages = olderPage.messages.filter(
            (message) => !existingIds.has(message.id),
          );
          return {
            messages: [...uniqueOlderMessages, ...current.messages],
            nextBeforeId: olderPage.nextBeforeId,
          };
        },
      );
    } catch (error) {
      pendingScrollRestoreRef.current = null;
      setSendError(error.response?.data?.message || "Older messages load nahi huye.");
    } finally {
      setIsLoadingOlder(false);
    }
  };

  const getMessageDateLabel = (value) => {
  const messageDate = new Date(value);
  if (Number.isNaN(messageDate.getTime())) return null;

  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const messageUtc = Date.UTC(
    messageDate.getFullYear(),
    messageDate.getMonth(),
    messageDate.getDate(),
  );
  const daysAgo = Math.round((todayUtc - messageUtc) / 86400000);

  if (daysAgo === 0) return "Today";
  if (daysAgo === 1) return "Yesterday";
  return messageDate.toLocaleDateString([], {
    month: "short",
    day: "numeric",
    ...(messageDate.getFullYear() === now.getFullYear() ? {} : { year: "numeric" }),
  });
};

const rawMessages = messagesQuery.data?.messages || [];
const activeMessages = rawMessages.map((message, index) => {
  const dateLabel = getMessageDateLabel(message.createdAt);
  const previousDateLabel = index > 0
    ? getMessageDateLabel(rawMessages[index - 1].createdAt)
    : null;

  return {
    ...message,
    sender: String(message.sender || "").toLowerCase(),
    time: formatTime(message.createdAt),
    dateLabel: dateLabel && dateLabel !== previousDateLabel ? dateLabel : null,
    read: Boolean(message.readAt),
    fileSize: formatFileSize(message.sizeBytes),
    duration: formatDuration(message.durationMs),
    waveformBars: [12, 19, 15, 24, 17, 22, 13, 18],
  };
});

  useLayoutEffect(() => {
    const messageBox = messagesContainerRef.current;

    if (messageBox) {
      const restore = pendingScrollRestoreRef.current;
      if (restore && restore.conversationId === activeConversationId) {
        messageBox.scrollTop =
          restore.scrollTop + (messageBox.scrollHeight - restore.scrollHeight);
        pendingScrollRestoreRef.current = null;
        return;
      }
      messageBox.scrollTo({
        top: messageBox.scrollHeight,
        behavior: "smooth",
      });
    }
  }, [activeConversationId, activeMessages.length]);

  const handleSelectConversation = (conversation) => {
    setSelectedConversationId(conversation.id);
    setMobileChatOpen(true);
    setShowContactInfo(false);
    setSendError("");
  };

  const handleSelectPatient = async (patient) => {
    try {
      setSendError("");
      const conversation = await createDoctorConversation(patient.patient_id);
      await queryClient.invalidateQueries({
        queryKey: ["doctor", "messages", "conversations"],
      });
      setActiveFilter("all");
      setSearchInput("");
      setSearchTerm("");
      setSelectedConversationId(conversation.id);
      setMobileChatOpen(true);
    } catch (error) {
      setSendError(
        error.response?.data?.message || "Patient conversation open nahi hui.",
      );
    }
  };

  const handleBackToConversations = () => {
    setDismissed(true);
    setMobileChatOpen(false);
    setShowContactInfo(false);
    setIsExpanded(true);
  };

  const handleToggleContactInfo = () => {
    if (showContactInfo) {
      setShowContactInfo(false);
    } else {
      setIsExpanded(false);
      setShowContactInfo(true);
    }
  };

  const handleCloseContactInfo = () => {
    setShowContactInfo(false);
    setIsExpanded(true);
  };

  const sidebarVisibilityClass = mobileChatOpen
    ? "hidden 768:flex"
    : "flex";

  const sidebarWidthClass = isExpanded
    ? "768:w-[35%] 1024:w-[30%] 1280:w-[28%] 1536:w-[4px]/4"
    : "768:w-[8%] 1536:w-[5%]";

  const sidebarClassName =
    "h-full min-h-0 shrink-0 " +
    sidebarVisibilityClass +
    " w-full " +
    sidebarWidthClass;

  const chatVisibilityClass = mobileChatOpen
    ? "flex"
    : "hidden 768:flex";

  const chatPanelClassName =
    "relative min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-white " +
    chatVisibilityClass;

  return (
    <div className="relative flex h-full min-h-0 w-full overflow-hidden border border-lilac-murmur bg-white">
      <div className={sidebarClassName}>
        <ConversationSidebar
          conversations={visibleConversations}
          patients={visiblePatients}
          patientsLoading={assignedPatientsQuery.isLoading}
          patientsError={assignedPatientsQuery.isError}
          onSelectPatient={handleSelectPatient}
          activeConversationId={activeConversationId}
          onSelectConversation={handleSelectConversation}
          isExpanded={isExpanded}
          onToggleExpanded={() => setIsExpanded((expanded) => !expanded)}
          searchValue={searchInput}
          onSearchChange={setSearchInput}
          activeFilter={activeFilter}
          onFilterChange={setActiveFilter}
          presenceFilter={presenceFilter}
          onPresenceFilterChange={setPresenceFilter}
        />

        {conversationsQuery.isError && (
          <p role="alert" className="p-3 text-sm text-red-600">
            Could not load conversations. Refresh the page and try again.
          </p>
        )}
      </div>

      <main className={chatPanelClassName}>
        {direct && (target.isError || conversationsQuery.isError ||
          (pinnedId && conversationsQuery.isSuccess && !activeConversation)) ? (
          <div role="alert" className="p-6">
            Could not open this patient's chat.
            <button className="ml-3 underline" onClick={() => target.isError ? target.refetch() : conversationsQuery.refetch()}>Retry</button>
            <button className="ml-3 underline" onClick={handleBackToConversations}>Back to chats</button>
          </div>
        ) : conversationsQuery.isLoading || (direct && target.isPending) ? (
          <div className="flex flex-1 items-center justify-center p-6 font-lato text-sm text-comfort-graphite">
            Loading conversations…
          </div>
        ) : conversationsQuery.isError ? (
          <div className="flex flex-1 items-center justify-center p-6 font-lato text-sm text-comfort-graphite">
            Could not load your conversations.
          </div>
        ) : activeConversation ? (
          <>
            <ChatHeader
              conversation={activeConversation}
              onBack={handleBackToConversations}
              onInfo={handleToggleContactInfo}
              isInfoOpen={showContactInfo}
            />

            <div
              ref={messagesContainerRef}
              className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden px-3 py-4 640:px-4 640:py-4 1536:px-6 1536:py-6"
              aria-label="Conversation messages"
            >
              {messagesQuery.isLoading ? (
                <p
                  role="status"
                  className="text-center text-sm text-comfort-graphite"
                >
                  Loading messages…
                </p>
              ) : messagesQuery.isError ? (
                <div role="alert" className="text-center text-sm text-red-600">
                  Could not load messages.{" "}
                  <button
                    type="button"
                    onClick={() => messagesQuery.refetch()}
                    className="underline"
                  >
                    Retry
                  </button>
                </div>
              ) : activeMessages.length > 0 ? (
                <div className="flex min-h-full flex-col justify-end gap-3">
                  {messagesQuery.data?.nextBeforeId && (
                    <button
                      type="button"
                      onClick={loadOlderMessages}
                      disabled={isLoadingOlder}
                      className="mx-auto rounded-md px-3 py-2 font-lato text-sm text-blue-700 hover:bg-gray-50 disabled:opacity-50"
                    >
                      {isLoadingOlder ? "Loading older messages…" : "Load older messages"}
                    </button>
                  )}
                  {activeMessages.map((message) => (
                    <Fragment key={message.id}>
                      {message.dateLabel && (
                        <div className="mt-3 flex justify-center">
                          <span className="flex min-h-[30px] items-center justify-center rounded-full border border-ghost bg-white px-4 py-1 font-lato text-sm text-comfort-graphite shadow-sm">
                            {message.dateLabel}
                          </span>
                        </div>
                      )}
                      <MessageBubble message={message} />
                    </Fragment>
                  ))}
                </div>
              ) : (
                <div className="flex min-h-full flex-col items-center">
                  <div className="flex w-full max-w-[55%] flex-col gap-2">
                    <p className="flex items-center justify-center rounded-[20px] border border-navajo-white bg-pastel-light-yellow px-3 py-3 text-center text-sm leading-5 text-asteroid-514f56 640:px-5 640:text-base 1536:text-lg">
                      Messages are end to end encrypted. Only the people in
                      this chat can read, listen to or share them.
                    </p>

                    <p className="flex items-center justify-center rounded-[20px] border border-cornflower-bright bg-spicy-pastel-pink-fbc6c6 px-3 py-3 text-center font-lato text-sm leading-5 text-message-notice 640:px-5 640:text-base 1536:text-base">
                      Messages are not monitored for emergencies. In case of
                      emergency, contact local emergency services.
                    </p>
                  </div>

                  <div className="flex flex-1 items-center justify-center py-8">
                    <img
                      src={emptyMessagesImage}
                      alt="No messages in this conversation yet"
                      className="aspect-square max-h-[50%] max-w-[80%] w-auto object-contain"
                    />
                  </div>
                </div>
              )}
            </div>

            {sendError && (
              <p role="alert" className="px-4 text-sm text-red-600">
                {sendError}
              </p>
            )}

            <MessageComposer
              onSend={handleSendMessage}
              onSendAttachment={handleSendAttachment}
              disabled={!socketConnected}
            />
          </>
        ) : (
          <div className="flex flex-1 items-center justify-center p-6 font-lato text-sm text-comfort-graphite">
            {conversations.length === 0
              ? "No conversations yet."
              : "Select a conversation to get started."}
          </div>
        )}
      </main>

      {showContactInfo && activeConversation && (
        <>
          <div className="absolute inset-0 z-30 flex justify-end bg-black/20 1024:hidden">
            <button
              type="button"
              aria-label="Close contact information"
              onClick={handleCloseContactInfo}
              className="absolute inset-0 h-full w-full cursor-pointer"
            />

            <div className="relative z-10 h-full w-[85%] bg-white shadow-xl 640:w-[55%] 768:w-[45%]">
              <ContactInfoPanel
                conversation={activeConversation}
                messages={sharedMessagesQuery.data || activeMessages}
                onClose={handleCloseContactInfo}
              />
            </div>
          </div>

          <div className="hidden h-full min-h-0 shrink-0 1024:flex 1024:w-[30%] 1280:w-[24%] 1536:w-[421px]">
            <ContactInfoPanel
              conversation={activeConversation}
              messages={sharedMessagesQuery.data || activeMessages}
              onClose={handleCloseContactInfo}
            />
          </div>
        </>
      )}
    </div>
  );
};

export default Messages;
