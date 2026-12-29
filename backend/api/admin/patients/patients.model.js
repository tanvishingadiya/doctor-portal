const db = require("../../../knex_db/db");

const PATIENT_SELECT_COLUMNS = [
  "patient.patient_id",
  "patient.user_id",
  "users.first_name",
  "users.last_name",
  "users.email",
  "users.phone",
  "users.country",
  "users.state",
  "users.status",
  "users.is_verified",
  "users.is_email_verified",
  "users.token_version",
  "users.created_at",
  "users.updated_at",
  "patient.dob",
  "patient.gender",
  "patient.blood_group",
  "patient.emergency_contact",
  "patient.emergency_name",
  "patient.full_address",
  "patient.zipcode",
  "patient.location",
  "patient.insurance_status",
  "patient.service_key",
  "patient.terms_accepted",
  "patient.privacy_accepted",
  "patient.telemedicine_consent",
  "patient.created_at as profile_created_at",
  "patient.updated_at as profile_updated_at",
  db.raw(
    "(SELECT COUNT(*)::int FROM appointments WHERE appointments.patient_id = patient.patient_id) AS total_visits"
  ),
];

const basePatientQuery = (knexInstance = db) =>
  knexInstance("patient")
    .innerJoin("users", "patient.user_id", "users.id")
    .where("users.is_deleted", false);

const applyPatientFilters = (query, { status, search }) => {
  if (status) {
    const normalized = String(status).trim().toLowerCase();
    if (["active", "suspended", "inactive"].includes(normalized)) {
      query.where("users.status", normalized);
    }
  }

  if (search && String(search).trim()) {
    const pattern = `%${String(search).trim()}%`;
    query.andWhere((qb) => {
      qb.whereILike("users.first_name", pattern)
        .orWhereILike("users.last_name", pattern)
        .orWhereRaw("CONCAT(users.first_name, ' ', users.last_name) ILIKE ?", [pattern])
        .orWhereILike("users.email", pattern)
        .orWhereILike("users.phone", pattern);
    });
  }

  return query;
};

const listPatients = async ({ status, search, limit, offset }) => {
  const dataQuery = applyPatientFilters(
    basePatientQuery().select(PATIENT_SELECT_COLUMNS),
    { status, search }
  )
    .orderBy("patient.created_at", "desc")
    .limit(limit)
    .offset(offset);

  const countQuery = applyPatientFilters(
    basePatientQuery().count("patient.patient_id as total"),
    { status, search }
  ).first();

  const [rows, countResult] = await Promise.all([dataQuery, countQuery]);
  return {
    rows,
    total: Number(countResult?.total || 0),
  };
};

const findPatientById = async (patientId, knexInstance = db) => {
  return basePatientQuery(knexInstance)
    .select(PATIENT_SELECT_COLUMNS)
    .where("patient.patient_id", patientId)
    .first();
};

const findPatientRole = async (knexInstance = db) => {
  return knexInstance("roles")
    .select("id", "name")
    .whereRaw("LOWER(name) = 'patient'")
    .first();
};

const createPatient = async ({ userData, patientData }) => {
  return db.transaction(async (trx) => {
    const [user] = await trx("users").insert(userData).returning("id");
    const [patient] = await trx("patient")
      .insert({
        user_id: user.id,
        ...patientData,
      })
      .returning("patient_id");

    return findPatientById(patient.patient_id, trx);
  });
};

const updatePatient = async (patientId, userId, { userData, patientData }) => {
  return db.transaction(async (trx) => {
    if (Object.keys(userData).length > 0) {
      await trx("users")
        .where({ id: userId, is_deleted: false })
        .update({ ...userData, updated_at: trx.fn.now() });
    }

    if (Object.keys(patientData).length > 0) {
      await trx("patient")
        .where({ patient_id: patientId })
        .update({ ...patientData, updated_at: trx.fn.now() });
    }

    return findPatientById(patientId, trx);
  });
};

const updatePatientStatus = async (patientId, userId, userUpdates) => {
  await db("users")
    .where({ id: userId, is_deleted: false })
    .update({ ...userUpdates, updated_at: db.fn.now() });

  return findPatientById(patientId);
};

const softDeletePatient = async (userId) => {
  return db("users")
    .where({ id: userId, is_deleted: false })
    .update({
      is_deleted: true,
      deleted_at: db.fn.now(),
      status: "inactive",
      updated_at: db.fn.now(),
    });
};

module.exports = {
  listPatients,
  findPatientById,
  findPatientRole,
  createPatient,
  updatePatient,
  updatePatientStatus,
  softDeletePatient,
};
