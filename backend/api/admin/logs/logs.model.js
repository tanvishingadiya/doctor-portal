const db = require("../../../knex_db/db");

const LOG_SELECT_COLUMNS = [
  "l.id",
  "l.admin_id",
  "l.action",
  "l.category",
  "l.target_type",
  "l.target_id",
  "l.ip_address",
  "l.platform",
  "l.details",
  "l.created_at",
  "u.first_name as admin_first_name",
  "u.last_name as admin_last_name",
  "u.email as admin_email",
  "aup.admin_role as admin_role",
];

const CATEGORY_TAB_MAP = {
  "admin actions": "Admin Action",
  "admin action": "Admin Action",
  "provider actions": "Provider Action",
  "provider action": "Provider Action",
  "billing actions": "Billing Action",
  "billing action": "Billing Action",
  "suspensions": "Suspension",
  "suspension": "Suspension",
};

const baseLogsQuery = (knexInstance = db) =>
  knexInstance("admin_audit_logs as l")
    .leftJoin("users as u", "l.admin_id", "u.id")
    .leftJoin("admin as a", "u.id", "a.user_id")
    .leftJoin("admin_user_profiles as aup", "a.admin_id", "aup.admin_id");

const applyLogFilters = (query, { category, search }) => {
  if (category && String(category).trim().toLowerCase() !== "all") {
    const mapped =
      CATEGORY_TAB_MAP[String(category).trim().toLowerCase()] ||
      String(category).trim();
    query.whereRaw("LOWER(l.category) = LOWER(?)", [mapped]);
  }

  if (search && String(search).trim()) {
    const pattern = `%${String(search).trim()}%`;
    query.andWhere((qb) => {
      qb.whereILike("l.action", pattern)
        .orWhereILike("l.category", pattern)
        .orWhereILike("u.first_name", pattern)
        .orWhereILike("u.last_name", pattern)
        .orWhereRaw("CONCAT(u.first_name, ' ', u.last_name) ILIKE ?", [pattern]);
    });
  }

  return query;
};

const listLogs = async ({ category, search, limit, offset }) => {
  const dataQuery = applyLogFilters(baseLogsQuery().select(LOG_SELECT_COLUMNS), {
    category,
    search,
  })
    .orderBy("l.created_at", "desc")
    .limit(limit)
    .offset(offset);

  const countQuery = applyLogFilters(
    baseLogsQuery().count("l.id as total"),
    { category, search }
  ).first();

  const [rows, countResult] = await Promise.all([dataQuery, countQuery]);
  return {
    rows,
    total: Number(countResult?.total || 0),
  };
};

const findLogById = async (id) =>
  baseLogsQuery().select(LOG_SELECT_COLUMNS).where("l.id", id).first();

module.exports = {
  listLogs,
  findLogById,
};
