const crypto = require("crypto");
const bcrypt = require("bcrypt");
const patientsModel = require("./patients.model");
const {
  createServiceError,
  getDuplicateError,
  parsePagination,
} = require("../../../utils/serviceHelpers");

const USER_UPDATABLE_FIELDS = [
  "first_name",
  "last_name",
  "phone",
  "email",
  "country",
  "state",
];

const PATIENT_UPDATABLE_FIELDS = [
  "dob",
  "gender",
  "blood_group",
  "emergency_contact",
  "emergency_name",
  "full_address",
  "zipcode",
  "location",
  "insurance_status",
  "service_key",
  "terms_accepted",
  "privacy_accepted",
  "telemedicine_consent",
];

const pickDefinedFields = (source, allowedKeys) => {
  const result = {};
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      result[key] = source[key] === "" ? null : source[key];
    }
  }
  return result;
};

const listPatients = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await patientsModel.listPatients({
    status: query.status,
    search: query.search,
    limit,
    offset,
  });

  return {
    patients: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const getPatientById = async (patientId) => {
  const patient = await patientsModel.findPatientById(patientId);
  if (!patient) {
    throw createServiceError("Patient not found", 404);
  }
  return patient;
};

const createPatient = async (payload) => {
  const patientRole = await patientsModel.findPatientRole();
  if (!patientRole) {
    throw createServiceError("Patient role is not configured", 500);
  }

  const rawPassword =
    payload.password && String(payload.password).trim()
      ? String(payload.password)
      : crypto.randomBytes(16).toString("hex");
  const hashedPassword = await bcrypt.hash(rawPassword, 10);

  const userData = {
    first_name: String(payload.first_name).trim(),
    last_name: String(payload.last_name).trim(),
    email: String(payload.email).trim().toLowerCase(),
    phone: String(payload.phone).trim(),
    password: hashedPassword,
    role_id: patientRole.id,
    country: payload.country || null,
    state: payload.state || null,
    status: payload.status || "active",
    is_verified: true,
    is_email_verified: true,
  };

  const patientData = pickDefinedFields(payload, PATIENT_UPDATABLE_FIELDS);

  try {
    return await patientsModel.createPatient({ userData, patientData });
  } catch (error) {
    const duplicate = getDuplicateError(error);
    if (duplicate) throw duplicate;
    throw error;
  }
};

const updatePatient = async (patientId, payload) => {
  const existing = await getPatientById(patientId);

  const userData = pickDefinedFields(payload, USER_UPDATABLE_FIELDS);
  if (userData.email) {
    userData.email = String(userData.email).trim().toLowerCase();
  }

  const patientData = pickDefinedFields(payload, PATIENT_UPDATABLE_FIELDS);

  if (Object.keys(userData).length === 0 && Object.keys(patientData).length === 0) {
    throw createServiceError("No valid fields provided for update", 400);
  }

  try {
    return await patientsModel.updatePatient(patientId, existing.user_id, {
      userData,
      patientData,
    });
  } catch (error) {
    const duplicate = getDuplicateError(error);
    if (duplicate) throw duplicate;
    throw error;
  }
};

const updatePatientStatus = async (patientId, { action, status }) => {
  const existing = await getPatientById(patientId);
  const key = String(action || status || "").trim().toLowerCase();

  if (key === "reset_access") {
    return patientsModel.updatePatientStatus(patientId, existing.user_id, {
      status: "active",
      token_version: existing.token_version ? existing.token_version + 1 : 1,
    });
  }

  if (!["active", "suspended", "inactive"].includes(key)) {
    throw createServiceError("Invalid patient status or action", 400);
  }

  return patientsModel.updatePatientStatus(patientId, existing.user_id, {
    status: key,
  });
};

const deletePatient = async (patientId) => {
  const existing = await getPatientById(patientId);
  await patientsModel.softDeletePatient(existing.user_id);
  return { patient_id: existing.patient_id, user_id: existing.user_id };
};

module.exports = {
  listPatients,
  getPatientById,
  createPatient,
  updatePatient,
  updatePatientStatus,
  deletePatient,
};
