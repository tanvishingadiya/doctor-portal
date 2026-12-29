import { useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getDoctorSupportTicket, replyToDoctorSupportTicket } from "../../../services/doctor/supportApi";
import { downloadSupportAttachment } from "../../../services/support/ticketsApi";
import SupportMessageThread from "../../support/SupportMessageThread";

const DoctorSupportChat = ({ ticketRef, onClose }) => {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["doctor", "support-ticket", ticketRef],
    queryFn: () => getDoctorSupportTicket(ticketRef),
    enabled: Boolean(ticketRef),
    refetchInterval: 4000,
    refetchIntervalInBackground: false,
  });
  const sendMutation = useMutation({
    mutationFn: ({ text, file }) => replyToDoctorSupportTicket(ticketRef, text, file),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["doctor", "support-ticket", ticketRef] });
      await queryClient.invalidateQueries({ queryKey: ["doctor", "support-tickets"] });
    },
  });

  useEffect(() => {
    document.body.style.overflow = ticketRef ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [ticketRef]);

  if (!ticketRef) return null;
  const detail = query.data;
  const ticket = detail?.ticket;
  const messages = (detail?.messages || []).map((message) => ({
    ...message,
    isUser: message.sender !== "user",
    sender: message.senderName || (message.sender === "user" ? "You" : "Support Team"),
    time: message.time ? new Date(message.time).toLocaleString() : "",
  }));

  const send = async (text, file) => { await sendMutation.mutateAsync({ text, file }); return true; };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6" role="dialog" aria-modal="true" aria-label="Support ticket conversation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose?.(); }}>
      <section className="max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white p-4 shadow-xl sm:p-6">
        <header className="mb-4 flex items-start justify-between gap-4">
          <div><h2 className="m-0 text-xl font-semibold text-black">Support conversation</h2><p className="mb-0 mt-1 text-sm text-dim-grey">{ticket?.ticketCode || ticket?.id || ticketRef}{ticket?.subject ? ` · ${ticket.subject}` : ""}</p></div>
          <button type="button" onClick={onClose} className="rounded-lg px-3 py-2 text-2xl leading-none text-dim-grey hover:bg-venerable-white" aria-label="Close support conversation">×</button>
        </header>
        {query.isLoading ? <p role="status" className="py-8 text-center">Loading conversation…</p> : query.isError ? <p role="alert" className="py-8 text-center text-red-600">Could not load this conversation. <button type="button" className="underline" onClick={() => query.refetch()}>Retry</button></p> : (
          <SupportMessageThread ticket={ticket || { status: "Open" }} messages={messages} ticketAttachments={ticket?.attachments || []} onDownloadAttachment={downloadSupportAttachment} onSendMessage={send} sending={sendMutation.isPending} sendError={sendMutation.isError ? (sendMutation.error?.response?.data?.message || "Could not send your message.") : ""} onCancel={onClose} showStaffControls={false} />
        )}
      </section>
    </div>
  );
};

export default DoctorSupportChat;
