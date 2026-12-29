const patientModel = require("./patient.model");

const listPatients = async (doctorUserId, { search, allergy, page, limit }) => {
  const [rows, count] = await Promise.all([
    patientModel.listAssignedPatients(doctorUserId, {
      search, allergy, offset: (page - 1) * limit, limit,
    }),
    patientModel.countAssignedPatients(doctorUserId, { search, allergy }),
  ]);
  const total = Number(count?.total || 0);
  const patientIds = rows.map((row) => row.patient_id);
  const [conditions, allergies] = await Promise.all([
    patientModel.listPatientTerms("patient_conditions", patientIds),
    patientModel.listPatientTerms("patient_allergies", patientIds),
  ]);
  const conditionsByPatient = new Map();
  const allergiesByPatient = new Map();
  for (const row of conditions) conditionsByPatient.set(row.patient_id, [...(conditionsByPatient.get(row.patient_id) || []), row.name]);
  for (const row of allergies) allergiesByPatient.set(row.patient_id, [...(allergiesByPatient.get(row.patient_id) || []), row.name]);

  return {
    patients: rows.map((patient) => ({
      ...patient,
      conditions: conditionsByPatient.get(patient.patient_id) || [],
      allergies: allergiesByPatient.get(patient.patient_id) || [],
    })),
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit), has_more: page * limit < total },
  };
};

const getPatient = async (doctorUserId, patientId) => {
  const patient = await patientModel.findAssignedPatient(doctorUserId, patientId);
  if (!patient) return null;
  const [conditions, allergies] = await Promise.all([
    patientModel.listPatientTerms("patient_conditions", [patientId]),
    patientModel.listPatientTerms("patient_allergies", [patientId]),
  ]);
  return { ...patient, conditions: conditions.map((row) => row.name), allergies: allergies.map((row) => row.name) };
};

const getAppointmentHistory = async (doctorUserId, patientId) => {
  if (!(await getPatient(doctorUserId, patientId))) return null;
  return patientModel.listPatientAppointments(doctorUserId, patientId);
};

const getPatientNotes = async (doctorUserId, patientId) => {
  const patient = await patientModel.findAssignedPatient(doctorUserId, patientId);
  if (!patient) return null;
  const doctorId = await patientModel.getDoctorId(doctorUserId);
  return patientModel.listPatientNotes(doctorId, patient.patient_id);
};

const createPatientNote = async (doctorUserId, patientId, note) => {
  const patient = await patientModel.findAssignedPatient(doctorUserId, patientId);
  if (!patient) return null;
  const doctorId = await patientModel.getDoctorId(doctorUserId);
  return patientModel.createPatientNote(doctorId, patient.patient_id, note);
};

module.exports = { listPatients, getPatient, getAppointmentHistory, getPatientNotes, createPatientNote };
