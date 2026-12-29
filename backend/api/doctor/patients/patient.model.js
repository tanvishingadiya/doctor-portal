const db = require("../../../knex_db/db");

const directoryFields = [
  "patient.patient_id",
  db.raw("EXTRACT(YEAR FROM age(CURRENT_DATE, patient.date_of_birth))::int AS age"),
  "patient.gender",
  "users.first_name",
  "users.last_name",
  db.raw("COALESCE(NULLIF(TRIM(patient.location_state), ''), users.state) AS state"),
];

const assignedPatients = (doctorUserId) =>
  db("patient")
    .join("doctor", "doctor.doc_id", "patient.assigned_doctor_id")
    .join("users", "users.id", "patient.user_id")
    .where("doctor.user_id", doctorUserId)
    .where("users.is_deleted", false);

const listAssignedPatients = (doctorUserId, { search, allergy, limit, offset }) => {
  const query = assignedPatients(doctorUserId);
  if (search) {
    query.andWhere(function () {
      this.whereRaw(
        "strpos(lower(concat_ws(' ', users.first_name, users.last_name)), lower(?)) > 0",
        [search]
      ).orWhereRaw("patient.patient_id::text = ?", [search]);
    });
  }
  if (allergy === "allergies") {
    query.whereExists(
      db("patient_allergies as pa").select(db.raw("1")).whereRaw("pa.patient_id = patient.patient_id")
    );
  } else if (allergy === "none") {
    query.whereNotExists(
      db("patient_allergies as pa").select(db.raw("1")).whereRaw("pa.patient_id = patient.patient_id")
    );
  }

  return query.select(directoryFields)
    .orderBy("patient.patient_id", "asc")
    .limit(limit).offset(offset);
};

const countAssignedPatients = (doctorUserId, { search, allergy }) => {
  const query = assignedPatients(doctorUserId).countDistinct({ total: "patient.patient_id" });
  if (search) {
    query.andWhere(function () {
      this.whereRaw(
        "strpos(lower(concat_ws(' ', users.first_name, users.last_name)), lower(?)) > 0",
        [search]
      ).orWhereRaw("patient.patient_id::text = ?", [search]);
    });
  }
  if (allergy === "allergies") {
    query.whereExists(
      db("patient_allergies as pa").select(db.raw("1")).whereRaw("pa.patient_id = patient.patient_id")
    );
  } else if (allergy === "none") {
    query.whereNotExists(
      db("patient_allergies as pa").select(db.raw("1")).whereRaw("pa.patient_id = patient.patient_id")
    );
  }
  return query.first();
};

const findAssignedPatient = (doctorUserId, patientId) =>
  assignedPatients(doctorUserId).where("patient.patient_id", patientId)
    .first([
      ...directoryFields,
      "users.email", "users.phone", "users.country",
      "patient.date_of_birth", "patient.blood_group",
      "patient.emergency_contact_name", "patient.emergency_contact_number",
      "patient.full_address", "patient.zipcode", "patient.location_state", "patient.has_insurance",
    ]);

const listPatientTerms = (table, patientIds) => {
  if (!["patient_conditions", "patient_allergies"].includes(table) || !patientIds.length) return Promise.resolve([]);
  const nameColumn = table === "patient_allergies" ? "allergen" : "name";
  return db(table).whereIn("patient_id", patientIds).select("patient_id", `${nameColumn} as name`).orderBy(nameColumn);
};

const listPatientAppointments = async (doctorUserId, patientId) => {
  const doctorColumn = await db.schema.hasColumn("appointments", "doctor_id") ? "doctor_id" : "doc_id";
  return assignedPatients(doctorUserId)
    .join("appointments as a", function () {
      this.on("a.patient_id", "=", "patient.patient_id").andOn("a." + doctorColumn, "=", "doctor.doc_id");
    })
    .join("users as provider", "provider.id", "doctor.user_id")
    .where("patient.patient_id", patientId)
    .select("a.id", "a.scheduled_at", "a.consultation_type", "a.status",
      "provider.first_name as provider_first_name", "provider.last_name as provider_last_name")
    .orderByRaw("a.scheduled_at DESC NULLS LAST")
    .orderBy("a.id", "desc");
};

const listPatientNotes = (doctorId, patientId) => db("doctor_patient_notes")
  .where({ doctor_id: doctorId, patient_id: patientId })
  .select("id", "note", "created_at")
  .orderBy("created_at", "desc").orderBy("id", "desc");

const getDoctorId = async (doctorUserId) => {
  const doctor = await db("doctor").where({ user_id: doctorUserId }).first("doc_id");
  return doctor?.doc_id ?? null;
};

const createPatientNote = async (doctorId, patientId, note) => {
  const [created] = await db("doctor_patient_notes")
    .insert({ doctor_id: doctorId, patient_id: patientId, note: note.trim() })
    .returning(["id", "note", "created_at"]);
  return created;
};

module.exports = { listAssignedPatients, countAssignedPatients, findAssignedPatient, listPatientTerms, listPatientAppointments, listPatientNotes, createPatientNote, getDoctorId };
