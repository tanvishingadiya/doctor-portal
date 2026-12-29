import { apiRequest } from "../apiClient";

export const DOCTOR_DASHBOARD_QUERY_KEY = ["doctor", "dashboard"];

export const getDoctorDashboard = () => apiRequest("/doctor/dashboard");

export const acceptDoctorAppointment = (appointmentId) =>
  apiRequest(`/doctor/appointment/${encodeURIComponent(appointmentId)}/accept`, {
    method: "POST",
  });

export const rejectDoctorAppointment = (appointmentId, payload) =>
  apiRequest(`/doctor/appointment/${encodeURIComponent(appointmentId)}/reject`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
