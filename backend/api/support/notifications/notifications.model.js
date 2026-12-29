const db = require("../../../knex_db/db");

const createNotifications = async (rows, trx = db) => {
  if (!rows || rows.length === 0) return [];
  return trx("support_notifications").insert(rows).returning("*");
};

const listForUser = async (recipientId, { unreadOnly = false, page = 1, limit = 10 }) => {
  const base = db("support_notifications as n")
    .leftJoin("support_tickets as t", "t.id", "n.ticket_id")
    .where("n.recipient_id", recipientId);

  if (unreadOnly) {
    base.where("n.is_read", false);
  }

  const [{ total }] = await base.clone().count("n.id as total");
  const rows = await base
    .clone()
    .select(
      "n.id",
      "n.recipient_id",
      "n.ticket_id",
      "t.ticket_code",
      "n.notification_type",
      "n.title",
      "n.message",
      "n.delivery_channel",
      "n.delivery_status",
      "n.is_read",
      "n.read_at",
      "n.created_at"
    )
    .orderBy("n.created_at", "desc")
    .orderBy("n.id", "desc")
    .limit(limit)
    .offset((page - 1) * limit);

  return { rows, total: Number(total || 0) };
};

const countUnread = async (recipientId) => {
  const row = await db("support_notifications")
    .where({ recipient_id: recipientId, is_read: false })
    .count("id as total")
    .first();
  return Number(row?.total || 0);
};

const markRead = async (recipientId, notificationId) => {
  const [updated] = await db("support_notifications")
    .where({ id: notificationId, recipient_id: recipientId })
    .update({ is_read: true, read_at: db.fn.now() })
    .returning("*");
  return updated || null;
};

const markAllRead = async (recipientId) =>
  db("support_notifications")
    .where({ recipient_id: recipientId, is_read: false })
    .update({ is_read: true, read_at: db.fn.now() });

const findActiveUserIdsByRole = async (roleName, trx = db) => {
  const rows = await trx("users as u")
    .join("roles as r", "r.id", "u.role_id")
    .whereRaw("lower(r.name) = ?", [roleName.toLowerCase()])
    .where({ "u.is_deleted": false, "u.status": "active" })
    .select("u.id");
  return rows.map((r) => r.id);
};

const findUserNotificationContact = (userId) =>
  db("users")
    .where({ id: userId, is_deleted: false })
    .select("id", "first_name", "last_name", "email", "phone")
    .first();

module.exports = {
  createNotifications,
  listForUser,
  countUnread,
  markRead,
  markAllRead,
  findActiveUserIdsByRole,
  findUserNotificationContact,
};
