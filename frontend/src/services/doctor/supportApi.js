import apiClient from "../api/client";

const ticketRoot = "/api/support/tickets";

export const getDoctorSupportMetadata = async () => {
  const response = await apiClient.get(`${ticketRoot}/metadata?role=doctor`);
  return response.data.data || { categories: [], priorities: [] };
};

export const listDoctorSupportTickets = async () => {
  const response = await apiClient.get(`${ticketRoot}/mine?limit=50`);
  return response.data.data?.tickets || [];
};

export const getDoctorSupportTicket = async (ticketRef) => {
  const response = await apiClient.get(`${ticketRoot}/mine/${encodeURIComponent(ticketRef)}`);
  return response.data.data;
};

export const createDoctorSupportTicket = async (ticket, file = null) => {
  const payload = file ? new FormData() : {
    categoryId: ticket.categoryId,
    priority: ticket.priority,
    subject: ticket.subject,
    description: ticket.description,
  };
  if (file) {
    payload.append("categoryId", String(ticket.categoryId));
    payload.append("priority", ticket.priority);
    payload.append("subject", ticket.subject);
    payload.append("description", ticket.description);
    payload.append("files", file);
  }
  const response = await apiClient.post(ticketRoot, payload, file ? { headers: { "Content-Type": "multipart/form-data" } } : undefined);
  return response.data.data;
};

export const replyToDoctorSupportTicket = async (ticketRef, text, file = null) => {
  const payload = file ? new FormData() : { text };
  if (file) {
    payload.append("text", text || "");
    payload.append("files", file);
  }
  const response = await apiClient.post(`${ticketRoot}/mine/${encodeURIComponent(ticketRef)}/messages`, payload, file ? { headers: { "Content-Type": "multipart/form-data" } } : undefined);
  return response.data.data;
};
