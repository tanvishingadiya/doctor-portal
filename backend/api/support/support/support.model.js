const db = require("../../../knex_db/db");

// Escape SQL LIKE/ILIKE wildcards in user-supplied search strings
const escapeLike = (val) => val.replace(/[\\%_]/g, "\\$&");

// Map short category labels used in simple payloads to master category codes
const CATEGORY_CODE_ALIASES = {
  technical: "TECHNICAL",
  "technical issue": "TECHNICAL",
  appointment: "APPOINTMENT",
  "appointment issue": "APPOINTMENT",
  billing: "BILLING",
  "billing / payment": "BILLING",
  "payment / billing issue": "BILLING",
  insurance: "INSURANCE",
  "insurance issue": "INSURANCE",
  records: "RECORDS",
  "records / reports": "RECORDS",
  "records issue": "RECORDS",
  devices: "DEVICES",
  "devices & measurements": "DEVICES",
  privacy: "PRIVACY",
  "privacy & security": "PRIVACY",
  account: "ACCOUNT",
  "account / profile": "ACCOUNT",
  other: "OTHER",
};

const normalizeCategoryRef = (value) => {
  const trimmed = String(value || "").trim();
  return CATEGORY_CODE_ALIASES[trimmed.toLowerCase()] || trimmed;
};

// Base query joining ticket messages with sender name and role
const messageQuery = (conn = db) =>
  conn("support_ticket_messages as m")
    .join("users as u", "m.sender_id", "u.id")
    .join("roles as r", "u.role_id", "r.id")
    .select(
      "m.id",
      "m.ticket_id",
      "m.sender_id",
      "m.sender_type",
      "m.body",
      "m.message_type",
      "m.created_at",
      "m.updated_at",
      "u.first_name as sender_first_name",
      "u.last_name as sender_last_name",
      "r.name as sender_role"
    );

// Base query joining support_tickets with master category, status, and priority tables
const ticketBaseQuery = (conn = db) =>
  conn("support_tickets as t")
    .join("ticket_categories as cat", "cat.id", "t.category_id")
    .join("ticket_statuses as st", "st.id", "t.status_id")
    .join("ticket_priorities as pr", "pr.id", "t.priority_id")
    .where("t.is_deleted", false);

const TICKET_COLUMNS = [
  "t.id",
  "t.ticket_code",
  "t.user_id",
  "t.assigned_agent_id",
  "t.subject",
  "t.description",
  "cat.name as category",
  "cat.code as category_code",
  "pr.name as priority",
  "pr.code as priority_code",
  "st.name as status",
  "st.code as status_code",
  "t.created_at",
  "t.updated_at",
];

// List paginated tickets owned by the user with optional filters and search
const listMyTickets = async ({
  userId,
  search,
  status,
  category,
  startDateUtc,
  endDateUtc,
  page,
  limit,
}) => {
  const applyFilters = (q) => {
    q.where("t.user_id", userId);
    if (status && status.toLowerCase() !== "all status") {
      q.where((b) =>
        b
          .whereRaw("LOWER(st.name) = LOWER(?)", [status])
          .orWhereRaw("UPPER(st.code) = UPPER(?)", [status])
      );
    }
    if (category && !["category", "all"].includes(category.toLowerCase())) {
      const catRef = normalizeCategoryRef(category);
      q.where((b) =>
        b
          .whereRaw("LOWER(cat.name) = LOWER(?)", [category])
          .orWhereRaw("UPPER(cat.code) = UPPER(?)", [catRef])
      );
    }
    if (search) {
      const pattern = `%${escapeLike(search)}%`;
      q.where((b) =>
        b
          .where("t.ticket_code", "ILIKE", pattern)
          .orWhere("t.subject", "ILIKE", pattern)
          .orWhere("cat.name", "ILIKE", pattern)
      );
    }
    if (startDateUtc && endDateUtc) {
      q.where("t.created_at", ">=", startDateUtc).where("t.created_at", "<", endDateUtc);
    }
    return q;
  };

  const [{ total }] = await applyFilters(ticketBaseQuery().count("* as total"));
  const tickets = await applyFilters(ticketBaseQuery().select(TICKET_COLUMNS))
    .orderBy("t.created_at", "desc")
    .orderBy("t.id", "desc")
    .limit(limit)
    .offset((page - 1) * limit);

  return { tickets, total: Number(total || 0) };
};

// Resolve a master table row by code or name inside a transaction
const findMasterId = async (trx, table, ref, fallbackCode) => {
  const normalized = String(ref || "").trim();
  if (normalized) {
    const match = await trx(table)
      .select("id")
      .where({ is_active: true })
      .where((b) =>
        b
          .whereRaw("UPPER(code) = UPPER(?)", [normalized])
          .orWhereRaw("LOWER(name) = LOWER(?)", [normalized])
      )
      .first();
    if (match) return match.id;
  }

  const fallback = await trx(table)
    .select("id")
    .whereRaw("UPPER(code) = UPPER(?)", [fallbackCode])
    .first();
  return fallback?.id;
};

// Create a ticket in unified support_tickets and save the initial message if present
const createTicket = ({ userId, subject, description, category, priority, initialMessage }) =>
  db.transaction(async (trx) => {
    const user = await trx("users").select("role_id").where({ id: userId }).first();
    const categoryId = await findMasterId(
      trx,
      "ticket_categories",
      normalizeCategoryRef(category),
      "OTHER"
    );
    const priorityId = await findMasterId(trx, "ticket_priorities", priority || "Medium", "MEDIUM");
    const statusId = await findMasterId(trx, "ticket_statuses", "OPEN", "OPEN");

    const [inserted] = await trx("support_tickets")
      .insert({
        user_id: userId,
        requester_role_id: user.role_id,
        category_id: categoryId,
        priority_id: priorityId,
        status_id: statusId,
        subject,
        description: description || null,
      })
      .returning("id");

    const firstMsg = (initialMessage || description || "").trim();
    if (firstMsg) {
      await trx("support_ticket_messages").insert({
        ticket_id: inserted.id,
        sender_id: userId,
        sender_type: "user",
        body: firstMsg,
        message_type: "text",
      });
    }

    return ticketBaseQuery(trx).select(TICKET_COLUMNS).where("t.id", inserted.id).first();
  });

// Find a single ticket owned by the user using numeric id or ticket_code (e.g. TCK-001)
const findMyTicketByIdentifier = (userId, ticketIdentifier) => {
  const q = ticketBaseQuery()
    .join("users as u", "t.user_id", "u.id")
    .join("roles as r", "u.role_id", "r.id")
    .select(
      ...TICKET_COLUMNS,
      "u.first_name as user_first_name",
      "u.last_name as user_last_name",
      "u.email as user_email",
      "r.name as user_role"
    )
    .where("t.user_id", userId);

  if (/^[1-9]\d*$/.test(String(ticketIdentifier))) {
    return q.where("t.id", Number(ticketIdentifier)).first();
  }
  return q.whereRaw("UPPER(t.ticket_code) = UPPER(?)", [String(ticketIdentifier).trim()]).first();
};

// Fetch all messages for a ticket in chronological order
const listTicketMessages = (ticketId) =>
  messageQuery().where("m.ticket_id", ticketId).orderBy("m.created_at", "asc").orderBy("m.id", "asc");

// Insert a new reply message and bump the parent ticket's updated_at & last_activity_at
const addTicketMessage = ({ ticketId, senderId, senderType, message, messageType }) =>
  db.transaction(async (trx) => {
    const dbMessageType = ["text", "voice", "file", "system_event"].includes(messageType)
      ? messageType
      : messageType === "attachment"
        ? "file"
        : "text";

    const [inserted] = await trx("support_ticket_messages")
      .insert({
        ticket_id: ticketId,
        sender_id: senderId,
        sender_type: senderType,
        body: message,
        message_type: dbMessageType,
      })
      .returning("id");

    await trx("support_tickets")
      .where({ id: ticketId })
      .update({ updated_at: trx.fn.now(), last_activity_at: trx.fn.now() });

    return messageQuery(trx).where("m.id", inserted.id).first();
  });

// Fetch combined user + support_profiles record for the logged-in user
const findProfileByUserId = (userId) =>
  db("users as u")
    .join("roles as r", "u.role_id", "r.id")
    .leftJoin("support_profiles as sp", "sp.user_id", "u.id")
    .select(
      "u.id", "u.first_name", "u.last_name", "u.email", "u.phone",
      "u.state", "u.country", "u.status", "u.is_email_verified",
      "u.created_at", "u.updated_at",
      "r.id as role_id", "r.name as role_name",
      "sp.gender", "sp.city", "sp.profile_image"
    )
    .where({ "u.id": userId, "u.is_deleted": false })
    .first();

// Check whether another user already uses a given email or phone
const findOtherUserByField = (field, value, excludeUserId) =>
  db("users").select("id").where({ [field]: value }).whereNot("id", excludeUserId).first();

// Atomically update base fields in users and upsert extended fields in support_profiles
const updateProfileByUserId = async (userId, userFields, supportFields) => {
  await db.transaction(async (trx) => {
    if (Object.keys(userFields).length) {
      await trx("users")
        .where({ id: userId, is_deleted: false })
        .update({ ...userFields, updated_at: trx.fn.now() });
    }
    if (Object.keys(supportFields).length) {
      await trx("support_profiles")
        .insert({ user_id: userId, ...supportFields })
        .onConflict("user_id")
        .merge({ ...supportFields, updated_at: trx.fn.now() });
    }
  });
  return findProfileByUserId(userId);
};

module.exports = {
  listMyTickets,
  createTicket,
  findMyTicketByIdentifier,
  listTicketMessages,
  addTicketMessage,
  findProfileByUserId,
  findOtherUserByField,
  updateProfileByUserId,
};
