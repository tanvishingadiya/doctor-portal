import { authStore } from "./store/authStore";

export const API_BASE_URL = (import.meta.env.VITE_API_URL || "http://localhost:5000/api").replace(/\/$/, "");

export const apiRequest = async (path, options = {}) => {
  const headers = new Headers(options.headers || {});
  const token = authStore.getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !(options.body instanceof FormData)) headers.set("Content-Type", "application/json");
  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok || body.success === false) {
    if (response.status === 401) authStore.clearSession();
    throw new Error(body.message || `Request failed (${response.status})`);
  }
  if (body.token) return { user: body.data, token: body.token };
  return body.data ?? body;
};
