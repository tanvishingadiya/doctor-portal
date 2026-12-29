import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { io } from "socket.io-client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import ConversationSidebar from "../../../components/patient/messages/ConversationSidebar";
import ChatHeader from "../../../components/patient/messages/ChatHeader";
import MessageBubble from "../../../components/doctor/messages/MessageBubble";
import MessageComposer from "../../../components/doctor/messages/MessageComposer";
import defaultDoctorAvatar from "../../../assets/images/doctor/standard_doctor_avatar.png";
import { authStore } from "../../../services/store/authStore";
import { createPatientConversation, listPatientConversations, listAllPatientMessages, markPatientConversationRead, uploadPatientMessageAttachment } from "../../../services/patient/messageservice";
const timeOf = (value) => { const date = new Date(value); return value && !Number.isNaN(date.getTime()) ? date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : ""; };
const shapeMessage = (message) => {
  const durationMs = Number(message.durationMs || 0);
  return { ...message, sender: String(message.sender).toLowerCase() === "patient" ? "doctor" : "patient", time: timeOf(message.createdAt), read: Boolean(message.readAt), duration: Math.floor(durationMs / 60000) + ":" + String(Math.floor((durationMs % 60000) / 1000)).padStart(2, "0"), fileSize: message.sizeBytes ? Math.round(message.sizeBytes / 1024) + " KB" : "", waveformBars: [12, 20, 15, 24, 13, 19, 10, 17] };
};
export default function Messages() {
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();
  const requestedDoctorId = searchParams.get("doctorId");
  const requestedDoctorRef = useRef("");
  const socketRef = useRef(null);
  const activeIdRef = useRef(null);
  const listRef = useRef(null);
  const [selectedId, setSelectedId] = useState(null);
  const [expanded, setExpanded] = useState(true);
  const [mobileChatOpen, setMobileChatOpen] = useState(false);
  const [connected, setConnected] = useState(false);
  const [onlineIds, setOnlineIds] = useState(() => new Set());
  const [sendError, setSendError] = useState("");
  const conversationsQuery = useQuery({ queryKey: ["patient", "messages", "conversations"], queryFn: listPatientConversations });
  const conversations = useMemo(() => (conversationsQuery.data || []).map((item) => ({ ...item, avatar: defaultDoctorAvatar, specialty: item.specialty || "", online: onlineIds.has(Number(item.peerUserId)), lastMessage: item.lastMessage || "No messages yet", time: timeOf(item.lastMessageAt), isOpenable: true })), [conversationsQuery.data, onlineIds]);
  const active = conversations.find((item) => Number(item.id) === Number(selectedId)) || conversations[0] || null;
  const activeId = active?.id || null;
  const idsKey = conversations.map((item) => item.id).join(",");
  useEffect(() => { activeIdRef.current = activeId; if (activeId) setSelectedId(activeId); }, [activeId]);
  useEffect(() => {
    if (requestedDoctorId || conversationsQuery.isLoading || conversationsQuery.isError || conversations.length) return;
    let cancelled = false;
    createPatientConversation().then(() => { if (!cancelled) queryClient.invalidateQueries({ queryKey: ["patient", "messages", "conversations"] }); }).catch((error) => { if (!cancelled) setSendError(error.response?.data?.message || "No assigned doctor conversation is available."); });
    return () => { cancelled = true; };
  }, [requestedDoctorId, conversations.length, conversationsQuery.isError, conversationsQuery.isLoading, queryClient]);
  useEffect(() => {
    const doctorId = Number(requestedDoctorId);
    if (!requestedDoctorId || !Number.isSafeInteger(doctorId) || doctorId < 1 || conversationsQuery.isLoading || conversationsQuery.isError) return;
    const existing = conversations.find((item) => Number(item.peerId) === doctorId);
    if (existing) {
      requestedDoctorRef.current = requestedDoctorId;
      setSelectedId(existing.id);
      return;
    }
    if (requestedDoctorRef.current === requestedDoctorId) return;
    requestedDoctorRef.current = requestedDoctorId;
    createPatientConversation(doctorId)
      .then((created) => {
        setSelectedId(created.id);
        return queryClient.invalidateQueries({ queryKey: ["patient", "messages", "conversations"] });
      })
      .catch((error) => {
        requestedDoctorRef.current = "";
        setSendError(error.response?.data?.message || error.message || "Could not open this doctor conversation.");
      });
  }, [requestedDoctorId, conversations, conversationsQuery.isError, conversationsQuery.isLoading, queryClient]);  const historyQuery = useQuery({ queryKey: ["patient", "messages", "history", activeId], queryFn: () => listAllPatientMessages(activeId), enabled: Boolean(activeId) });
  useEffect(() => { if (activeId) markPatientConversationRead(activeId).then(() => queryClient.invalidateQueries({ queryKey: ["patient", "messages", "conversations"] })).catch(() => {}); }, [activeId, queryClient]);
  useEffect(() => {
    const token = authStore.getToken();
    if (!token || !idsKey) return undefined;
    const socket = io((import.meta.env.VITE_API_BASE_URL || "http://localhost:5000").replace(/\/+$/, ""), { auth: { token } });
    socketRef.current = socket;
    socket.on("connect", () => { setConnected(true); setSendError(""); idsKey.split(",").filter(Boolean).forEach((id) => socket.emit("conversation:join", { conversationId: Number(id) })); });
    socket.on("disconnect", () => { setConnected(false); setOnlineIds(new Set()); });
    socket.on("connect_error", (error) => { setConnected(false); setSendError(error.message || "Message server connection failed."); });
    socket.on("message:new", (message) => { const id = Number(message.conversationId); queryClient.invalidateQueries({ queryKey: ["patient", "messages", "history", id] }); queryClient.invalidateQueries({ queryKey: ["patient", "messages", "conversations"] }); if (id === Number(activeIdRef.current)) markPatientConversationRead(id).catch(() => {}); });
    socket.on("presence:update", ({ userId, online }) => setOnlineIds((current) => { const next = new Set(current); if (online) next.add(Number(userId)); else next.delete(Number(userId)); return next; }));
    socket.on("conversation:read", () => queryClient.invalidateQueries({ queryKey: ["patient", "messages", "conversations"] }));
    return () => { socket.disconnect(); socketRef.current = null; setConnected(false); };
  }, [idsKey, queryClient]);
  useEffect(() => { if (activeId && mobileChatOpen) listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }); }, [activeId, historyQuery.data, mobileChatOpen]);
  const sendText = (text) => new Promise((resolve) => {
    if (!socketRef.current?.connected || !activeId) { setSendError("Message server is not connected."); resolve(false); return; }
    setSendError("");
    socketRef.current.timeout(10000).emit("message:send", { conversationId: activeId, text }, (timeoutError, result) => {
      if (timeoutError || !result?.success) { setSendError(result?.message || "Message did not send. Try again."); resolve(false); return; }
      queryClient.invalidateQueries({ queryKey: ["patient", "messages", "history", activeId] }); queryClient.invalidateQueries({ queryKey: ["patient", "messages", "conversations"] }); resolve(true);
    });
  });
  const sendAttachment = async (file, durationMs) => {
    if (!activeId) return false;
    setSendError("");
    try { await uploadPatientMessageAttachment(activeId, file, durationMs); await queryClient.invalidateQueries({ queryKey: ["patient", "messages", "history", activeId] }); await queryClient.invalidateQueries({ queryKey: ["patient", "messages", "conversations"] }); return true; }
    catch (error) { setSendError(error.response?.data?.message || "Attachment did not send. Try again."); return false; }
  };
  const messages = (historyQuery.data?.messages || []).map(shapeMessage);
  return <div className="flex h-full min-h-0 w-full flex-col overflow-hidden bg-white"><div className="flex min-h-0 flex-1 overflow-hidden">
    <aside className={"h-full w-full shrink-0 768:w-[320px] 1024:w-[360px] " + (mobileChatOpen ? "hidden 768:block" : "block") + " " + (!expanded ? "768:w-[88px]" : "")}>
      <ConversationSidebar conversations={conversations} activeConversationId={activeId} isExpanded={expanded} onToggleExpanded={() => setExpanded((value) => !value)} onSelectConversation={(item) => { setSelectedId(item.id); setMobileChatOpen(true); }} />
      {conversationsQuery.isLoading && <p className="px-4 py-3 text-sm text-gray-500">Loading conversations...</p>}
      {conversationsQuery.isError && <p role="alert" className="px-4 py-3 text-sm text-red-600">Could not load your conversations.</p>}
      {!conversationsQuery.isLoading && !conversationsQuery.isError && !conversations.length && <p className="px-4 py-3 text-sm text-gray-500">{sendError || "No doctor conversation is available yet."}</p>}
    </aside>
    <main className={"flex min-w-0 flex-1 flex-col overflow-hidden " + (!mobileChatOpen ? "hidden 768:flex" : "flex")}>
      {active ? <><ChatHeader conversation={active} onBack={() => setMobileChatOpen(false)} /><div ref={listRef} className="min-h-0 flex-1 space-y-3 overflow-y-auto bg-white px-3 py-4 640:px-5 1536:px-[30px]">
        {historyQuery.isLoading && <p className="text-center text-sm text-gray-500">Loading messages...</p>}
        {historyQuery.isError && <p role="alert" className="text-center text-sm text-red-600">Could not load messages.</p>}
        {!historyQuery.isLoading && !messages.length && <p className="py-10 text-center text-sm text-gray-500">Start a conversation with your doctor.</p>}
        {messages.map((message) => <MessageBubble key={message.id} message={message} />)}
      </div>{sendError && <p role="alert" className="px-4 pb-1 text-sm text-red-600">{sendError}</p>}<MessageComposer onSend={sendText} onSendAttachment={sendAttachment} disabled={!connected || !activeId} /></> : <div className="flex flex-1 items-center justify-center px-6 text-center text-sm text-gray-500">{conversationsQuery.isLoading ? "Loading conversations..." : "Your doctor conversation will appear here."}</div>}
    </main>
  </div></div>;
}



