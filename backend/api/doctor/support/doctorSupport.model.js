const db = require("../../../knex_db/db");

const findDoctorId = async (userId, query = db) => {
  const doctor = await query("doctor as d")
    .join("users as u", "d.user_id", "u.id")
    .select("d.doc_id")
    .where("u.id", userId)
    .where("u.is_deleted", false)
    .first();

  return doctor ? doctor.doc_id : null;
};

const createTicket = async (userId, values) =>
  db.transaction(async (trx) => {
    const doctorId = await findDoctorId(userId, trx);
    if (!doctorId) return null;

    const user = await trx("users").select("role_id").where({ id: userId }).first();
    const category = await trx("ticket_categories")
      .select("id", "name")
      .whereRaw("LOWER(name) = LOWER(?)", [values.category])
      .first();
    const priority = await trx("ticket_priorities")
      .select("id", "name")
      .whereRaw("LOWER(name) = LOWER(?)", [values.priority])
      .first();
    const status = await trx("ticket_statuses").select("id", "name").where({ code: "OPEN" }).first();
    if (!user?.role_id || !priority?.id || !status?.id) {
      throw new Error("Support ticket reference data is not initialized. Run database migrations first.");
    }
    const fallbackCategory = category || await trx("ticket_categories").select("id", "name").where({ code: "OTHER" }).first();
    if (!fallbackCategory?.id) {
      throw new Error("Support ticket categories are not initialized. Run database migrations first.");
    }

    const [ticket] = await trx("support_tickets")
      .insert({
        user_id: userId,
        doctor_id: doctorId,
        requester_role_id: user.role_id,
        category_id: fallbackCategory.id,
        priority_id: priority.id,
        status_id: status.id,
        category: values.category,
        priority: priority.name,
        status: status.name,
        subject: values.subject,
        description: values.description,
        last_activity_at: trx.fn.now(),
      })
      .returning([
        "id",
        "ticket_code",
        "category",
        "priority",
        "subject",
        "description",
        "status",
        "created_at",
        "updated_at",
      ]);
    return ticket;
  });

const listTickets = async (userId) => {
  const doctorId = await findDoctorId(userId);
  if (!doctorId) return [];

  return db("support_tickets as st")
    .select(
      "st.id",
      "st.ticket_code as ticketCode",
      "st.subject",
      "st.category",
      "st.status",
      "st.created_at as createdDate",
      "st.updated_at as lastUpdated"
    )
    .where("st.doctor_id", doctorId)
    .where("st.is_deleted", false)
    .orderBy("st.created_at", "desc");
};

const addAttachment = async (userId, ticketId, file) => {
  const doctorId = await findDoctorId(userId);
  if (!doctorId) return null;

  return db.transaction(async (trx) => {
    const ticket = await trx("support_tickets")
      .select("id")
      .where({ id: ticketId, doctor_id: doctorId, is_deleted: false })
      .first();
    if (!ticket) return null;

    const storageColumn = (await db.schema.hasColumn("support_ticket_attachments", "stored_name"))
      ? "stored_name"
      : "storage_key";
    const attachmentValues = {
      ticket_id: ticketId,
      uploaded_by: userId,
      attachment_kind: file.mimetype === "application/pdf" ? "document" : "image",
      original_name: file.originalname,
      mime_type: file.mimetype,
      size_bytes: file.size,
    };
    attachmentValues[storageColumn] = file.filename;
    const [attachment] = await trx("support_ticket_attachments")
      .insert(attachmentValues)
      .returning(["id", "ticket_id", "original_name", "mime_type", "size_bytes", "created_at"]);
    return attachment;
  });
};

module.exports = { createTicket, listTickets, addAttachment };
