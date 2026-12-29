const db = require("../../../knex_db/db");

const doctorColumn = async () => {
  const columns = await db("appointments").columnInfo();
  return columns.doctor_id ? "doctor_id" : "doc_id";
};

const activeDoctor = (userId) => db("doctor as d")
  .join("users as u", "u.id", "d.user_id")
  .where({ "d.user_id": userId, "u.is_deleted": false, "u.status": "active", "u.is_email_verified": true })
  .first({ id: "d.doc_id" });

const baseAppointments = (doctorId, date, column) => db("appointments as a")
  .join("patient as p", "p.patient_id", "a.patient_id")
  .join("users as pu", "pu.id", "p.user_id")
  .where(`a.${column}`, doctorId)
  .where("pu.is_deleted", false)
  .where("pu.status", "active")
  .whereRaw("(a.scheduled_at AT TIME ZONE ?)::date = ?::date", [process.env.APP_TIME_ZONE || "Asia/Kolkata", date]);

const pendingStatusFilter = (query) => query.whereRaw(
  "LOWER(REPLACE(REPLACE(status, ' ', '_'), '-', '_')) IN (?, ?)",
  ["pending", "pending_review"]
);

const scheduleStatusFilter = (query) => query.whereRaw(
  "LOWER(REPLACE(REPLACE(a.status, ' ', '_'), '-', '_')) IN (?, ?, ?, ?, ?, ?)",
  ["confirmed", "upcoming", "waiting", "in_progress", "completed", "no_show"]
);

const countRequests = async (doctorId) => {
  const column = await doctorColumn();
  return pendingStatusFilter(db("appointments").where(column, doctorId))
    .count({ total: "id" })
    .first();
};

const countTodayAppointments = async (doctorId, date) => {
  const column = await doctorColumn();
  return scheduleStatusFilter(baseAppointments(doctorId, date, column))
    .count({ total: "a.id" }).first();
};

const countCompletedToday = async (doctorId, date) => {
  const column = await doctorColumn();
  return baseAppointments(doctorId, date, column)
    .whereRaw("LOWER(a.status) = 'completed'")
    .count({ total: "a.id" }).first();
};

const countAssignedPatients = (doctorId) => db("patient as p")
  .join("users as pu", "pu.id", "p.user_id")
  .where("p.assigned_doctor_id", doctorId)
  .where("pu.is_deleted", false)
  .where("pu.status", "active")
  .countDistinct({ total: "p.patient_id" })
  .first();

const listTodayAppointments = async (doctorId, date, limit = 100) => {
  const column = await doctorColumn();
  return scheduleStatusFilter(baseAppointments(doctorId, date, column)).select(
    "a.id", "a.patient_id", "a.scheduled_at", "a.duration_minutes",
    "a.consultation_type", "a.status", "a.reason",
    db.raw("concat_ws(' ', pu.first_name, pu.last_name) as patient_name"),
    "p.date_of_birth", "p.gender", "p.emergency_contact_name", "p.emergency_contact_number"
  )
  .orderBy("a.scheduled_at", "asc")
  .limit(limit);
};

const listPendingRequests = async (doctorId, limit = 10) => {
  const column = await doctorColumn();
  const query = db("appointments as a")
  .join("patient as p", "p.patient_id", "a.patient_id")
  .join("users as pu", "pu.id", "p.user_id")
  .where(`a.${column}`, doctorId)
  .where("pu.is_deleted", false)
  .where("pu.status", "active");
  query.whereRaw("LOWER(REPLACE(REPLACE(a.status, ' ', '_'), '-', '_')) IN (?, ?)", ["pending", "pending_review"]);
  return query
  .select(
    "a.id", "a.patient_id", "a.scheduled_at", "a.duration_minutes",
    "a.consultation_type", "a.status", "a.reason",
    db.raw("concat_ws(' ', pu.first_name, pu.last_name) as patient_name"),
    "p.date_of_birth", "p.gender", "p.emergency_contact_name", "p.emergency_contact_number"
  )
  .orderBy("a.created_at", "desc")
  .limit(limit);
};

const listPatientHealthDetails = (patientIds) => Promise.all([
  db("patient_conditions").whereIn("patient_id", patientIds).select("patient_id", "name"),
  db("patient_allergies").whereIn("patient_id", patientIds)
    .select("patient_id", "allergen", "reaction", "severity"),
]);

module.exports = {
  activeDoctor,
  countRequests,
  countTodayAppointments,
  countCompletedToday,
  countAssignedPatients,
  listTodayAppointments,
  listPendingRequests,
  listPatientHealthDetails,
};
