const crypto = require("crypto");
const bcrypt = require("bcrypt");
const usersModel = require("./users.model");
const {
  createServiceError,
  getDuplicateError,
  parsePagination,
} = require("../../../utils/serviceHelpers");

const PERMISSION_KEYS = [
  "providerManagement",
  "patientManagement",
  "complianceModule",
  "billingPayments",
  "auditLogs",
  "supportTickets",
];

const formatAdminUser = (row) => {
  const permissions = {
    ...usersModel.DEFAULT_PERMISSIONS,
    ...(typeof row.permissions === "object" && row.permissions ? row.permissions : {}),
  };
  const accessibleCount = PERMISSION_KEYS.filter((k) => Boolean(permissions[k])).length;

  return {
    ...row,
    full_name: [row.first_name, row.last_name].filter(Boolean).join(" ").trim(),
    permissions,
    access_summary: {
      accessibleCount,
      restrictedCount: PERMISSION_KEYS.length - accessibleCount,
    },
  };
};

const listAdminUsers = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await usersModel.listAdminUsers({
    status: query.status,
    search: query.search,
    limit,
    offset,
  });

  return {
    users: rows.map(formatAdminUser),
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const getAdminUserById = async (id) => {
  const user = await usersModel.findAdminUserById(id);
  if (!user) {
    throw createServiceError("Admin user not found", 404);
  }
  return formatAdminUser(user);
};

const splitFullName = (fullName, firstName, lastName) => {
  if (firstName && String(firstName).trim()) {
    return {
      first_name: String(firstName).trim(),
      last_name: String(lastName || "").trim() || "Admin",
    };
  }
  const parts = String(fullName || "").trim().split(/\s+/);
  return {
    first_name: parts[0] || "Admin",
    last_name: parts.slice(1).join(" ") || "User",
  };
};

const createAdminUser = async (payload) => {
  const adminRoleRow = await usersModel.findAdminRole();
  if (!adminRoleRow) {
    throw createServiceError("Admin role is not configured", 500);
  }

  const { first_name, last_name } = splitFullName(
    payload.fullName || payload.full_name,
    payload.first_name,
    payload.last_name
  );

  const rawPassword =
    payload.password && String(payload.password).trim()
      ? String(payload.password)
      : crypto.randomBytes(16).toString("hex");
  const hashedPassword = await bcrypt.hash(rawPassword, 10);

  const generatedPhone =
    payload.phone && String(payload.phone).trim()
      ? String(payload.phone).trim()
      : String(crypto.randomInt(1000000000, 9999999999));

  const permissions = {
    ...usersModel.DEFAULT_PERMISSIONS,
    ...(typeof payload.permissions === "object" && payload.permissions
      ? payload.permissions
      : {}),
  };

  const userData = {
    first_name,
    last_name,
    email: String(payload.email).trim().toLowerCase(),
    phone: generatedPhone,
    password: hashedPassword,
    role_id: adminRoleRow.id,
    status: "active",
    is_verified: true,
    is_email_verified: true,
  };

  const profileData = {
    admin_role: String(payload.role || payload.admin_role || "Compliance Admin").trim(),
    permissions: JSON.stringify(permissions),
    note: payload.note ? String(payload.note).trim() : null,
    last_active_at: new Date(),
  };

  try {
    const created = await usersModel.createAdminUser({ userData, profileData });
    return formatAdminUser(created);
  } catch (error) {
    const duplicate = getDuplicateError(error);
    if (duplicate) throw duplicate;
    throw error;
  }
};

const updateAdminPermissions = async (id, payload) => {
  const existing = await getAdminUserById(id);
  const adminRoleRow = await usersModel.findAdminRole();

  const updates = {};
  if (payload.admin_role || payload.role) {
    updates.admin_role = String(payload.admin_role || payload.role).trim();
  }
  if (payload.permissions && typeof payload.permissions === "object") {
    const merged = { ...existing.permissions };
    for (const key of PERMISSION_KEYS) {
      if (Object.prototype.hasOwnProperty.call(payload.permissions, key)) {
        merged[key] = Boolean(payload.permissions[key]);
      }
    }
    updates.permissions = JSON.stringify(merged);
  }
  if (Object.prototype.hasOwnProperty.call(payload, "note")) {
    updates.note = payload.note ? String(payload.note).trim() : null;
  }

  if (Object.keys(updates).length === 0) {
    throw createServiceError("No valid fields provided for update", 400);
  }

  const updated = await usersModel.updateAdminPermissions(
    existing.user_id,
    adminRoleRow.id,
    updates
  );
  return formatAdminUser(updated);
};

const updateAdminStatus = async (id, currentAdminUserId, { action, status }) => {
  const existing = await getAdminUserById(id);
  const key = String(action || status || "").trim().toLowerCase();

  const nextStatus =
    key === "activate" || key === "active"
      ? "active"
      : key === "deactivate" || key === "inactive"
        ? "inactive"
        : null;

  if (!nextStatus) {
    throw createServiceError("Invalid status or action", 400);
  }

  if (nextStatus === "inactive" && existing.user_id === currentAdminUserId) {
    throw createServiceError("You cannot deactivate your own admin account", 400);
  }

  const updated = await usersModel.updateAdminStatus(existing.user_id, nextStatus);
  return formatAdminUser(updated);
};

module.exports = {
  listAdminUsers,
  getAdminUserById,
  createAdminUser,
  updateAdminPermissions,
  updateAdminStatus,
};
