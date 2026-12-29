import apiClient from "../api/client";

const basePath = "/api/patient/messages";

export const listPatientConversations = async (filters = {}) => {
  const response = await apiClient.get(`${basePath}/conversations`, { params: filters });
  return response.data.data || [];
};

export const createPatientConversation = async (doctorId = null) => {
  const response = await apiClient.post(`${basePath}/conversations`, doctorId ? { peerId: Number(doctorId) } : {});
  return response.data.data;
};

export const listPatientMessages = async (conversationId, { beforeId, limit = 100 } = {}) => {
  const response = await apiClient.get(
    `${basePath}/conversations/${conversationId}/messages`,
    { params: { beforeId, limit } },
  );
  return response.data.data;
};

export const listAllPatientMessages = async (conversationId) => {
  const messages = [];
  let beforeId;

  while (true) {
    const page = await listPatientMessages(conversationId, { beforeId, limit: 100 });
    messages.unshift(...(page.messages || []));
    if (!page.nextBeforeId || page.nextBeforeId === beforeId) break;
    beforeId = page.nextBeforeId;
  }

  return { messages, nextBeforeId: null };
};

export const markPatientConversationRead = async (conversationId) => {
  const response = await apiClient.patch(`${basePath}/conversations/${conversationId}/read`);
  return response.data.data;
};

export const uploadPatientMessageAttachment = async (conversationId, file, durationMs) => {
  const body = new FormData();
  body.append("file", file);
  const response = await apiClient.post(
    `${basePath}/conversations/${conversationId}/attachments`,
    body,
    {
      params: durationMs == null ? undefined : { durationMs },
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return response.data.data;
};

export const downloadPatientMessageAttachment = async (conversationId, messageId) => {
  const response = await apiClient.get(
    `${basePath}/conversations/${conversationId}/messages/${messageId}/file`,
    { responseType: "blob" },
  );
  return response.data;
};

