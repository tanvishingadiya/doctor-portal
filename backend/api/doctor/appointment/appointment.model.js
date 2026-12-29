const db = require("../../../knex_db/db");
const timeZone = process.env.APP_TIME_ZONE || "Asia/Kolkata";

let cachedSchema = null;

const getAppointmentSchema = async (connection = db) => {
  if (cachedSchema) return cachedSchema;

  // A transaction uses a single pg client. Finish each metadata query before the next.
  const appointments = await connection("appointments").columnInfo();
  const messages = await connection("appointment_messages").columnInfo();
  const hasId = Boolean(appointments.id);
  const hasScheduledAt = Boolean(appointments.scheduled_at);
  const hasMsgId = Boolean(messages.id);
  const hasDoctorId = Boolean(appointments.doctor_id);
  const hasMessageText = Boolean(messages.message_text);
  const hasSenderRole = Boolean(messages.sender_role);

  cachedSchema = {
    pk: hasId ? "id" : "appointment_id",
    hasId,
    hasScheduledAt,
    orderCol: hasScheduledAt ? "a.scheduled_at" : "a.scheduled_date",
    doctorColumn: hasDoctorId ? "doctor_id" : "doc_id",
    msgPk: hasMsgId ? "id" : "message_id",
    msgTextCol: hasMessageText ? "message_text" : "message",
    hasMessageText,
    hasSenderRole,
  };
  return cachedSchema;
};

const profileForUser = async (userId, roleName, connection = db) => {
  if (roleName === "doctor") {
    return connection("doctor as d")
      .join("users as u", "d.user_id", "u.id")
      .select({ profile_id: "d.doc_id" })
      .where({ "d.user_id": userId, "u.is_deleted": false, "u.status": "active", "u.is_email_verified": true })
      .first();
  }
  return null;
};

const lockDoctor = (connection, doctorId) =>
  connection("doctor").where({ doc_id: doctorId }).forUpdate().first();

const applyOwnerScope = (query, actor, schema) => {
  return query.whereIn(
    `a.${schema.doctorColumn}`,
    db("doctor").select("doc_id").where({ user_id: actor.id })
  );
};

const appointmentSelect = (query, schema) =>
  query
    .join("doctor as d", `a.${schema.doctorColumn}`, "d.doc_id")
    .join("users as du", "d.user_id", "du.id")
    .join("patient as p", "a.patient_id", "p.patient_id")
    .join("users as pu", "p.user_id", "pu.id")
    .select(
      "a.*",
      "p.patient_id as patient_profile_id",
      "p.user_id as patient_user_id",
      db.raw("EXTRACT(YEAR FROM age(CURRENT_DATE, p.date_of_birth))::int AS patient_age"),
      "d.doc_id as doctor_profile_id",
      "d.user_id as doctor_user_id",
      db.raw("concat_ws(' ', pu.first_name, pu.last_name) as patient_name"),
      "pu.email as patient_account_email",
      db.raw("concat_ws(' ', du.first_name, du.last_name) as doctor_name"),
      "du.email as doctor_account_email"
    );

const listAppointments = async (actor, filters) => {
  const schema = await getAppointmentSchema();
  const query = applyOwnerScope(appointmentSelect(db("appointments as a"), schema), actor, schema);

  if (filters.status) query.where("a.status", filters.status);
  if (filters.consultation_type) query.where("a.consultation_type", filters.consultation_type);

  if (filters.tab === "requests") {
    query.whereIn("a.status", ["pending", "needs_info", "Pending Review", "Needs Info"]);
  } else if (filters.tab === "upcoming") {
    query.whereIn("a.status", ["confirmed", "waiting", "in_progress", "Confirmed", "Upcoming"]);
    if (schema.hasScheduledAt) {
      query.where("a.scheduled_at", ">=", db.fn.now());
    } else {
      query.where("a.scheduled_date", ">=", db.raw("CURRENT_DATE"));
    }
  } else if (filters.tab === "past") {
    query.where((builder) => {
      builder.whereIn("a.status", ["completed", "cancelled", "rejected", "no_show", "Completed", "Cancelled", "Rejected"]);
      if (schema.hasScheduledAt) {
        builder.orWhere("a.scheduled_at", "<", db.fn.now());
      } else {
        builder.orWhere("a.scheduled_date", "<", db.raw("CURRENT_DATE"));
      }
    });
  }

  if (filters.scheduled_date) {
    if (schema.hasScheduledAt) {
      query.whereRaw("(a.scheduled_at AT TIME ZONE ?)::date = ?::date", [timeZone, filters.scheduled_date]);
    } else {
      query.where("a.scheduled_date", filters.scheduled_date);
    }
  }

  if (filters.search) {
    const search = `%${filters.search.toLowerCase()}%`;
    query.where((builder) =>
      builder
        .whereRaw("lower(concat_ws(' ', pu.first_name, pu.last_name)) LIKE ?", [search])
        .orWhereRaw(`cast(a.${schema.pk} as text) LIKE ?`, [search])
        .orWhereRaw("lower(a.status) LIKE ?", [search])
    );
  }

  const countQuery = query.clone().clearSelect().clearOrder().countDistinct({ total: `a.${schema.pk}` }).first();
  const [totalRow, items] = await Promise.all([
    countQuery,
    query.clone()
      .orderBy(schema.orderCol, filters.order === "desc" ? "desc" : "asc")
      .limit(filters.page_size)
      .offset((filters.page - 1) * filters.page_size),
  ]);

  return { items, total: Number(totalRow.total), page: filters.page, page_size: filters.page_size };
};

const getAppointment = async (id, actor, connection = db) => {
  const schema = await getAppointmentSchema(connection);
  const query = applyOwnerScope(appointmentSelect(connection("appointments as a"), schema), actor, schema)
    .where(`a.${schema.pk}`, id);
  return query.first();
};

const getOwnedAppointmentForUpdate = async (connection, id, actor) => {
  const schema = await getAppointmentSchema(connection);
  const query = connection("appointments as a")
    .select("a.*")
    .where(`a.${schema.pk}`, id)
    .whereIn(`a.${schema.doctorColumn}`, connection("doctor").select("doc_id").where({ user_id: actor.id }));
  return query.forUpdate().first();
};

const doctorHasConflict = async (connection, doctorId, scheduledAt, durationMinutes, excludeId) => {
  const schema = await getAppointmentSchema(connection);
  const start = new Date(scheduledAt);
  const end = new Date(start.getTime() + (durationMinutes || 15) * 60_000);

  let query = connection("appointments")
    .where({ [schema.doctorColumn]: doctorId })
    .whereIn("status", ["confirmed", "Confirmed", "Upcoming", "waiting", "in_progress"]);

  if (schema.hasScheduledAt) {
    query.whereRaw("scheduled_at < ? AND scheduled_at + (COALESCE(duration_minutes, 15) * interval '1 minute') > ?", [end, start]);
  } else {
    const datePart = start.toISOString().slice(0, 10);
    query.where({ scheduled_date: datePart });
  }

  if (excludeId) query = query.whereNot({ [schema.pk]: excludeId });
  return Boolean(await query.first(schema.pk));
};

const updateAppointment = async (connection, id, changes) => {
  const schema = await getAppointmentSchema(connection);
  const [updated] = await connection("appointments")
    .where({ [schema.pk]: id })
    .update({ ...changes, updated_at: connection.fn.now() })
    .returning(schema.pk);
  return updated ? updated[schema.pk] : null;
};

const insertMessage = async (connection, { appointmentId, senderUserId, message }) => {
  const schema = await getAppointmentSchema(connection);
  const insertPayload = { appointment_id: appointmentId, sender_user_id: senderUserId };
  if (schema.msgTextCol === "message") insertPayload.message = message;
  if (schema.hasMessageText) insertPayload.message_text = message;
  if (schema.hasSenderRole) insertPayload.sender_role = "doctor";

  const [row] = await connection("appointment_messages")
    .insert(insertPayload)
    .returning([
      `${schema.msgPk} as id`,
      "appointment_id",
      "sender_user_id",
      `${schema.msgTextCol} as message`,
      "created_at",
    ]);
  return row;
};

const listMessages = async (appointmentId) => {
  const schema = await getAppointmentSchema();
  return db("appointment_messages as m")
    .join("users as u", "m.sender_user_id", "u.id")
    .where("m.appointment_id", appointmentId)
    .select(
      `m.${schema.msgPk} as id`,
      "m.appointment_id",
      "m.sender_user_id",
      `m.${schema.msgTextCol} as message`,
      ...(schema.hasSenderRole ? ["m.sender_role"] : []),
      "m.created_at",
      db.raw("concat_ws(' ', u.first_name, u.last_name) as sender_name")
    )
    .orderBy("m.created_at", "asc");
};

module.exports = {
  db,
  getAppointmentSchema,
  profileForUser,
  lockDoctor,
  listAppointments,
  getAppointment,
  getOwnedAppointmentForUpdate,
  doctorHasConflict,
  updateAppointment,
  insertMessage,
  listMessages,
};
