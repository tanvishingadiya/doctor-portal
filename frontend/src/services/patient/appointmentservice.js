/* Patient appointment service: connects React pages to Express /api/appointments */
import { authStore } from "../store/authStore";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const APPOINTMENTS_BASE = `${API_BASE_URL}/api/appointments`;

// STEP 1: Read token from authStore (real login) or localStorage (demo/fallback)
export const getAuthToken = () =>
  authStore.getToken() ||
  localStorage.getItem("token") ||
  localStorage.getItem("accessToken") ||
  "";

export const setAuthToken = (token, user = null) => {
  if (!token) return;
  if (user) {
    try {
      authStore.setSession({ token, user });
    } catch {
      // Fallback to localStorage below if sessionStorage is unavailable
    }
  }
  localStorage.setItem("token", token);
};

// Helper for local browser testing when auth UI isn't used first
export const demoLoginPatient = async () => {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      email: "demopatient@telemed.com",
      password: "Demo@1234",
    }),
  });

  const result = await response.json();
  if (!response.ok || !result.token) {
    throw new Error(result.message || "Demo login failed");
  }

  setAuthToken(result.token, result.data);
  return result;
};

// STEP 2: Common fetch helper that attaches Bearer token & handles errors
const apiRequest = async (url, options = {}) => {
  const token = getAuthToken();
  let response;

  try {
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(options.headers || {}),
      },
    });
  } catch (networkError) {
    throw new Error(
      `Cannot connect to backend server (${API_BASE_URL}). Make sure "npm run dev" is running inside the backend folder.`,
      { cause: networkError },
    );
  }

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(result.message || "Request failed");
    error.status = response.status;
    error.errors = result.errors;
    throw error;
  }

  return result;
};

// STEP 3: Helpers to format backend PostgreSQL rows for the UI components
export const formatDisplayDate = (dateValue) => {
  if (!dateValue) return "";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue);
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export const formatDateInput = (dateValue) => {
  if (!dateValue) return "";
  const parsed = new Date(dateValue);
  if (Number.isNaN(parsed.getTime())) return String(dateValue).slice(0, 10);
  return parsed.toISOString().slice(0, 10);
};

export const normalizeAppointment = (item) => {
  if (!item) return null;

  const rawStatus = String(item.status || "").trim().toLowerCase().replace(/[\s-]+/g, "_");
  const statusLabels = {
    pending: "Pending Review",
    pending_review: "Pending Review",
    needs_info: "Needs Info",
    confirmed: "Confirmed",
    upcoming: "Confirmed",
    waiting: "Waiting",
    in_progress: "In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
    canceled: "Cancelled",
    rejected: "Rejected",
    no_show: "No Show",
  };
  const status = statusLabels[rawStatus] || item.status || "Pending Review";
  const action = status === "Needs Info"
    ? "Reply Now"
    : status === "Rejected"
      ? "Book Another Doctor"
      : undefined;
  const list = ["Completed", "Cancelled", "No Show"].includes(status)
    ? "past"
    : ["Confirmed", "Waiting", "In Progress"].includes(status)
      ? "upcoming"
      : "requests";

  return {
    ...item,
    id: item.appointment_id ?? item.id,
    status,
    doctorName: item.doctor_name || "Doctor",
    consultationType: item.consultation_type || "Video Call",
    date: formatDisplayDate(item.scheduled_date || item.scheduled_at),
    rawDate: formatDateInput(item.scheduled_date || item.scheduled_at),
    time: item.scheduled_time || "",
    action,
    list,
  };
};

// ==========================================
// STEP 4: Appointment API Functions
// ==========================================

// List page: GET /api/appointments?tab=requests|upcoming|past
export const getAppointments = async (tab = "requests") => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}?tab=${tab}`);
  const payload = result.data || {};
  return {
    tab: payload.tab || tab,
    appointments: (payload.appointments || []).map(normalizeAppointment),
    summary: payload.summary || {},
  };
};

// Details page (Summary tab): GET /api/appointments/:id
export const getAppointmentById = async (id) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}`);
  return normalizeAppointment(result.data);
};

// Booking Step 1 (Get Started): POST /api/appointments
export const bookAppointment = async (payload) => {
  const result = await apiRequest(APPOINTMENTS_BASE, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return normalizeAppointment(result.data);
};

// Booking Step 2A (Apply Coupon button): POST /api/appointments/:id/apply-coupon
export const applyCoupon = async (id, couponCode) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/apply-coupon`, {
    method: "POST",
    body: JSON.stringify({ coupon_code: couponCode }),
  });
  return result.data;
};

// Booking Step 2B (Confirm & Pay): PATCH /api/appointments/:id/pricing
export const confirmPricing = async (id, payload) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/pricing`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return normalizeAppointment(result.data);
};

// Booking Step 3 (Lobby): PATCH /api/appointments/:id/lobby
export const updateLobbyStatus = async (id, lobbyStatus) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/lobby`, {
    method: "PATCH",
    body: JSON.stringify({ lobby_status: lobbyStatus }),
  });
  return normalizeAppointment(result.data);
};

// Booking Step 4 (Consultation start/end): PATCH /api/appointments/:id/consultation
export const updateConsultation = async (id, action) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/consultation`, {
    method: "PATCH",
    body: JSON.stringify({ action }),
  });
  return normalizeAppointment(result.data);
};

// Reschedule: PATCH /api/appointments/:id/reschedule
export const rescheduleAppointment = async (id, payload) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/reschedule`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return normalizeAppointment(result.data);
};

// Cancel: PATCH /api/appointments/:id/cancel
export const cancelAppointment = async (id) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/cancel`, {
    method: "PATCH",
  });
  return normalizeAppointment(result.data);
};

// Details Sub-tabs: Prescription, Lab Orders, Attachments, Invoice, Messages
export const getPrescriptions = async (id) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/prescription`);
  return result.data || [];
};

export const getLabOrders = async (id) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/lab-orders`);
  return result.data || [];
};

export const getAttachments = async (id) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/attachments`);
  return result.data || [];
};

export const addAttachment = async (id, payload) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/attachments`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return result.data;
};

export const getInvoices = async (id) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/invoice`);
  return result.data || [];
};

export const getMessages = async (id) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/messages`);
  return result.data || [];
};

export const sendMessage = async (id, messageText) => {
  const result = await apiRequest(`${APPOINTMENTS_BASE}/${id}/messages`, {
    method: "POST",
    body: JSON.stringify({ message_text: messageText }),
  });
  return result.data;
};
