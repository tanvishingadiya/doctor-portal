import { apiRequest } from "../apiClient";

export const getLobbyQueue = (date) => apiRequest(`/doctor/lobby${date ? `?date=${encodeURIComponent(date)}` : ""}`);
export const getAppointmentMessages = (appointmentId) => apiRequest(`/doctor/appointment/${encodeURIComponent(appointmentId)}/messages`);
export const sendAppointmentMessage = (appointmentId, message) => apiRequest(`/doctor/appointment/${encodeURIComponent(appointmentId)}/messages`, {
  method: "POST", body: JSON.stringify({ message }),
});
export const completeAppointment = (appointmentId) => apiRequest(`/doctor/appointment/${encodeURIComponent(appointmentId)}/complete`, { method: "POST" });
export const startAppointment = (appointmentId) => apiRequest(`/doctor/appointment/${encodeURIComponent(appointmentId)}/start`, { method: "POST" });
export const saveAppointmentNotes = (appointmentId, field, value) => apiRequest(`/doctor/appointment/${encodeURIComponent(appointmentId)}/notes`, {
  method: "PATCH", body: JSON.stringify({ [field]: value }),
});
export const markAppointmentNoShow = (appointmentId) => apiRequest(`/doctor/appointment/${encodeURIComponent(appointmentId)}/no-show`, { method: "POST" });
export const createConversation = (patientId) => apiRequest('/doctor/messages/conversations', { method: 'POST', body: JSON.stringify({ peerId: patientId }) });
export const getConversationMessages = (conversationId) => apiRequest(`/doctor/messages/conversations/${conversationId}/messages`);
