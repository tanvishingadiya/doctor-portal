import apiClient from "../api/client";

const root = "/api/support/tickets";

export const listSupportTickets = async (filters = {}) => {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value && value !== "All Status" && value !== "Category" && value !== "Role") {
      params.set(key, key === "role" && value === "Provider" ? "doctor" : value);
    }
  });
  const response = await apiClient.get(`${root}${params.size ? `?${params}` : ""}`);
  return { ...response.data.data, pagination: response.data.pagination };
};

export const getSupportTicket = async (ref) => {
  const response = await apiClient.get(`${root}/${encodeURIComponent(ref)}`);
  return response.data.data;
};

export const replyToSupportTicket = async (ref, text, file) => {
  const payload = file ? new FormData() : { text };
  if (file) {
    payload.append("text", text || "");
    payload.append("files", file);
  }
  const response = await apiClient.post(`${root}/${encodeURIComponent(ref)}/messages`, payload, file ? { headers: { "Content-Type": "multipart/form-data" } } : undefined);
  return response.data.data;
};

export const updateSupportTicket = async (ref, patch) => {
  const response = await apiClient.patch(`${root}/${encodeURIComponent(ref)}`, patch);
  return response.data.data;
};

export const downloadSupportAttachment = async (attachment) => {
  const response = await apiClient.get(attachment.url, { responseType: "blob" });
  const objectUrl = URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = attachment.name || "support-attachment";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
};
