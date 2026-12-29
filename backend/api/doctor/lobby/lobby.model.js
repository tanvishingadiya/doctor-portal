const db = require("../../../knex_db/db");
const appointmentModel = require("../appointment/appointment.model");

const normalizeConsultationType = (value) => {
  const type = String(value || "video").trim().toLowerCase();
  if (type.startsWith("audio")) return "audio";
  if (type.startsWith("chat")) return "chat";
  return "video";
};

const listForDoctor = async (userId, date) => {
  const doctor = await db("doctor").where({ user_id: userId }).first("doc_id");
  if (!doctor) return null;
  const appointmentSchema = await appointmentModel.getAppointmentSchema();
  const appointmentColumns = await db("appointments").columnInfo();
  const scheduledColumn = appointmentSchema.hasScheduledAt ? "scheduled_at" : "scheduled_date";
  const [prescriptionDoctorId, prescriptionStatus] = await Promise.all([
    db.schema.hasColumn("prescriptions", "doctor_id"),
    db.schema.hasColumn("prescriptions", "status"),
  ]);
  const prescriptionDoctorColumn = prescriptionDoctorId ? "doctor_id" : "doc_id";

  const rows = await db("appointments as a")
    .join("patient as p", "a.patient_id", "p.patient_id")
    .join("users as pu", "p.user_id", "pu.id")
    .where(`a.${appointmentSchema.doctorColumn}`, doctor.doc_id)
    .whereRaw(
      "LOWER(REPLACE(REPLACE(a.status, ' ', '_'), '-', '_')) IN (?, ?, ?, ?)",
      ["confirmed", "upcoming", "waiting", "in_progress"]
    )
    .where((query) => {
      if (appointmentSchema.hasScheduledAt) {
        query.whereRaw("(a.scheduled_at AT TIME ZONE ?)::date = ?::date", [process.env.APP_TIME_ZONE || "Asia/Kolkata", date]);
      } else {
        query.where("a.scheduled_date", date);
      }
      if (appointmentColumns.lobby_status) {
        query.orWhereRaw("LOWER(COALESCE(a.lobby_status, '')) = 'waiting'");
      }
      if (appointmentColumns.technical_logs) {
        query.orWhereRaw(`(
          LOWER(COALESCE(a.technical_logs::jsonb ->> 'lobby_status', '')) = 'waiting'
          OR EXISTS (
            SELECT 1
            FROM jsonb_array_elements(
              CASE
                WHEN jsonb_typeof(a.technical_logs::jsonb) = 'array' THEN a.technical_logs::jsonb
                ELSE jsonb_build_array(a.technical_logs::jsonb)
              END
            ) AS lobby_entry(value)
            WHERE LOWER(COALESCE(lobby_entry.value ->> 'lobby_status', '')) = 'waiting'
          )
        )`);
      }
    })
    .whereIn("pu.status", ["active"])
    .where("pu.is_deleted", false)
    .select("a.id", "a.patient_id", db.raw(`a.${scheduledColumn} as scheduled_at`), "a.duration_minutes", "a.consultation_type", "a.status", "a.reason", "a.clinical_notes", "a.diagnosis", "a.chief_complaint", "pu.id as patient_user_id", "pu.first_name", "pu.last_name", db.raw("EXTRACT(YEAR FROM age(CURRENT_DATE, p.date_of_birth))::int AS patient_age"))
    .orderBy(`a.${scheduledColumn}`, "asc");

  return Promise.all(rows.map(async (row) => {
    const [conditions, allergies, medicationRows] = await Promise.all([
      db("patient_conditions").where({ patient_id: row.patient_id }).pluck("name"),
      db("patient_allergies").where({ patient_id: row.patient_id }).pluck("allergen"),
      db("prescriptions as pr").join("prescription_medications as pm", "pm.prescription_id", "pr.id")
        .where({ "pr.patient_id": row.patient_id, [`pr.${prescriptionDoctorColumn}`]: doctor.doc_id })
        .modify((query) => { if (prescriptionStatus) query.whereRaw("LOWER(pr.status) = 'active'"); })
        .orderBy("pr.created_at", "desc").limit(20).pluck("pm.name"),
    ]);
    const scheduledAt = new Date(row.scheduled_at);
    const now = Date.now();
    const time = new Intl.DateTimeFormat("en-US", { timeZone: process.env.APP_TIME_ZONE || "Asia/Kolkata", hour: "numeric", minute: "2-digit" }).format(scheduledAt);
    return {
      id: `APT-${String(row.id).padStart(4, "0")}`,
      appointmentId: row.id,
      patientId: row.patient_id,
      patientUserId: row.patient_user_id,
      name: `${row.first_name} ${row.last_name}`.trim(),
      age: row.patient_age ?? null,
      time,
      consultationType: normalizeConsultationType(row.consultation_type),
      type: normalizeConsultationType(row.consultation_type),
      status: ["confirmed", "upcoming"].includes(String(row.status).trim().toLowerCase().replace(/[\s-]+/g, "_"))
        ? "ready"
        : String(row.status).trim().toLowerCase().replace(/[\s-]+/g, "_") === "in_progress"
          ? "reconnecting"
          : "waiting",
      appointmentStatus: row.status,
      waitingMinutes: Math.max(0, Math.floor((now - scheduledAt.getTime()) / 60000)),
      shortReason: row.reason,
      reasonForVisit: row.reason,
      duration: `${row.duration_minutes} minutes`,
      clinicalNotes: row.clinical_notes || "",
      diagnosis: row.diagnosis || "",
      chiefComplaint: row.chief_complaint || row.reason,
      conditions,
      risks: [],
      allergies,
      medications: [...new Set(medicationRows)],
      scheduledAt: scheduledAt.toISOString(),
    };
  }));
};

const appointmentParticipants = async (appointmentId) => {
  const schema = await appointmentModel.getAppointmentSchema();
  return db("appointments as a")
    .join("doctor as d", `a.${schema.doctorColumn}`, "d.doc_id")
    .join("patient as p", "a.patient_id", "p.patient_id")
    .where("a.id", appointmentId)
    .whereRaw(
      "LOWER(REPLACE(REPLACE(a.status, ' ', '_'), '-', '_')) IN (?, ?, ?, ?)",
      ["confirmed", "upcoming", "waiting", "in_progress"]
    )
    .first({ doctorUserId: "d.user_id", patientUserId: "p.user_id" });
};

module.exports = { listForDoctor, appointmentParticipants };
