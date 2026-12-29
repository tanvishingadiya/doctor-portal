const db = require("../../../knex_db/db");

const getDoctor = async (userId) => db("doctor as d")
  .join("users as u", "d.user_id", "u.id")
  .where({ "d.user_id": userId, "u.is_deleted": false, "u.status": "active", "u.is_email_verified": true })
  .first({ id: "d.doc_id" });

const listAppointments = async (doctorId, from, to, timeZone) => {
  const doctorColumn = await db.schema.hasColumn("appointments", "doctor_id") ? "doctor_id" : "doc_id";
  return db("appointments as a")
    .join("patient as p", "a.patient_id", "p.patient_id")
    .join("users as pu", "p.user_id", "pu.id")
    .where(`a.${doctorColumn}`, doctorId)
    .where("pu.is_deleted", false)
    .where("pu.status", "active")
    .whereRaw("(a.scheduled_at AT TIME ZONE ?)::date >= ?::date AND (a.scheduled_at AT TIME ZONE ?)::date < ?::date", [timeZone, from, timeZone, to])
    .where("a.scheduled_at", "<=", db.fn.now())
    .select(
      "a.id", "a.patient_id", "a.scheduled_at", "a.duration_minutes",
      "a.consultation_type", "a.status", "pu.first_name", "pu.last_name"
    )
    .orderBy("a.scheduled_at", "desc");
};

const listInvoices = (doctorId, from, to, timeZone) => db("doctor_invoices as i")
  .where("i.doctor_id", doctorId)
  .whereRaw("(i.issued_at AT TIME ZONE ?)::date >= ?::date AND (i.issued_at AT TIME ZONE ?)::date < ?::date", [timeZone, from, timeZone, to])
  .select("i.patient_id", "i.currency", "i.status", "i.payout_status", "i.total_minor", "i.net_earnings_minor", "i.consultation_type", "i.consultation_reference", "i.consultation_at", "i.issued_at");

const listPrescriptions = async (doctorId, from, to, timeZone) => {
  const doctorColumn = await db.schema.hasColumn("prescriptions", "doctor_id") ? "doctor_id" : "doc_id";
  return db("prescriptions as rx")
    .where(`rx.${doctorColumn}`, doctorId)
    .whereRaw("LOWER(rx.status) = 'active'")
    .whereRaw("(rx.created_at AT TIME ZONE ?)::date >= ?::date AND (rx.created_at AT TIME ZONE ?)::date < ?::date", [timeZone, from, timeZone, to])
    .select("rx.id", "rx.patient_id", "rx.appointment_id", "rx.diagnosis", "rx.created_at");
};

const listMedicationCounts = async (doctorId, from, to, timeZone) => {
  const doctorColumn = await db.schema.hasColumn("prescriptions", "doctor_id") ? "doctor_id" : "doc_id";
  return db("prescription_medications as pm")
    .join("prescriptions as rx", "pm.prescription_id", "rx.id")
    .where(`rx.${doctorColumn}`, doctorId)
    .whereRaw("LOWER(rx.status) = 'active'")
    .whereRaw("(rx.created_at AT TIME ZONE ?)::date >= ?::date AND (rx.created_at AT TIME ZONE ?)::date < ?::date", [timeZone, from, timeZone, to])
    .groupBy("pm.name")
    .select("pm.name")
    .count({ count: "pm.id" })
    .orderBy("count", "desc")
    .limit(4);
};

const listEngagedPatientIds = (doctorId, from, to, timeZone) => db("messages as m")
  .join("conversations as c", "m.conversation_id", "c.id")
  .join("patient as p", "c.patient_id", "p.patient_id")
  .where("c.doctor_id", doctorId)
  .whereColumn("m.sender_user_id", "p.user_id")
  .whereRaw("(m.created_at AT TIME ZONE ?)::date >= ?::date AND (m.created_at AT TIME ZONE ?)::date < ?::date", [timeZone, from, timeZone, to])
  .distinct("c.patient_id");

module.exports = { db, getDoctor, listAppointments, listInvoices, listPrescriptions, listMedicationCounts, listEngagedPatientIds };
