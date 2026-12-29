import { authStore } from "../store/authStore";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  import.meta.env.VITE_API_URL ||
  "http://localhost:5000"
).replace(/\/+$/, "");

export const getSupportToken = () =>
  authStore.getToken() ||
  localStorage.getItem("token") ||
  localStorage.getItem("accessToken") ||
  localStorage.getItem("support_auth_token") ||
  "";

const apiRequest = async (path, options = {}) => {
  const token = getSupportToken();
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && authStore.getToken()) {
      authStore.clearSession();
    }
    const firstValidationMsg = payload?.errors?.[0]?.message;
    const error = new Error(firstValidationMsg || payload?.message || "Request failed");
    error.status = response.status;
    error.errors = payload?.errors || [];
    throw error;
  }

  return payload;
};

export const fetchMyTickets = async ({ page = 1, limit = 5, status, category, date, search }) => {
  const params = new URLSearchParams();
  params.set("page", String(page));
  params.set("limit", String(limit));

  if (status && status !== "All Status") params.set("status", status);
  if (category && category !== "Category") params.set("category", category);
  if (date) params.set("date", date);
  if (search && search.trim()) params.set("search", search.trim());

  return apiRequest(`/api/support/my-tickets?${params.toString()}`);
};

export const fetchMyTicketDetails = async (ticketId) =>
  apiRequest(`/api/support/my-tickets/${encodeURIComponent(ticketId)}`);

export const sendMyTicketReply = async (ticketId, payload) =>
  apiRequest(`/api/support/my-tickets/${encodeURIComponent(ticketId)}/messages`, {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const fetchSupportProfile = async () => apiRequest("/api/support/profile");

export const updateSupportProfile = async (profileData) =>
  apiRequest("/api/support/profile", {
    method: "PUT",
    body: JSON.stringify(profileData),
  });
