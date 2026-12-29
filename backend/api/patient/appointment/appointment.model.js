const db = require("../../../knex_db/db");

// Cache detected columns on `appointments` so both local and merged DB schemas work seamlessly
let cachedSchema = null;

const getAppointmentSchema = async (connection = db) => {
  if (cachedSchema) return cachedSchema;

  const [hasId, hasScheduledAt, hasAppointmentCode, hasScheduledDate] =
    await Promise.all([
      connection.schema.hasColumn("appointments", "id"),
      connection.schema.hasColumn("appointments", "scheduled_at"),
      connection.schema.hasColumn("appointments", "appointment_code"),
      connection.schema.hasColumn("appointments", "scheduled_date"),
    ]);

  cachedSchema = {
    pk: hasId ? "id" : "appointment_id",
    hasId,
    hasScheduledAt,
    hasAppointmentCode,
    hasScheduledDate,
    hasTechnicalLogs: await connection.schema.hasColumn("appointments", "technical_logs"),
    hasLobbyStatus: await connection.schema.hasColumn("appointments", "lobby_status"),
    hasStartedAt: await connection.schema.hasColumn("appointments", "started_at"),
    hasEndedAt: await connection.schema.hasColumn("appointments", "ended_at"),
    hasStartTime: await connection.schema.hasColumn("appointments", "start_time"),
    hasEndTime: await connection.schema.hasColumn("appointments", "end_time"),
    orderCol: hasScheduledAt ? "a.scheduled_at" : "a.scheduled_date",
  };
  return cachedSchema;
};

// STEP 1: Find the Patient profile linked to the logged-in user (users.id -> patient.patient_id)
const findPatientByUserId = async (userId) => {
  return db("patient").select("patient_id", "user_id").where({ user_id: userId }).first();
};

// STEP 2: Find the Doctor profile linked to the logged-in doctor user (users.id -> doctor.doc_id)
const findDoctorByUserId = async (userId) => {
  return db("doctor as d")
    .join("users as u", "d.user_id", "u.id")
    .select(
      "d.doc_id",
      "d.user_id",
      db.raw("CONCAT('Dr. ', u.first_name, ' ', u.last_name) as doctor_name")
    )
    .where("d.user_id", userId)
    .first();
};

// STEP 3: Find a Doctor by doc_id (used when a Patient books an appointment)
const findDoctorById = async (docId) => {
  return db("doctor as d")
    .join("users as u", "d.user_id", "u.id")
    .select("d.doc_id", "u.first_name", "u.last_name", "u.email")
    .where("d.doc_id", docId)
    .first();
};

// STEP 4: Check if the same doctor + date/time slot is already booked (prevents double-booking)
const findConflictingSlot = async (
  docId,
  { scheduledAt, scheduledDate, scheduledTime },
  excludeAppointmentId = null
) => {
  const schema = await getAppointmentSchema();
  const query = db("appointments")
    .select(schema.pk, "status")
    .where({ doc_id: docId })
    .whereIn("status", [
      "Pending Review",
      "Needs Info",
      "Confirmed",
      "Upcoming",
      "pending",
      "needs_info",
      "confirmed",
    ]);

  if (schema.hasScheduledAt) {
    query.where("scheduled_at", scheduledAt);
  } else {
    query.where({ scheduled_date: scheduledDate, scheduled_time: scheduledTime });
  }

  if (excludeAppointmentId) {
    query.whereNot(schema.pk, excludeAppointmentId);
  }

  return query.first();
};

// STEP 5: Insert a new appointment row
const createAppointment = async (data) => {
  const schema = await getAppointmentSchema();

  if (!schema.hasAppointmentCode) {
    const [appointment] = await db("appointments").insert(data).returning("*");
    return appointment;
  }

  return db.transaction(async (trx) => {
    const tempCode = `APT-TMP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const [created] = await trx("appointments")
      .insert({
        ...data,
        appointment_code: data.appointment_code || tempCode,
      })
      .returning("*");

    if (!data.appointment_code) {
      const pkVal = created[schema.pk];
      const [updated] = await trx("appointments")
        .where({ [schema.pk]: pkVal })
        .update({ appointment_code: `APT-${1000 + pkVal}` })
        .returning("*");
      return updated;
    }

    return created;
  });
};

// STEP 6: Get all appointments for a Patient filtered by tab statuses
const findAppointmentsByPatient = async (patientId, statuses) => {
  const schema = await getAppointmentSchema();

  return db("appointments as a")
    .join("doctor as d", "a.doc_id", "d.doc_id")
    .join("users as u", "d.user_id", "u.id")
    .select(
      "a.*",
      `a.${schema.pk} as appointment_id`,
      db.raw("CONCAT('Dr. ', u.first_name, ' ', u.last_name) as doctor_name")
    )
    .where("a.patient_id", patientId)
    .whereIn("a.status", statuses)
    .orderBy(schema.orderCol, "asc")
    .orderBy("a.created_at", "desc");
};

// STEP 7: Find the next Confirmed/Upcoming appointment for the Summary card (Requests & Upcoming tabs)
const findNextConfirmedAppointment = async (patientId) => {
  const schema = await getAppointmentSchema();
  const selectCols = [
    `a.${schema.pk} as appointment_id`,
    "a.consultation_type",
    db.raw("CONCAT('Dr. ', u.first_name, ' ', u.last_name) as doctor_name"),
  ];
  if (schema.hasScheduledAt) selectCols.push("a.scheduled_at");
  if (schema.hasScheduledDate) selectCols.push("a.scheduled_date", "a.scheduled_time");

  return db("appointments as a")
    .join("doctor as d", "a.doc_id", "d.doc_id")
    .join("users as u", "d.user_id", "u.id")
    .select(selectCols)
    .where("a.patient_id", patientId)
    .whereIn("a.status", ["Confirmed", "Upcoming", "confirmed"])
    .where((qb) => {
      qb.where(schema.orderCol, ">=", db.raw("CURRENT_DATE")).orWhereNull(schema.orderCol);
    })
    .orderBy(schema.orderCol, "asc")
    .orderBy(`a.${schema.pk}`, "asc")
    .first();
};

// STEP 8: Find the most recent Completed visit for the Summary card (Past tab)
const findLastCompletedAppointment = async (patientId) => {
  const schema = await getAppointmentSchema();
  const selectCols = [
    `a.${schema.pk} as appointment_id`,
    "a.consultation_type",
    db.raw("CONCAT('Dr. ', u.first_name, ' ', u.last_name) as doctor_name"),
  ];
  if (schema.hasScheduledAt) selectCols.push("a.scheduled_at");
  if (schema.hasScheduledDate) selectCols.push("a.scheduled_date", "a.scheduled_time");

  return db("appointments as a")
    .join("doctor as d", "a.doc_id", "d.doc_id")
    .join("users as u", "d.user_id", "u.id")
    .select(selectCols)
    .where("a.patient_id", patientId)
    .whereIn("a.status", ["Completed", "completed"])
    .orderBy(schema.orderCol, "desc")
    .orderBy(`a.${schema.pk}`, "desc")
    .first();
};

// STEP 9: Find one appointment owned by a Patient
const findAppointmentByIdAndPatient = async (appointmentId, patientId) => {
  const schema = await getAppointmentSchema();

  return db("appointments as a")
    .join("doctor as d", "a.doc_id", "d.doc_id")
    .join("users as u", "d.user_id", "u.id")
    .select(
      "a.*",
      `a.${schema.pk} as appointment_id`,
      db.raw("CONCAT('Dr. ', u.first_name, ' ', u.last_name) as doctor_name")
    )
    .where({ [`a.${schema.pk}`]: appointmentId, "a.patient_id": patientId })
    .first();
};

// STEP 10: Update an appointment owned by a Patient
const updateAppointmentById = async (appointmentId, patientId, updates) => {
  const schema = await getAppointmentSchema();

  const [updated] = await db("appointments")
    .where({ [schema.pk]: appointmentId, patient_id: patientId })
    .update({ ...updates, updated_at: db.fn.now() })
    .returning("*");
  return updated;
};

// STEP 11: Doctor-side queries (list appointments, find owned appointment, update status/summary)
const findAppointmentsByDoctor = async (docId, status = null) => {
  const schema = await getAppointmentSchema();

  const query = db("appointments as a")
    .join("patient as p", "a.patient_id", "p.patient_id")
    .join("users as pu", "p.user_id", "pu.id")
    .select(
      "a.*",
      `a.${schema.pk} as appointment_id`,
      db.raw("CONCAT(pu.first_name, ' ', pu.last_name) as patient_name")
    )
    .where("a.doc_id", docId);

  if (status) {
    query.where("a.status", status);
  }

  return query.orderBy(schema.orderCol, "asc").orderBy("a.created_at", "desc");
};

const findAppointmentByIdAndDoctor = async (appointmentId, docId) => {
  const schema = await getAppointmentSchema();
  return db("appointments")
    .where({ [schema.pk]: appointmentId, doc_id: docId })
    .first();
};

const updateAppointmentByDoctor = async (appointmentId, docId, updates) => {
  const schema = await getAppointmentSchema();
  const [updated] = await db("appointments")
    .where({ [schema.pk]: appointmentId, doc_id: docId })
    .update({ ...updates, updated_at: db.fn.now() })
    .returning("*");
  return updated;
};

// STEP 12: Sub-tab queries (Prescriptions, Lab Orders, Attachments, Payments, Messages)
const findPrescriptionsByAppointment = async (appointmentId) => {
  return db("appointment_prescriptions")
    .where({ appointment_id: appointmentId })
    .orderBy("prescribed_date", "desc");
};

const createPrescription = async (prescriptionData) => {
  const [row] = await db("appointment_prescriptions")
    .insert(prescriptionData)
    .returning("*");
  return row;
};

const findLabOrdersByAppointment = async (appointmentId) => {
  return db("appointment_lab_orders")
    .where({ appointment_id: appointmentId })
    .orderBy("order_date", "desc");
};

const createLabOrder = async (labOrderData) => {
  const [row] = await db("appointment_lab_orders")
    .insert(labOrderData)
    .returning("*");
  return row;
};

const findAttachmentsByAppointment = async (appointmentId) => {
  return db("appointment_attachments")
    .where({ appointment_id: appointmentId })
    .orderBy("uploaded_on", "desc");
};

const createAttachment = async (attachmentData) => {
  const [row] = await db("appointment_attachments")
    .insert(attachmentData)
    .returning("*");
  return row;
};

const findPaymentsByAppointment = async (appointmentId) => {
  return db("appointment_payments")
    .where({ appointment_id: appointmentId })
    .orderBy("payment_date", "desc");
};

const createPayment = async (paymentData) => {
  const [payment] = await db("appointment_payments").insert(paymentData).returning("*");
  return payment;
};

const findMessagesByAppointment = async (appointmentId) => {
  return db("appointment_messages")
    .where({ appointment_id: appointmentId })
    .orderBy("created_at", "asc");
};

const createMessage = async (messageData) => {
  const [message] = await db("appointment_messages").insert(messageData).returning("*");
  return message;
};

module.exports = {
  getAppointmentSchema,
  findPatientByUserId,
  findDoctorByUserId,
  findDoctorById,
  findConflictingSlot,
  createAppointment,
  findAppointmentsByPatient,
  findNextConfirmedAppointment,
  findLastCompletedAppointment,
  findAppointmentByIdAndPatient,
  updateAppointmentById,
  findAppointmentsByDoctor,
  findAppointmentByIdAndDoctor,
  updateAppointmentByDoctor,
  findPrescriptionsByAppointment,
  createPrescription,
  findLabOrdersByAppointment,
  createLabOrder,
  findAttachmentsByAppointment,
  createAttachment,
  findPaymentsByAppointment,
  createPayment,
  findMessagesByAppointment,
  createMessage,
};
