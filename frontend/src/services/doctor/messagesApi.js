import apiClient from "../api/client";

export const listDoctorConversations = async (filters = {}) => {
  const response = await apiClient.get("/api/doctor/messages/conversations", {
    params: filters,
  });
  return response.data.data;
};

export const listDoctorAssignedPatients = async () => {
  const patients = [];
  let page = 1;

  while (true) {
    const response = await apiClient.get("/api/doctor/patients", {
      params: { page, limit: 100 },
    });
    patients.push(...(response.data.data || []));
    if (!response.data.pagination?.has_more) break;
    page += 1;
  }

  return patients;
};

export const listDoctorMessages = async (
  conversationId,
  { beforeId, limit } = {},
) => {
  const response = await apiClient.get(
    `/api/doctor/messages/conversations/${conversationId}/messages`,
    { params: { beforeId, limit } },
  );
  return response.data.data;
};

export const listAllDoctorMessages = async (conversationId) => {
  const messages = [];
  let beforeId;

  while (true) {
    const page = await listDoctorMessages(conversationId, {
      beforeId,
      limit: 100,
    });
    messages.unshift(...page.messages);

    if (!page.nextBeforeId || page.nextBeforeId === beforeId) break;
    beforeId = page.nextBeforeId;
  }

  return messages;
};

export const markDoctorConversationRead = async (conversationId) => {
  const response = await apiClient.patch(
    `/api/doctor/messages/conversations/${conversationId}/read`,
  );
  return response.data.data;
};

export const createDoctorConversation = async (patientId) => {
  const response = await apiClient.post(
    "/api/doctor/messages/conversations",
    { peerId: patientId },
  );
  return response.data.data;
};

export const uploadDoctorMessageAttachment = async (
  conversationId,
  file,
  durationMs,
) => {
  const body = new FormData();
  body.append("file", file);

  const response = await apiClient.post(
    `/api/doctor/messages/conversations/${conversationId}/attachments`,
    body,
    {
      params: durationMs == null ? undefined : { durationMs },
      headers: { "Content-Type": "multipart/form-data" },
    },
  );
  return response.data.data;
};
export const downloadDoctorMessageAttachment = async (
  conversationId,
  messageId,
) => {
  const response = await apiClient.get(
    `/api/doctor/messages/conversations/${conversationId}/messages/${messageId}/file`,
    {
      responseType: "blob",
    },
  );

  return response.data;
};
