const model = require("./notification.model");

const httpError = (status, message) => Object.assign(new Error(message), { status, statusCode: status });
const parseId = (value) => {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw httpError(400, "Invalid notification ID");
  return id;
};

const getDoctor = async (user) => {
  const doctor = await model.doctorForUser(user.id);
  if (!doctor) throw httpError(403, "Active doctor profile is required");
  return { userId: user.id, doctorId: doctor.id };
};

// Shared internal entry point for backend modules that need to notify a user.
// Use the caller's transaction connection when the notification must commit
// atomically with its source event.
const createNotification = async (input, connection = model.db) => {
  if (!Number.isSafeInteger(input.recipientUserId) || input.recipientUserId < 1) {
    throw httpError(400, "A valid notification recipient is required");
  }
  for (const field of ["category", "type", "title", "message"]) {
    if (typeof input[field] !== "string" || !input[field].trim()) {
      throw httpError(400, `${field} is required`);
    }
  }
  const values = {
    recipient_user_id: input.recipientUserId,
    category: input.category.trim(),
    type: input.type.trim(),
    title: input.title.trim(),
    message: input.message.trim(),
    target_path: input.targetPath || null,
    target_state: input.targetState || null,
    source_module: input.sourceModule || null,
    source_id: input.sourceId == null ? null : String(input.sourceId),
    dedupe_key: input.dedupeKey || null,
  };
  let insert = connection("notifications").insert(values);
  if (values.dedupe_key) insert = insert.onConflict("dedupe_key").ignore();
  const [created] = await insert.returning("*");
  if (created) return created;
  return connection("notifications").where({ dedupe_key: values.dedupe_key }).first();
};

const timeAgo = (value) => {
  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (elapsedSeconds < 60) return "Just now";
  const minutes = Math.floor(elapsedSeconds / 60);
  if (minutes < 60) return `${minutes} min${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? "" : "s"} ago`;
  return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
};

const notificationDto = (row) => ({
  id: row.id,
  category: row.category,
  type: row.type,
  title: row.title,
  message: row.message,
  time: timeAgo(row.created_at),
  createdAt: row.created_at,
  to: row.target_path,
  state: row.target_state,
  sourceModule: row.source_module,
  sourceId: row.source_id,
  isRead: row.is_read,
  readAt: row.read_at,
});

const list = async (user, filters) => {
  const actor = await getDoctor(user);
  const [result, unreadCount] = await Promise.all([
    model.list(actor.userId, {
      category: filters.category || null,
      search: filters.search || null,
      unread_only: filters.unread_only === true,
      page: filters.page || 1,
      page_size: filters.page_size || 25,
    }),
    model.unreadCount(actor.userId),
  ]);
  return {
    items: result.items.map(notificationDto),
    total: result.total,
    unread_count: unreadCount,
    page: filters.page || 1,
    page_size: filters.page_size || 25,
  };
};

const getUnreadCount = async (user) => {
  const actor = await getDoctor(user);
  return { count: await model.unreadCount(actor.userId) };
};

const markRead = async (user, value) => {
  const actor = await getDoctor(user);
  const row = await model.markRead(actor.userId, parseId(value));
  if (!row) throw httpError(404, "Notification not found");
  return row;
};

const markAllRead = async (user) => {
  const actor = await getDoctor(user);
  return { updated: await model.markAllRead(actor.userId) };
};

module.exports = { list, getUnreadCount, markRead, markAllRead, createNotification };
