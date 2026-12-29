import { apiRequest } from "../apiClient";

const idPath = (id) => `/doctor/appointment/${encodeURIComponent(id)}`;
export const listDoctorAppointments = (params = {}) => {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== "" && value != null));
  return apiRequest(`/doctor/appointment?${query}`);
};
export const getDoctorAppointment = (id) => apiRequest(idPath(id));
export const acceptDoctorAppointment = (id) => apiRequest(`${idPath(id)}/accept`, { method: "POST" });
export const rejectDoctorAppointment = (id, payload) => apiRequest(`${idPath(id)}/reject`, { method: "POST", body: JSON.stringify(payload) });
export const requestAppointmentInfo = (id, message) => apiRequest(`${idPath(id)}/request-info`, { method: "POST", body: JSON.stringify({ message }) });
export const cancelDoctorAppointment = (id, payload) => apiRequest(`${idPath(id)}/cancel`, { method: "POST", body: JSON.stringify(payload) });
export const rescheduleDoctorAppointment = (id, scheduledAt) => apiRequest(`${idPath(id)}/reschedule`, { method: "PATCH", body: JSON.stringify({ scheduled_at: scheduledAt }) });
