// -------------------------------------------------------- All imports ----------------------------------------------------//
import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import SupportCard from "../../../components/support/SupportCard.jsx";
import SupportMessageThread from "../../../components/support/SupportMessageThread.jsx";
import { downloadSupportAttachment, getSupportTicket, replyToSupportTicket, updateSupportTicket } from "../../../services/support/ticketsApi.js";

const TicketDetail = () => {
  // -------------------------------------------------------- Route Params & Data --------------------------------------------//
  // Extracts ticket ID from URL and provides navigation helper for Back/Cancel actions
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const detailQuery = useQuery({ queryKey: ["support", "ticket", id], queryFn: () => getSupportTicket(id), refetchInterval: 4000, refetchIntervalInBackground: false });
  const detail = detailQuery.data;
  const record = detail?.ticket;
  const ticket = record ? {
    ...record,
    id: record.ticketCode || record.id,
    user: record.user,
    role: record.role,
    status: record.status,
    statusDotColor: ({ Open: "azul", "In Progress": "retro-vibe", Resolved: "liberty-green", Closed: "whero-red" })[record.status] || "azul",
    createdDate: record.createdDate ? new Date(record.createdDate).toLocaleString() : "—",
    lastUpdated: record.lastUpdated ? new Date(record.lastUpdated).toLocaleString() : "—",
  } : null;
  const replyMutation = useMutation({ mutationFn: ({ text, file }) => replyToSupportTicket(id, text, file), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["support", "ticket", id] }); await queryClient.invalidateQueries({ queryKey: ["support", "tickets"] }); } });
  const updateMutation = useMutation({ mutationFn: (patch) => updateSupportTicket(id, { status: patch.status, internalNote: patch.internalNote }), onSuccess: async () => { await queryClient.invalidateQueries({ queryKey: ["support", "ticket", id] }); await queryClient.invalidateQueries({ queryKey: ["support", "tickets"] }); } });
  const messages = (detail?.messages || []).map((message) => ({ ...message, isUser: message.sender === "user", sender: message.senderName || (message.sender === "user" ? ticket?.user : "Support Team"), time: message.time ? new Date(message.time).toLocaleString() : "" }));

  return (
    <div className="w-full bg-white p-4 sm:p-6 lg:p-8 flex flex-col gap-5 font-poppins">

      {/* ----------------------------------------------- Ticket Summary Card ----------------------------------------------- */}
      {/* Displays selected ticket details and handles Back button navigation */}
      {detailQuery.isLoading ? <p role="status" className="py-8 text-center">Loading ticket…</p> : detailQuery.isError ? <p role="alert" className="py-8 text-center text-red-600">Could not load this ticket. <button type="button" className="underline" onClick={() => detailQuery.refetch()}>Retry</button></p> : !ticket ? <p role="alert" className="py-8 text-center">Ticket not found.</p> : <>
      <SupportCard
        ticket={ticket}
        onBack={() => navigate("/support/tickets")}
      />

      {/* ----------------------------------------------- Message Thread & Edit Form ----------------------------------------------- */}
      {/* Renders conversation history, reply input, and edit/warning section below */}
      <SupportMessageThread
        ticket={ticket}
        messages={messages}
        ticketAttachments={record.attachments || []}
        onDownloadAttachment={downloadSupportAttachment}
        onSendMessage={async (text, file) => { await replyMutation.mutateAsync({ text, file }); return true; }}
        sending={replyMutation.isPending}
        sendError={replyMutation.isError ? (replyMutation.error?.response?.data?.message || "Could not send your reply.") : ""}
        onSaveSuccess={(values) => updateMutation.mutate(values)}
        staffSaveError={updateMutation.isError ? (updateMutation.error?.response?.data?.message || "Could not save ticket changes.") : ""}
        allowAssignment={false}
        allowedStatusOptions={["Open", "In Progress", "Awaiting Response", "Resolved"]}
        onCancel={() => navigate("/support/tickets")}
      />
      </>}

    </div>
  );
};

export default TicketDetail;
