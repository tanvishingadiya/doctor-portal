import { apiRequest } from "../apiClient";
export const listDoctorNotifications = (params = {}) => {
  const query = new URLSearchParams(Object.entries(params).filter(([, value]) => value !== "" && value != null));
  return apiRequest(`/doctor/notifications?${query}`);
};
export const markDoctorNotificationRead = (id) => apiRequest(`/doctor/notifications/${encodeURIComponent(id)}/read`, { method: "PATCH" });
export const markAllDoctorNotificationsRead = () => apiRequest("/doctor/notifications/read-all", { method: "PATCH" });
export const getDoctorUnreadCount = () => apiRequest("/doctor/notifications/unread-count");
