const model = require("./dashboard.model");

const fail = (status, message) => Object.assign(new Error(message), { status, statusCode: status });
const TIME_ZONE = process.env.APP_TIME_ZONE || "Asia/Kolkata";

const localDate = (date = new Date()) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};

const ageFromDob = (value) => {
  if (!value) return null;
  const dob = new Date(`${String(value).slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(dob.getTime())) return null;
  const today = new Date(`${localDate()}T00:00:00Z`);
  let age = today.getUTCFullYear() - dob.getUTCFullYear();
  if (today.getUTCMonth() < dob.getUTCMonth()
    || (today.getUTCMonth() === dob.getUTCMonth() && today.getUTCDate() < dob.getUTCDate())) age -= 1;
  return age >= 0 && age <= 130 ? age : null;
};

const formatTime = (value) => new Intl.DateTimeFormat("en-US", {
  timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit",
}).format(new Date(value));

const enrichRows = (rows, conditions, allergies, section) => {
  const conditionMap = new Map();
  const allergyMap = new Map();
  conditions.forEach(({ patient_id, name }) => {
    if (!conditionMap.has(patient_id)) conditionMap.set(patient_id, []);
    conditionMap.get(patient_id).push(name);
  });
  allergies.forEach(({ patient_id, allergen, reaction, severity }) => {
    if (!allergyMap.has(patient_id)) allergyMap.set(patient_id, []);
    allergyMap.get(patient_id).push({ name: allergen, reaction: reaction || null, severity: severity || null });
  });

  return rows.map((row) => ({
    id: row.id,
    appointmentId: row.id,
    patientId: row.patient_id,
    patientName: row.patient_name || "Patient",
    age: ageFromDob(row.date_of_birth),
    gender: row.gender || null,
    emergencyContact: row.emergency_contact_name || row.emergency_contact_number
      ? { name: row.emergency_contact_name || null, phone: row.emergency_contact_number || null }
      : null,
    scheduledAt: new Date(row.scheduled_at).toISOString(),
    time: formatTime(row.scheduled_at),
    durationMinutes: row.duration_minutes,
    type: row.consultation_type,
    status: row.status,
    reason: row.reason,
    conditions: conditionMap.get(row.patient_id) || [],
    allergies: allergyMap.get(row.patient_id) || [],
    // No clinician-authored risk flag exists in the current schema; do not infer a diagnosis/risk.
    riskIndicator: null,
    section,
  }));
};

const getDashboard = async (user) => {
  if (String(user?.roleName || "").toLowerCase() !== "doctor") throw fail(403, "Doctor access is required");
  const doctor = await model.activeDoctor(user.id);
  if (!doctor) throw fail(403, "Active doctor profile is required");

  const date = localDate();
  const [requests, todayCount, completedCount, patientsCount, appointments, pendingRequests] = await Promise.all([
    model.countRequests(doctor.id),
    model.countTodayAppointments(doctor.id, date),
    model.countCompletedToday(doctor.id, date),
    model.countAssignedPatients(doctor.id),
    model.listTodayAppointments(doctor.id, date),
    model.listPendingRequests(doctor.id),
  ]);

  const patientIds = [...new Set([...appointments, ...pendingRequests].map((row) => row.patient_id))];
  const [conditions, allergies] = patientIds.length ? await model.listPatientHealthDetails(patientIds) : [[], []];

  return {
    date,
    timeZone: TIME_ZONE,
    stats: {
      newRequests: Number(requests?.total || 0),
      todaysAppointments: Number(todayCount?.total || 0),
      completedToday: Number(completedCount?.total || 0),
      totalPatients: Number(patientsCount?.total || 0),
    },
    todaySchedule: enrichRows(appointments, conditions, allergies, "schedule"),
    appointmentRequests: enrichRows(pendingRequests, conditions, allergies, "request"),
    riskIndicatorAvailable: false,
  };
};

module.exports = { getDashboard };
