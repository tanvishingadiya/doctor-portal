// Business logic for the single Notification page API
const notificationModel = require("./notification.model");

const EMPTY_MESSAGE = "No Notifications Yet.";

const TYPE_MAP = {
  appointment: "appointment",
  appointments: "appointment",
  message: "message",
  messages: "message",
  record: "record",
  records: "record",
  payment: "payment",
  payments: "payment",
  system: "system",
};

// Accepts singular or plural tab values; returns null for "all"
const normalizeType = (raw) => {
  if (!raw) return null;
  const lower = String(raw).trim().toLowerCase();
  if (lower === "all") return null;
  return TYPE_MAP[lower] || lower;
};

// Format display time label matching UI ("5 mins ago", "9:30 am", "15 Dec")
const formatTimeLabel = (dateInput) => {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  const diffMins = Math.floor((Date.now() - date.getTime()) / 60000);

  if (diffMins < 1) return "Just now";
  if (diffMins < 60) return `${diffMins} min${diffMins === 1 ? "" : "s"} ago`;

  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    return date
      .toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      })
      .toLowerCase();
  }

  return date.toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
};

const formatNotification = (row) => ({
  id: row.id,
  user_id: row.user_id,
  type: row.type,
  title: row.title,
  message: row.message,
  unread: Boolean(row.unread),
  time: formatTimeLabel(row.created_at),
  created_at: row.created_at,
});

// Single service method powering tabs, search, unread count, and empty state
const getNotificationPageData = async (authUser, query = {}) => {
  const type = normalizeType(query.type || query.category);
  const search = query.search || query.q || null;
  const unread =
    query.unread !== undefined
      ? String(query.unread).toLowerCase() === "true"
      : undefined;

  const [rows, summary] = await Promise.all([
    notificationModel.findNotifications(authUser.id, { type, search, unread }),
    notificationModel.getNotificationCounts(authUser.id),
  ]);

  const notifications = rows.map(formatNotification);

  return {
    is_empty: notifications.length === 0,
    empty_message: notifications.length === 0 ? EMPTY_MESSAGE : null,
    unread_count: summary.unreadCount,
    counts: summary.counts,
    notifications,
  };
};

module.exports = {
  getNotificationPageData,
};
