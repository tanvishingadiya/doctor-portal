const db = require("../../../knex_db/db");

const DEFAULT_PERMISSIONS = {
  providerManagement: true,
  patientManagement: true,
  complianceModule: false,
  billingPayments: false,
  auditLogs: false,
  supportTickets: false,
};

const ADMIN_USER_SELECT_COLUMNS = [
  "u.id as user_id",
  "a.admin_id",
  "u.first_name",
  "u.last_name",
  "u.email",
  "u.phone",
  "u.status",
  "u.created_at",
  "u.updated_at",
  db.raw("COALESCE(aup.admin_role, 'Super Admin') as admin_role"),
  db.raw(
    `COALESCE(aup.permissions, '${JSON.stringify(DEFAULT_PERMISSIONS)}'::jsonb) as permissions`
  ),
  "aup.note",
  db.raw("COALESCE(aup.last_active_at, u.updated_at) as last_active_at"),
];

const baseAdminUsersQuery = (knexInstance = db) =>
  knexInstance("users as u")
    .innerJoin("roles as r", "u.role_id", "r.id")
    .leftJoin("admin as a", "u.id", "a.user_id")
    .leftJoin("admin_user_profiles as aup", "a.admin_id", "aup.admin_id")
    .whereRaw("LOWER(r.name) = 'admin'")
    .andWhere("u.is_deleted", false);

const applyAdminUserFilters = (query, { status, search }) => {
  if (status) {
    query.whereRaw("LOWER(u.status) = LOWER(?)", [String(status).trim()]);
  }

  if (search && String(search).trim()) {
    const pattern = `%${String(search).trim()}%`;
    query.andWhere((qb) => {
      qb.whereILike("u.first_name", pattern)
        .orWhereILike("u.last_name", pattern)
        .orWhereRaw("CONCAT(u.first_name, ' ', u.last_name) ILIKE ?", [pattern])
        .orWhereILike("u.email", pattern)
        .orWhereILike("aup.admin_role", pattern);
    });
  }

  return query;
};

const listAdminUsers = async ({ status, search, limit, offset }) => {
  const dataQuery = applyAdminUserFilters(
    baseAdminUsersQuery().select(ADMIN_USER_SELECT_COLUMNS),
    { status, search }
  )
    .orderBy("u.created_at", "desc")
    .limit(limit)
    .offset(offset);

  const countQuery = applyAdminUserFilters(
    baseAdminUsersQuery().count("u.id as total"),
    { status, search }
  ).first();

  const [rows, countResult] = await Promise.all([dataQuery, countQuery]);
  return {
    rows,
    total: Number(countResult?.total || 0),
  };
};

const findAdminUserById = async (id, knexInstance = db) =>
  baseAdminUsersQuery(knexInstance)
    .select(ADMIN_USER_SELECT_COLUMNS)
    .where((qb) => qb.where("a.admin_id", id).orWhere("u.id", id))
    .first();

const findAdminRole = async (knexInstance = db) =>
  knexInstance("roles")
    .select("id", "name")
    .whereRaw("LOWER(name) = 'admin'")
    .first();

const createAdminUser = async ({ userData, profileData }) => {
  return db.transaction(async (trx) => {
    const [user] = await trx("users").insert(userData).returning("id");
    const [adminRow] = await trx("admin")
      .insert({
        user_id: user.id,
        role_id: userData.role_id,
      })
      .returning("admin_id");

    await trx("admin_user_profiles").insert({
      admin_id: adminRow.admin_id,
      ...profileData,
    });

    return findAdminUserById(adminRow.admin_id, trx);
  });
};

const ensureAdminProfileRow = async (trx, userId, roleId) => {
  let adminRow = await trx("admin").where({ user_id: userId }).first();
  if (!adminRow) {
    const [inserted] = await trx("admin")
      .insert({ user_id: userId, role_id: roleId })
      .returning("*");
    adminRow = inserted;
  }

  const profile = await trx("admin_user_profiles")
    .where({ admin_id: adminRow.admin_id })
    .first();
  if (!profile) {
    await trx("admin_user_profiles").insert({
      admin_id: adminRow.admin_id,
      admin_role: "Compliance Admin",
      permissions: JSON.stringify(DEFAULT_PERMISSIONS),
    });
  }

  return adminRow.admin_id;
};

const updateAdminPermissions = async (userId, roleId, updates) => {
  return db.transaction(async (trx) => {
    const adminId = await ensureAdminProfileRow(trx, userId, roleId);
    await trx("admin_user_profiles")
      .where({ admin_id: adminId })
      .update({ ...updates, updated_at: trx.fn.now() });

    return findAdminUserById(adminId, trx);
  });
};

const updateAdminStatus = async (userId, status) => {
  await db("users")
    .where({ id: userId, is_deleted: false })
    .update({ status, updated_at: db.fn.now() });

  return findAdminUserById(userId);
};

module.exports = {
  DEFAULT_PERMISSIONS,
  listAdminUsers,
  findAdminUserById,
  findAdminRole,
  createAdminUser,
  updateAdminPermissions,
  updateAdminStatus,
};
