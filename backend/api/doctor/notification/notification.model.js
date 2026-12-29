const db = require("../../../knex_db/db");

const doctorForUser = async (userId) => db("doctor as d")
  .join("users as u", "d.user_id", "u.id")
  .where({ "d.user_id": userId, "u.is_deleted": false, "u.status": "active", "u.is_email_verified": true })
  .first("d.doc_id as id");

const list = async (userId, filters) => {
  const query = db("notifications as n").where("n.recipient_user_id", userId);
  if (filters.category) query.where("n.category", filters.category);
  if (filters.unread_only) query.where("n.is_read", false);
  if (filters.search) {
    const term = `%${filters.search}%`;
    query.where((builder) => builder
      .whereILike("n.title", term)
      .orWhereILike("n.message", term));
  }
  const total = await query.clone().clearSelect().countDistinct({ total: "n.id" }).first();
  const items = await query.clone()
    .select("n.id", "n.category", "n.type", "n.title", "n.message", "n.target_path", "n.target_state", "n.source_module", "n.source_id", "n.is_read", "n.read_at", "n.created_at")
    .orderBy("n.created_at", "desc")
    .orderBy("n.id", "desc")
    .limit(filters.page_size)
    .offset((filters.page - 1) * filters.page_size);
  return { items, total: Number(total.total) };
};

const unreadCount = async (userId) => {
  const row = await db("notifications").where({ recipient_user_id: userId, is_read: false }).count({ count: "id" }).first();
  return Number(row.count);
};

const markRead = async (userId, notificationId) => {
  const [row] = await db("notifications")
    .where({ id: notificationId, recipient_user_id: userId })
    .update({ is_read: true, read_at: db.fn.now(), updated_at: db.fn.now() })
    .returning(["id", "is_read", "read_at"]);
  return row || null;
};

const markAllRead = async (userId) => {
  const rows = await db("notifications")
    .where({ recipient_user_id: userId, is_read: false })
    .update({ is_read: true, read_at: db.fn.now(), updated_at: db.fn.now() })
    .returning("id");
  return rows.length;
};

module.exports = { db, doctorForUser, list, unreadCount, markRead, markAllRead };
