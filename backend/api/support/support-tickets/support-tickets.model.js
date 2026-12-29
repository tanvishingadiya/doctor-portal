const db = require("../../../knex_db/db");

const FULL_NAME = "(u.first_name || ' ' || u.last_name)";
const AGENT_NAME = "(a.first_name || ' ' || a.last_name)";
const ADMIN_NAME = "(adm.first_name || ' ' || adm.last_name)";

const escapeLike = (val) => String(val).replace(/[\\%_]/g, "\\$&");

const resolveMasterRow = (table, ref, trx = db) => {
  if (ref === undefined || ref === null || ref === "") return null;
  const q = trx(table).where({ is_active: true });
  if (/^\d+$/.test(String(ref))) {
    return q.andWhere("id", Number(ref)).first();
  }
  const normalized = String(ref).trim();
  return q
    .andWhere((b) =>
      b.whereRaw("UPPER(code) = UPPER(?)", [normalized]).orWhereRaw("LOWER(name) = LOWER(?)", [normalized])
    )
    .first();
};

const findCategory = (ref, trx = db) => resolveMasterRow("ticket_categories", ref, trx);
const findStatus = (ref, trx = db) => resolveMasterRow("ticket_statuses", ref, trx);
const findPriority = (ref, trx = db) => resolveMasterRow("ticket_priorities", ref, trx);
const findContactMethod = (ref, trx = db) => resolveMasterRow("contact_methods", ref, trx);

const getActiveCategories = (role) => {
  const q = db("ticket_categories")
    .where({ is_active: true })
    .orderBy("display_order", "asc")
    .orderBy("id", "asc");
  if (role && ["patient", "doctor", "support"].includes(role.toLowerCase())) {
    q.whereRaw("applicable_roles @> ?::jsonb", [JSON.stringify([role.toLowerCase()])]);
  }
  return q.select("id", "code", "name", "description", "applicable_roles");
};

const getActiveStatuses = () =>
  db("ticket_statuses")
    .where({ is_active: true })
    .orderBy("display_order", "asc")
    .select("id", "code", "name", "color_token", "is_terminal", "requires_admin_approval");

const getActivePriorities = () =>
  db("ticket_priorities")
    .where({ is_active: true })
    .orderBy("display_order", "asc")
    .select("id", "code", "name", "sla_hours", "color_token");

const getActiveContactMethods = () =>
  db("contact_methods")
    .where({ is_active: true })
    .orderBy("display_order", "asc")
    .select("id", "code", "name");

const findTicketByRef = (ref, trx = db) => {
  const q = trx("support_tickets as t")
    .join("ticket_statuses as st", "st.id", "t.status_id")
    .join("ticket_categories as cat", "cat.id", "t.category_id")
    .join("ticket_priorities as pr", "pr.id", "t.priority_id")
    .leftJoin("contact_methods as cm", "cm.id", "t.preferred_contact_method_id")
    .where("t.is_deleted", false);

  if (/^\d+$/.test(String(ref))) q.andWhere("t.id", Number(ref));
  else q.andWhereRaw("UPPER(t.ticket_code) = UPPER(?)", [String(ref).trim()]);

  return q
    .select(
      "t.*",
      "st.code as status_code",
      "st.name as status_name",
      "cat.code as category_code",
      "cat.name as category_name",
      "pr.code as priority_code",
      "pr.name as priority_name",
      "cm.code as contact_method_code",
      "cm.name as contact_method_name"
    )
    .first();
};

const baseListQuery = (trx = db) =>
  trx("support_tickets as t")
    .join("users as u", "u.id", "t.user_id")
    .join("roles as r", "r.id", "t.requester_role_id")
    .join("ticket_categories as cat", "cat.id", "t.category_id")
    .join("ticket_statuses as st", "st.id", "t.status_id")
    .join("ticket_priorities as pr", "pr.id", "t.priority_id")
    .leftJoin("contact_methods as cm", "cm.id", "t.preferred_contact_method_id")
    .leftJoin("users as a", "a.id", "t.assigned_agent_id")
    .leftJoin("users as adm", "adm.id", "t.approved_by_admin_id")
    .where("t.is_deleted", false);

const applyListFilters = (
  q,
  { status, statusId, category, categoryId, priority, priorityId, role, date, approvalStatus, assignedAgentId, userId, search }
) => {
  if (userId) q.where("t.user_id", Number(userId));
  if (assignedAgentId) q.where("t.assigned_agent_id", Number(assignedAgentId));
  if (statusId) q.where("t.status_id", Number(statusId));
  if (status && status.toLowerCase() !== "all") {
    q.where((b) =>
      b.whereRaw("UPPER(st.code) = UPPER(?)", [status]).orWhereRaw("LOWER(st.name) = LOWER(?)", [status])
    );
  }
  if (categoryId) q.where("t.category_id", Number(categoryId));
  if (category && category.toLowerCase() !== "all") {
    q.where((b) =>
      b.whereRaw("UPPER(cat.code) = UPPER(?)", [category]).orWhereRaw("LOWER(cat.name) = LOWER(?)", [category])
    );
  }
  if (priorityId) q.where("t.priority_id", Number(priorityId));
  if (priority) {
    q.where((b) =>
      b.whereRaw("UPPER(pr.code) = UPPER(?)", [priority]).orWhereRaw("LOWER(pr.name) = LOWER(?)", [priority])
    );
  }
  if (role) q.whereRaw("lower(r.name) = ?", [String(role).toLowerCase()]);
  if (approvalStatus) q.where("t.admin_approval_status", approvalStatus);
  if (date) q.whereRaw("t.created_at::date = ?", [date]);
  if (search) {
    const like = `%${escapeLike(search.trim())}%`;
    q.where((b) => {
      b.whereILike("t.ticket_code", like)
        .orWhereILike("t.subject", like)
        .orWhereILike("cat.name", like)
        .orWhereRaw(`${FULL_NAME} ILIKE ?`, [like]);
    });
  }
  return q;
};

const LIST_COLUMNS = [
  "t.id",
  "t.ticket_code",
  "t.subject",
  "t.description",
  "t.admin_approval_status",
  "t.admin_review_note",
  "t.created_at",
  "t.updated_at",
  "t.last_activity_at",
  "t.resolved_at",
  "t.closed_at",
  "t.user_id",
  "cat.id as category_id",
  "cat.code as category_code",
  "cat.name as category_name",
  "st.id as status_id",
  "st.code as status_code",
  "st.name as status_name",
  "st.color_token as status_color",
  "pr.id as priority_id",
  "pr.code as priority_code",
  "pr.name as priority_name",
  "pr.color_token as priority_color",
  "cm.id as contact_method_id",
  "cm.code as contact_method_code",
  "cm.name as contact_method_name",
  "t.assigned_agent_id",
  "t.approved_by_admin_id",
];

const listTickets = async (filters, { page, limit }) => {
  const countRow = await applyListFilters(baseListQuery(), filters)
    .count("t.id as total")
    .first();

  const rows = await applyListFilters(baseListQuery(), filters)
    .select(
      ...LIST_COLUMNS,
      db.raw(`${FULL_NAME} as user_name`),
      db.raw("lower(r.name) as user_role"),
      db.raw(`${AGENT_NAME} as assigned_agent_name`),
      db.raw(`${ADMIN_NAME} as approved_by_admin_name`)
    )
    .orderBy("t.created_at", "desc")
    .orderBy("t.id", "desc")
    .limit(limit)
    .offset((page - 1) * limit);

  return { rows, total: Number(countRow.total || 0) };
};

const getTicketCounts = async ({ assignedAgentId } = {}) => {
  const base = db("support_tickets as t")
    .join("ticket_statuses as st", "st.id", "t.status_id")
    .where("t.is_deleted", false);

  if (assignedAgentId) base.where("t.assigned_agent_id", Number(assignedAgentId));

  const statusRows = await base
    .clone()
    .groupBy("st.code")
    .select("st.code", db.raw("count(t.id)::int as count"));

  const approvalRows = await base
    .clone()
    .groupBy("t.admin_approval_status")
    .select("t.admin_approval_status", db.raw("count(t.id)::int as count"));

  return { statusRows, approvalRows };
};

const getTicketHeader = (ticketId) =>
  baseListQuery()
    .where("t.id", ticketId)
    .select(
      ...LIST_COLUMNS,
      "u.email as user_email",
      "u.phone as user_phone",
      db.raw(`${FULL_NAME} as user_name`),
      db.raw("lower(r.name) as user_role"),
      db.raw(`${AGENT_NAME} as assigned_agent_name`),
      db.raw(`${ADMIN_NAME} as approved_by_admin_name`)
    )
    .first();

const getMessages = (ticketId) =>
  db("support_ticket_messages as m")
    .join("users as s", "s.id", "m.sender_id")
    .join("roles as r", "r.id", "s.role_id")
    .where("m.ticket_id", ticketId)
    .select(
      "m.id",
      "m.sender_id",
      "m.sender_type",
      "m.message_type",
      "m.body",
      "m.created_at",
      db.raw("(s.first_name || ' ' || s.last_name) as sender_name"),
      db.raw("lower(r.name) as sender_role")
    )
    .orderBy("m.created_at", "asc")
    .orderBy("m.id", "asc");

const getAttachments = (ticketId) =>
  db("support_ticket_attachments")
    .where({ ticket_id: ticketId })
    .select(
      "id",
      "message_id",
      "attachment_kind",
      "original_name",
      "mime_type",
      "size_bytes",
      "duration_seconds",
      "created_at"
    )
    .orderBy("id", "asc");

const getAttachment = (ticketId, attachmentId) =>
  db("support_ticket_attachments").where({ ticket_id: ticketId, id: attachmentId }).first();

const getNotes = (ticketId) =>
  db("support_ticket_notes as n")
    .join("users as w", "w.id", "n.author_id")
    .where("n.ticket_id", ticketId)
    .select(
      "n.id",
      "n.note",
      "n.author_id",
      "n.created_at",
      db.raw("(w.first_name || ' ' || w.last_name) as author_name")
    )
    .orderBy("n.created_at", "desc")
    .orderBy("n.id", "desc");

const getHistory = (ticketId) =>
  db("support_ticket_history as h")
    .join("users as w", "w.id", "h.actor_id")
    .where("h.ticket_id", ticketId)
    .select(
      "h.id",
      "h.action",
      "h.from_value",
      "h.to_value",
      "h.remarks",
      "h.created_at",
      "h.actor_id",
      db.raw("(w.first_name || ' ' || w.last_name) as actor_name")
    )
    .orderBy("h.created_at", "desc")
    .orderBy("h.id", "desc");

const listAgents = () =>
  db("users as u")
    .join("roles as r", "r.id", "u.role_id")
    .whereRaw("lower(r.name) = 'support'")
    .where({ "u.is_deleted": false, "u.status": "active" })
    .select("u.id", "u.email", db.raw("(u.first_name || ' ' || u.last_name) as name"))
    .orderBy("u.first_name")
    .orderBy("u.last_name");

const findActiveAgentById = (id, trx = db) =>
  trx("users as u")
    .join("roles as r", "r.id", "u.role_id")
    .whereRaw("lower(r.name) = 'support'")
    .where({ "u.id": id, "u.is_deleted": false, "u.status": "active" })
    .select("u.id", "u.email", db.raw("(u.first_name || ' ' || u.last_name) as name"))
    .first();

const getUserName = async (id, trx = db) => {
  const u = await trx("users").where({ id }).first("first_name", "last_name");
  return u ? `${u.first_name} ${u.last_name}` : null;
};

module.exports = {
  findCategory,
  findStatus,
  findPriority,
  findContactMethod,
  getActiveCategories,
  getActiveStatuses,
  getActivePriorities,
  getActiveContactMethods,
  findTicketByRef,
  listTickets,
  getTicketCounts,
  getTicketHeader,
  getMessages,
  getAttachments,
  getAttachment,
  getNotes,
  getHistory,
  listAgents,
  findActiveAgentById,
  getUserName,
};
