const db = require("../../../knex_db/db");

const findDoctor = (userId, query = db) =>
  query("doctor as d")
    .join("users as u", "d.user_id", "u.id")
    .select("d.doc_id")
    .where("u.id", userId)
    .where("u.is_deleted", false)
    .where("u.status", "active")
    .first();

const findPatient = (userId, query = db) =>
  query("patient as p")
    .join("users as u", "p.user_id", "u.id")
    .select("p.patient_id", "p.assigned_doctor_id")
    .where("u.id", userId)
    .where("u.is_deleted", false)
    .where("u.status", "active")
    .first();

const whereAppointmentLinked = (query) => query.where((builder) => {
  builder
    .whereColumn("p.assigned_doctor_id", "c.doctor_id")
    .orWhereExists(function () {
      this.select(db.raw("1"))
        .from("appointments as linked_appointment")
        .whereColumn("linked_appointment.patient_id", "c.patient_id")
        .whereRaw("COALESCE(linked_appointment.doctor_id, linked_appointment.doc_id) = c.doctor_id");
    });
});

const createOrGetConversation = async (userId, roleName, peerId) => {
  let doctorId;
  let patientId;

  if (roleName === "Doctor") {
    const doctor = await findDoctor(userId);
    if (!doctor) return null;

    const patient = await db("patient as p")
      .join("users as u", "p.user_id", "u.id")
      .select("p.patient_id")
      .where("p.patient_id", peerId)
      .where((builder) => builder
        .where("p.assigned_doctor_id", doctor.doc_id)
        .orWhereExists(function () {
          this.select(db.raw("1"))
            .from("appointments as linked_appointment")
            .whereColumn("linked_appointment.patient_id", "p.patient_id")
            .whereRaw("COALESCE(linked_appointment.doctor_id, linked_appointment.doc_id) = ?", [doctor.doc_id]);
        }))
      .where("u.is_deleted", false)
      .where("u.status", "active")
      .first();

    if (!patient) return null;

    doctorId = doctor.doc_id;
    patientId = patient.patient_id;
  } else if (roleName === "Patient") {
    const patient = await findPatient(userId);
    if (!patient) return null;

    const requestedDoctorId = peerId == null ? patient.assigned_doctor_id : Number(peerId);
    if (!Number.isSafeInteger(requestedDoctorId) || requestedDoctorId < 1) return null;

    const doctor = await db("doctor as d")
      .join("users as u", "d.user_id", "u.id")
      .select("d.doc_id")
      .where("d.doc_id", requestedDoctorId)
      .where("u.is_deleted", false)
      .where("u.status", "active")
      .first();
    if (!doctor) return null;

    const isAssigned = Number(patient.assigned_doctor_id) === requestedDoctorId;
    if (!isAssigned) {
      const linkedAppointment = await db("appointments")
        .where("patient_id", patient.patient_id)
        .where((builder) => builder.where("doctor_id", requestedDoctorId).orWhere("doc_id", requestedDoctorId))
        .first("id");
      if (!linkedAppointment) return null;
    }

    doctorId = requestedDoctorId;
    patientId = patient.patient_id;
  } else {
    return null;
  }

  await db("conversations")
    .insert({ doctor_id: doctorId, patient_id: patientId })
    .onConflict(["doctor_id", "patient_id"])
    .ignore();

  return db("conversations")
    .select("id", "doctor_id", "patient_id", "created_at", "updated_at")
    .where({ doctor_id: doctorId, patient_id: patientId })
    .first();
};

const findConversationForUser = (
  userId,
  roleName,
  conversationId,
  query = db
) => {
  const conversation = query("conversations as c")
    .join("doctor as d", "c.doctor_id", "d.doc_id")
    .join("patient as p", "c.patient_id", "p.patient_id")
    .join("users as du", "d.user_id", "du.id")
    .join("users as pu", "p.user_id", "pu.id")
    .select(
      "c.id",
      "c.doctor_id",
      "c.patient_id",
      "du.id as doctorUserId",
      "pu.id as patientUserId"
    )
    .where("c.id", conversationId)
    .where("du.is_deleted", false)
    .where("pu.is_deleted", false)
    .where("du.status", "active")
    .where("pu.status", "active");

  whereAppointmentLinked(conversation);

  if (roleName === "Doctor") {
    conversation.where("du.id", userId);
  } else if (roleName === "Patient") {
    conversation.where("pu.id", userId);
  } else {
    return null;
  }

  return conversation.first();
};

const listConversations = async (userId, roleName, filters = {}) => {
  const query = db("conversations as c")
    .join("doctor as d", "c.doctor_id", "d.doc_id")
    .join("patient as p", "c.patient_id", "p.patient_id")
    .join("users as du", "d.user_id", "du.id")
    .join("users as pu", "p.user_id", "pu.id")
    .select("c.id", "c.updated_at as updatedAt")
    .select(
      db.raw(
        `(SELECT type FROM messages m WHERE m.conversation_id = c.id ORDER BY m.id DESC LIMIT 1) AS "lastMessageType"`
      )
    )
    .select(
      db.raw(
        `(SELECT body_ciphertext FROM messages m WHERE m.conversation_id = c.id AND m.type = 'text' ORDER BY m.id DESC LIMIT 1) AS "lastMessageCiphertext"`
      )
    )
    .select(
      db.raw(
        `(SELECT created_at FROM messages m WHERE m.conversation_id = c.id ORDER BY m.id DESC LIMIT 1) AS "lastMessageAt"`
      )
    )
    .select(
      db.raw(
        `(SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id AND m.sender_user_id <> ? AND m.read_at IS NULL) AS "unreadCount"`,
        [userId]
      )
    )
    .where("du.is_deleted", false)
    .where("pu.is_deleted", false)
    .where("du.status", "active")
    .where("pu.status", "active");

  whereAppointmentLinked(query);

  if (roleName === "Doctor") {
    query
      .where("du.id", userId)
      .select(
        "p.patient_id as peerId",
        "pu.id as peerUserId",
        "pu.first_name as firstName",
        "pu.last_name as lastName"
      );
  } else if (roleName === "Patient") {
    query
      .where("pu.id", userId)
      .select(
        "d.doc_id as peerId",
        "du.id as peerUserId",
        "du.first_name as firstName",
        "du.last_name as lastName"
      );
  } else {
    return [];
  }

  if (filters.search) {
    const search = `%${filters.search}%`;
    query.andWhere((searchQuery) => {
      searchQuery
        .whereILike("du.first_name", search)
        .orWhereILike("du.last_name", search)
        .orWhereILike("pu.first_name", search)
        .orWhereILike("pu.last_name", search);
    });
  }

  if (filters.unreadOnly) {
    query.whereExists(function () {
      this.select(db.raw("1"))
        .from("messages as unread")
        .whereColumn("unread.conversation_id", "c.id")
        .where("unread.sender_user_id", "<>", userId)
        .whereNull("unread.read_at");
    });
  }

  // Include a directly opened thread even when it predates the latest 100.
  if (filters.pinnedId) query.orderByRaw("(c.id = ?) DESC", [filters.pinnedId]);
  return query.orderBy("c.updated_at", "desc").limit(100);
};

const listMessages = async (
  userId,
  roleName,
  conversationId,
  beforeId,
  limit = 50
) => {
  const conversation = await findConversationForUser(
    userId,
    roleName,
    conversationId
  );

  if (!conversation) return null;

  const query = db("messages")
    .select(
      "id",
      "conversation_id",
      "sender_user_id",
      "type",
      "body_ciphertext",
      "file_key",
      "file_name_ciphertext",
      "mime_type",
      "size_bytes",
      "duration_ms",
      "read_at",
      "created_at"
    )
    .where("conversation_id", conversationId);

  if (beforeId) {
    query.where("id", "<", beforeId);
  }

  const rows = await query.orderBy("id", "desc").limit(limit);
  return rows.reverse();
};

const addTextMessage = async (
  userId,
  roleName,
  conversationId,
  bodyCiphertext
) =>
  db.transaction(async (trx) => {
    const conversation = await findConversationForUser(
      userId,
      roleName,
      conversationId,
      trx
    );

    if (!conversation) return null;

    const [message] = await trx("messages")
      .insert({
        conversation_id: conversationId,
        sender_user_id: userId,
        type: "text",
        body_ciphertext: bodyCiphertext,
      })
      .returning([
        "id",
        "conversation_id",
        "sender_user_id",
        "type",
        "body_ciphertext",
        "read_at",
        "created_at",
      ]);

    await trx("conversations")
      .where("id", conversationId)
      .update({ updated_at: trx.fn.now() });

    return message;
  });

const addFileMessage = async (
  userId,
  roleName,
  conversationId,
  attachment
) =>
  db.transaction(async (trx) => {
    const conversation = await findConversationForUser(
      userId,
      roleName,
      conversationId,
      trx
    );

    if (!conversation) return null;

    const [message] = await trx("messages")
      .insert({
        conversation_id: conversationId,
        sender_user_id: userId,
        type: attachment.type,
        file_key: attachment.fileKey,
        file_name_ciphertext: attachment.fileNameCiphertext,
        mime_type: attachment.mimeType,
        size_bytes: attachment.sizeBytes,
        duration_ms: attachment.durationMs,
      })
      .returning([
        "id",
        "conversation_id",
        "sender_user_id",
        "type",
        "file_key",
        "file_name_ciphertext",
        "mime_type",
        "size_bytes",
        "duration_ms",
        "read_at",
        "created_at",
      ]);

    await trx("conversations")
      .where("id", conversationId)
      .update({ updated_at: trx.fn.now() });

    return message;
  });

const findFileMessageForUser = (userId, roleName, messageId) => {
  const query = db("messages as m")
    .join("conversations as c", "m.conversation_id", "c.id")
    .join("doctor as d", "c.doctor_id", "d.doc_id")
    .join("patient as p", "c.patient_id", "p.patient_id")
    .join("users as du", "d.user_id", "du.id")
    .join("users as pu", "p.user_id", "pu.id")
    .select(
      "m.id",
      "m.conversation_id",
      "m.type",
      "m.file_key",
      "m.file_name_ciphertext",
      "m.mime_type",
      "m.size_bytes",
      "m.duration_ms"
    )
    .where("m.id", messageId)
    .whereIn("m.type", ["image", "file", "audio"])
    .where("du.is_deleted", false)
    .where("pu.is_deleted", false)
    .where("du.status", "active")
    .where("pu.status", "active");

  whereAppointmentLinked(query);

  if (roleName === "Doctor") {
    query.where("du.id", userId);
  } else if (roleName === "Patient") {
    query.where("pu.id", userId);
  } else {
    return null;
  }

  return query.first();
};

const markConversationRead = async (userId, roleName, conversationId) => {
  const conversation = await findConversationForUser(
    userId,
    roleName,
    conversationId
  );

  if (!conversation) return null;

  const updated = await db("messages")
    .where("conversation_id", conversationId)
    .where("sender_user_id", "<>", userId)
    .whereNull("read_at")
    .update({ read_at: db.fn.now() })
    .returning("id");

  return { updatedCount: updated.length };
};

module.exports = {
  createOrGetConversation,
  findConversationForUser,
  listConversations,
  listMessages,
  addTextMessage,
  addFileMessage,
  findFileMessageForUser,
  markConversationRead,
};
