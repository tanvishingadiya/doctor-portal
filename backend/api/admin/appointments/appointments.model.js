const db = require("../../../knex_db/db");

const APPOINTMENT_SELECT_COLUMNS = [
  "appointments.id",
  "appointments.appointment_code",
  "appointments.patient_id",
  "appointments.doc_id",
  "appointments.consultation_type",
  "appointments.status",
  "appointments.scheduled_at",
  "appointments.start_time",
  "appointments.end_time",
  "appointments.duration_minutes",
  "appointments.consent_status",
  "appointments.reason",
  "appointments.cancellation_reason",
  "appointments.cancelled_by",
  "appointments.cancelled_at",
  "appointments.technical_logs",
  "appointments.created_at",
  "appointments.updated_at",
  "pu.first_name as patient_first_name",
  "pu.last_name as patient_last_name",
  "pu.email as patient_email",
  "pu.phone as patient_phone",
  "du.first_name as provider_first_name",
  "du.last_name as provider_last_name",
  "du.email as provider_email",
  "doctor.specialties as provider_specialties",
];

const baseAppointmentQuery = (knexInstance = db) =>
  knexInstance("appointments")
    .innerJoin("patient", "appointments.patient_id", "patient.patient_id")
    .innerJoin("users as pu", "patient.user_id", "pu.id")
    .innerJoin("doctor", "appointments.doc_id", "doctor.doc_id")
    .innerJoin("users as du", "doctor.user_id", "du.id");

const applyAppointmentFilters = (query, { status, search }) => {
  if (status) {
    query.whereRaw("LOWER(appointments.status) = LOWER(?)", [String(status).trim()]);
  }

  if (search && String(search).trim()) {
    const pattern = `%${String(search).trim()}%`;
    query.andWhere((qb) => {
      qb.whereILike("appointments.appointment_code", pattern)
        .orWhereILike("pu.first_name", pattern)
        .orWhereILike("pu.last_name", pattern)
        .orWhereRaw("CONCAT(pu.first_name, ' ', pu.last_name) ILIKE ?", [pattern])
        .orWhereILike("du.first_name", pattern)
        .orWhereILike("du.last_name", pattern)
        .orWhereRaw("CONCAT(du.first_name, ' ', du.last_name) ILIKE ?", [pattern]);
    });
  }

  return query;
};

const listAppointments = async ({ status, search, limit, offset }) => {
  const dataQuery = applyAppointmentFilters(
    baseAppointmentQuery().select(APPOINTMENT_SELECT_COLUMNS),
    { status, search }
  )
    .orderBy("appointments.created_at", "desc")
    .limit(limit)
    .offset(offset);

  const countQuery = applyAppointmentFilters(
    baseAppointmentQuery().count("appointments.id as total"),
    { status, search }
  ).first();

  const [rows, countResult] = await Promise.all([dataQuery, countQuery]);
  return {
    rows,
    total: Number(countResult?.total || 0),
  };
};

const findAppointmentById = async (id, knexInstance = db) => {
  return baseAppointmentQuery(knexInstance)
    .select(APPOINTMENT_SELECT_COLUMNS)
    .where("appointments.id", id)
    .first();
};

const findPatientExists = async (patientId, knexInstance = db) => {
  return knexInstance("patient")
    .innerJoin("users", "patient.user_id", "users.id")
    .where("patient.patient_id", patientId)
    .andWhere("users.is_deleted", false)
    .select("patient.patient_id")
    .first();
};

const findDoctorExists = async (docId, knexInstance = db) => {
  return knexInstance("doctor")
    .innerJoin("users", "doctor.user_id", "users.id")
    .where("doctor.doc_id", docId)
    .andWhere("users.is_deleted", false)
    .select("doctor.doc_id")
    .first();
};

const createAppointment = async (appointmentData) => {
  return db.transaction(async (trx) => {
    const tempCode =
      appointmentData.appointment_code || `APT-TMP-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    const [created] = await trx("appointments")
      .insert({
        ...appointmentData,
        appointment_code: tempCode,
      })
      .returning("id");

    if (!appointmentData.appointment_code) {
      await trx("appointments")
        .where({ id: created.id })
        .update({ appointment_code: `APT-${1000 + created.id}` });
    }

    return findAppointmentById(created.id, trx);
  });
};

const updateAppointment = async (id, updates) => {
  await db("appointments")
    .where({ id })
    .update({ ...updates, updated_at: db.fn.now() });

  return findAppointmentById(id);
};

module.exports = {
  listAppointments,
  findAppointmentById,
  findPatientExists,
  findDoctorExists,
  createAppointment,
  updateAppointment,
};
