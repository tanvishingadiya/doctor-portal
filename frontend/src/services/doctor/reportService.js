import { API_BASE_URL, apiRequest } from "../apiClient";
import { authStore } from "../store/authStore";

export const getReportAnalytics = (period, page = 1, pageSize = 10, options = {}) =>
  apiRequest(`/doctor/reports/analytics?period=${encodeURIComponent(period)}&page=${page}&page_size=${pageSize}`, options);

export const downloadReport = async (period) => {
  const headers = new Headers();
  const token = authStore.getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${API_BASE_URL}/doctor/reports/export?period=${encodeURIComponent(period)}`, { headers });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    if (response.status === 401) authStore.clearSession();
    throw new Error(body.message || `Could not export report (${response.status})`);
  }
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = `doctor-report-${period}.csv`;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
};
