const db = require("../knex_db/db");

const getRequestIp = (req) => {
  if (!req) return null;
  const forwarded = req.headers?.["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.trim()) {
    return forwarded.split(",")[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || null;
};

/**
 * Safely records an admin audit log entry without breaking the main request flow.
 */
const logAdminAction = async ({
  req = null,
  adminId = null,
  action,
  category = "Admin Action",
  targetType = null,
  targetId = null,
  details = {},
  platform = "Web",
}) => {
  try {
    const resolvedAdminId = adminId || req?.user?.id || null;
    await db("admin_audit_logs").insert({
      admin_id: resolvedAdminId,
      action,
      category,
      target_type: targetType,
      target_id: targetId,
      ip_address: getRequestIp(req),
      platform,
      details: JSON.stringify(details || {}),
    });
  } catch (error) {
    console.error("Failed to record admin audit log:", error.message);
  }
};

module.exports = {
  logAdminAction,
};
