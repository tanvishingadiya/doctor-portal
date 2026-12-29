// Database queries for the Notification page
const db = require("../../../knex_db/db");

// Fetch notifications for a user with optional type, unread, and search filters
const findNotifications = (userId, { type, search, unread } = {}) => {
  const query = db("notifications").where({ user_id: userId });

  if (type) {
    query.andWhereRaw("LOWER(type) = ?", [type.toLowerCase()]);
  }

  if (typeof unread === "boolean") {
    query.andWhere({ unread });
  }

  if (search && search.trim()) {
    const pattern = `%${search.trim()}%`;
    query.andWhere((qb) => {
      qb.whereILike("title", pattern).orWhereILike("message", pattern);
    });
  }

  return query.orderBy("created_at", "desc").orderBy("id", "desc");
};

// Count total notifications per tab and total unread count for the logged-in user
const getNotificationCounts = async (userId) => {
  const rows = await db("notifications")
    .where({ user_id: userId })
    .select("type")
    .count("* as total")
    .select(db.raw("SUM(CASE WHEN unread = true THEN 1 ELSE 0 END) as unread_total"))
    .groupBy("type");

  const counts = {
    all: 0,
    appointment: 0,
    message: 0,
    record: 0,
    payment: 0,
    system: 0,
  };
  let unreadCount = 0;

  for (const row of rows) {
    const key = String(row.type || "system").toLowerCase();
    const total = Number(row.total || 0);
    counts.all += total;
    if (Object.prototype.hasOwnProperty.call(counts, key)) {
      counts[key] += total;
    }
    unreadCount += Number(row.unread_total || 0);
  }

  return { unreadCount, counts };
};

module.exports = {
  findNotifications,
  getNotificationCounts,
};
