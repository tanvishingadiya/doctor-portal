const appointmentsModel = require("./appointments.model");
const {
  createServiceError,
  getDuplicateError,
  parsePagination,
} = require("../../../utils/serviceHelpers");

const UPDATABLE_FIELDS = [
  "consultation_type",
  "status",
  "scheduled_at",
  "start_time",
  "end_time",
  "duration_minutes",
  "consent_status",
  "reason",
  "technical_logs",
];

const listAppointments = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await appointmentsModel.listAppointments({
    status: query.status,
    search: query.search,
    limit,
    offset,
  });

  return {
    appointments: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const getAppointmentById = async (id) => {
  const appointment = await appointmentsModel.findAppointmentById(id);
  if (!appointment) {
    throw createServiceError("Appointment not found", 404);
  }
  return appointment;
};

const createAppointment = async (payload) => {
  const [patient, doctor] = await Promise.all([
    appointmentsModel.findPatientExists(payload.patient_id),
    appointmentsModel.findDoctorExists(payload.doc_id),
  ]);

  if (!patient) {
    throw createServiceError("Patient not found", 404);
  }
  if (!doctor) {
    throw createServiceError("Provider not found", 404);
  }

  const data = {
    patient_id: payload.patient_id,
    doc_id: payload.doc_id,
    appointment_code: payload.appointment_code || null,
    consultation_type: payload.consultation_type || "Video",
    status: payload.status || "Upcoming",
    scheduled_at: payload.scheduled_at || null,
    start_time: payload.start_time || null,
    end_time: payload.end_time || null,
    duration_minutes:
      payload.duration_minutes !== undefined ? payload.duration_minutes : null,
    consent_status: payload.consent_status || "Confirmed",
    reason: payload.reason || null,
    technical_logs: Array.isArray(payload.technical_logs)
      ? JSON.stringify(payload.technical_logs)
      : "[]",
  };

  try {
    return await appointmentsModel.createAppointment(data);
  } catch (error) {
    const duplicate = getDuplicateError(error);
    if (duplicate) throw duplicate;
    throw error;
  }
};

const updateAppointment = async (id, payload) => {
  await getAppointmentById(id);

  const updates = {};
  for (const field of UPDATABLE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(payload, field) && payload[field] !== undefined) {
      if (field === "technical_logs") {
        updates[field] = JSON.stringify(
          Array.isArray(payload[field]) ? payload[field] : []
        );
      } else {
        updates[field] = payload[field] === "" ? null : payload[field];
      }
    }
  }

  if (Object.keys(updates).length === 0) {
    throw createServiceError("No valid fields provided for update", 400);
  }

  return appointmentsModel.updateAppointment(id, updates);
};

const cancelAppointment = async (id, adminUserId, { cancellation_reason }) => {
  const existing = await getAppointmentById(id);

  if (!["Upcoming", "Ongoing"].includes(existing.status)) {
    throw createServiceError(
      "Only Upcoming or Ongoing appointments can be cancelled",
      400
    );
  }

  return appointmentsModel.updateAppointment(id, {
    status: "Cancelled",
    cancellation_reason: String(cancellation_reason).trim(),
    cancelled_by: adminUserId,
    cancelled_at: new Date(),
  });
};

module.exports = {
  listAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  cancelAppointment,
};
