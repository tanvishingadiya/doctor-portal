const appointmentModel = require("./appointment.model");
const notificationService = require("../notification/notification.service");

const createError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  error.statusCode = status;
  return error;
};

const parseId = (value) => {
  const match = String(value).match(/^(?:APT-)?0*([1-9]\d*)$/i);
  if (!match) throw createError(400, "Invalid appointment ID");
  const id = Number(match[1]);
  if (!Number.isSafeInteger(id)) throw createError(400, "Invalid appointment ID");
  return id;
};

const normalizedStatus = (value) => String(value || "").trim().toLowerCase().replace(/[\s-]+/g, "_");
const appointmentDoctorId = (row) => row?.doctor_id ?? row?.doc_id;
const withWaitingLobbyStatus = (value) => {
  let logs = value;
  if (typeof logs === "string") {
    try { logs = JSON.parse(logs); } catch { logs = []; }
  }
  if (!Array.isArray(logs)) logs = [];
  const bookingMeta = logs.find((entry) => entry?.type === "booking_meta") || {};
  return JSON.stringify([
    ...logs.filter((entry) => entry?.type !== "booking_meta"),
    { type: "booking_meta", ...bookingMeta, lobby_status: "Waiting" },
  ]);
};

const notifyPatient = async (connection, row, { type, title, message, dedupe }) => {
  const patient = await connection("patient").where({ patient_id: row.patient_id }).first("user_id");
  if (!patient?.user_id) return;
  await notificationService.createNotification({
    recipientUserId: Number(patient.user_id), category: "Appointments", type, title, message,
    targetPath: "/patient/appointments", targetState: { appointmentId: row.id },
    sourceModule: "appointment", sourceId: String(row.id), dedupeKey: `patient:appointment:${row.id}:${dedupe}`,
  }, connection);
};

const getProfile = async (user) => {
  const roleName = String(user.roleName || "").toLowerCase();
  if (roleName !== "doctor") throw createError(403, "Doctor access is required");
  const profile = await appointmentModel.profileForUser(user.id, roleName);
  if (!profile) throw createError(403, `${user.roleName} profile is not available`);
  return { id: user.id, roleName, profileId: profile.profile_id };
};

const timeZone = process.env.APP_TIME_ZONE || "Asia/Kolkata";
const dateFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const timeFormatter = new Intl.DateTimeFormat("en-US", {
  timeZone,
  hour: "numeric",
  minute: "2-digit",
});

const localDate = (date) => {
  const parts = Object.fromEntries(dateFormatter.formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};

const formatAppointment = (row) => {
  const scheduledAt = new Date(row.scheduled_at);
  const scheduledDate = localDate(scheduledAt);
  const today = localDate(new Date());
  const tomorrowDate = new Date(`${today}T00:00:00.000Z`);
  tomorrowDate.setUTCDate(tomorrowDate.getUTCDate() + 1);
  const tomorrow = tomorrowDate.toISOString().slice(0, 10);

  return {
    id: `APT-${String(row.id).padStart(4, "0")}`,
    appointmentId: row.id,
    requestId: `APT-REQ-${String(row.id).padStart(4, "0")}`,
    date: scheduledDate === today ? "today" : scheduledDate === tomorrow ? "tomorrow" : scheduledDate < today ? "past" : "future",
    scheduledDate,
    scheduledAt: scheduledAt.toISOString(),
    time: timeFormatter.format(scheduledAt),
    duration: row.duration_minutes,
    reason: row.reason,
    clinicalNotes: row.clinical_notes || "",
    diagnosis: row.diagnosis || "",
    chiefComplaint: row.chief_complaint || row.reason,
    type: row.consultation_type,
    status: row.status,
    visitFor: row.visit_for,
    dependentName: row.dependent_name,
    contactPhone: row.contact_phone,
    contactEmail: row.contact_email,
    guestEmail: row.guest_email,
    cancellationReason: row.cancellation_reason,
    cancellationNotes: row.cancellation_notes,
    rejectionReason: row.rejection_reason,
    rejectionNotes: row.rejection_notes,
    patient: {
      id: row.patient_profile_id,
      patientId: row.patient_profile_id,
      userId: row.patient_user_id,
      name: row.patient_name,
      age: row.patient_age ?? null,
      email: row.patient_account_email,
    },
    doctor: {
      id: row.doctor_profile_id,
      userId: row.doctor_user_id,
      name: row.doctor_name,
      email: row.doctor_account_email,
    },
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const getById = async (user, appointmentId) => {
  const actor = await getProfile(user);
  const row = await appointmentModel.getAppointment(parseId(appointmentId), actor);
  if (!row) throw createError(404, "Appointment not found");
  return formatAppointment(row);
};

const list = async (user, filters) => {
  const actor = await getProfile(user);
  const queryFilters = { ...filters };
  if (["today", "tomorrow"].includes(queryFilters.date)) {
    const date = new Date(`${localDate(new Date())}T00:00:00.000Z`);
    if (queryFilters.date === "tomorrow") date.setUTCDate(date.getUTCDate() + 1);
    queryFilters.scheduled_date = date.toISOString().slice(0, 10);
  }
  const result = await appointmentModel.listAppointments(actor, queryFilters);
  return { ...result, items: result.items.map(formatAppointment) };
};

const requireOwnedAppointment = async (trx, appointmentId, actor) => {
  const row = await appointmentModel.getOwnedAppointmentForUpdate(trx, appointmentId, actor);
  if (!row) throw createError(404, "Appointment not found");
  return row;
};

const requireDoctor = (actor) => {
  if (actor.roleName !== "doctor") throw createError(403, "Only the assigned doctor can perform this action");
};

const accept = async (user, appointmentId) => {
  const actor = await getProfile(user);
  requireDoctor(actor);
  const id = parseId(appointmentId);

  await appointmentModel.db.transaction(async (trx) => {
    const row = await requireOwnedAppointment(trx, id, actor);
    if (!["pending", "pending_review"].includes(normalizedStatus(row.status))) throw createError(409, "Only pending appointment requests can be accepted");
    await appointmentModel.lockDoctor(trx, appointmentDoctorId(row));
    const conflict = await appointmentModel.doctorHasConflict(
      trx,
      appointmentDoctorId(row),
      row.scheduled_at,
      row.duration_minutes,
      row.id
    );
    if (conflict) throw createError(409, "The doctor already has an appointment during this time");
    await appointmentModel.updateAppointment(trx, id, {
      status: "confirmed",
      responded_at: trx.fn.now(),
      technical_logs: withWaitingLobbyStatus(row.technical_logs),
    });
    await notifyPatient(trx, row, { type: "appointment", title: "Appointment confirmed", message: "Your doctor confirmed the appointment.", dedupe: "confirmed" });
  });

  return getById(user, id);
};

const reject = async (user, appointmentId, input) => {
  const actor = await getProfile(user);
  requireDoctor(actor);
  const id = parseId(appointmentId);

  await appointmentModel.db.transaction(async (trx) => {
    const row = await requireOwnedAppointment(trx, id, actor);
    if (!["pending", "pending_review", "needs_info"].includes(normalizedStatus(row.status))) throw createError(409, "This appointment request can no longer be rejected");
    await appointmentModel.updateAppointment(trx, id, {
      status: "rejected",
      rejection_reason: input.reason,
      rejection_notes: input.notes || null,
      responded_at: trx.fn.now(),
    });
    await notifyPatient(trx, row, { type: "appointment", title: "Appointment declined", message: `Your appointment request was declined. ${input.reason}`, dedupe: "rejected" });
  });

  return getById(user, id);
};

const requestInfo = async (user, appointmentId, input) => {
  const actor = await getProfile(user);
  requireDoctor(actor);
  const id = parseId(appointmentId);

  await appointmentModel.db.transaction(async (trx) => {
    const row = await requireOwnedAppointment(trx, id, actor);
    if (!["pending", "pending_review"].includes(normalizedStatus(row.status))) throw createError(409, "Additional information can only be requested for a pending appointment");
    await appointmentModel.insertMessage(trx, {
      appointmentId: id,
      senderUserId: actor.id,
      message: input.message,
    });
    await appointmentModel.updateAppointment(trx, id, { status: "needs_info" });
    await notifyPatient(trx, row, { type: "message", title: "Doctor needs more information", message: input.message, dedupe: `info-${Date.now()}` });
  });

  return getById(user, id);
};

const cancel = async (user, appointmentId, input) => {
  const actor = await getProfile(user);
  requireDoctor(actor);
  const id = parseId(appointmentId);

  await appointmentModel.db.transaction(async (trx) => {
    const row = await requireOwnedAppointment(trx, id, actor);
    if (!["pending", "pending_review", "needs_info", "confirmed", "upcoming", "waiting"].includes(normalizedStatus(row.status))) {
      throw createError(409, "This appointment can no longer be cancelled");
    }
    await appointmentModel.updateAppointment(trx, id, {
      status: "cancelled",
      cancellation_reason: input.reason || null,
      cancellation_notes: input.notes || null,
      cancelled_at: trx.fn.now(),
    });
    await notifyPatient(trx, row, { type: "appointment", title: "Appointment cancelled", message: input.reason ? `Your doctor cancelled the appointment: ${input.reason}` : "Your doctor cancelled the appointment.", dedupe: `cancelled-${Date.now()}` });
  });

  return getById(user, id);
};

const reschedule = async (user, appointmentId, input) => {
  const actor = await getProfile(user);
  requireDoctor(actor);
  const id = parseId(appointmentId);
  const scheduledAt = new Date(input.scheduled_at);
  if (scheduledAt.getTime() <= Date.now()) throw createError(400, "Appointment time must be in the future");

  await appointmentModel.db.transaction(async (trx) => {
    const row = await requireOwnedAppointment(trx, id, actor);
    if (!["pending", "pending_review", "needs_info", "confirmed", "upcoming"].includes(normalizedStatus(row.status))) {
      throw createError(409, "This appointment cannot be rescheduled in its current state");
    }

    await appointmentModel.lockDoctor(trx, appointmentDoctorId(row));
    const conflict = await appointmentModel.doctorHasConflict(
      trx,
      appointmentDoctorId(row),
      scheduledAt,
      row.duration_minutes,
      row.id
    );
    if (conflict) throw createError(409, "The doctor already has an appointment during this time");

    await appointmentModel.updateAppointment(trx, id, {
      scheduled_at: scheduledAt,
      status: row.status,
      responded_at: row.responded_at,
    });
    await notifyPatient(trx, row, { type: "appointment", title: "Appointment rescheduled", message: `Your appointment was rescheduled to ${scheduledAt.toLocaleString("en-IN", { timeZone: process.env.APP_TIME_ZONE || "Asia/Kolkata" })}.`, dedupe: `rescheduled-${scheduledAt.getTime()}` });
  });

  return getById(user, id);
};

const complete = async (user, appointmentId, status) => {
  const actor = await getProfile(user);
  requireDoctor(actor);
  const id = parseId(appointmentId);
  const allowed = status === "completed" ? ["confirmed", "waiting", "in_progress"] : ["confirmed", "waiting"];

  await appointmentModel.db.transaction(async (trx) => {
    const row = await requireOwnedAppointment(trx, id, actor);
    // The patient can end the consultation from their portal first. Treat that
    // as an already completed visit instead of surfacing a stale-state error
    // when the doctor closes their side of the call.
    if (normalizedStatus(row.status) === status) return;
    if (!allowed.includes(normalizedStatus(row.status))) throw createError(409, `Appointment cannot be marked ${status} from its current state`);
    await appointmentModel.updateAppointment(trx, id, { status, responded_at: trx.fn.now() });
    await notifyPatient(trx, row, { type: "appointment", title: status === "completed" ? "Consultation completed" : "Appointment marked as no-show", message: status === "completed" ? "Your doctor marked the consultation complete." : "Your appointment was marked as a no-show.", dedupe: status });
  });

  return getById(user, id);
};

const start = async (user, appointmentId) => {
  const actor = await getProfile(user);
  requireDoctor(actor);
  const id = parseId(appointmentId);
  await appointmentModel.db.transaction(async (trx) => {
    const row = await requireOwnedAppointment(trx, id, actor);
    if (normalizedStatus(row.status) === "in_progress") return;
    if (!["confirmed", "upcoming", "waiting"].includes(normalizedStatus(row.status))) throw createError(409, "Only confirmed or waiting appointments can be started");
    await appointmentModel.updateAppointment(trx, id, { status: "in_progress", responded_at: trx.fn.now() });
  });
  return getById(user, id);
};

const updateNotes = async (user, appointmentId, input) => {
  const actor = await getProfile(user);
  requireDoctor(actor);
  const id = parseId(appointmentId);
  const fieldMap = { clinical_notes: 2000, diagnosis: 200, chief_complaint: 200 };
  const changes = {};
  for (const [field, max] of Object.entries(fieldMap)) {
    if (!Object.prototype.hasOwnProperty.call(input, field)) continue;
    if (typeof input[field] !== "string" || input[field].trim().length > max) {
      throw createError(400, `${field} must be text of no more than ${max} characters`);
    }
    changes[field] = input[field].trim() || null;
  }
  if (!Object.keys(changes).length) throw createError(400, "Provide at least one consultation note field");
  await appointmentModel.db.transaction(async (trx) => {
    const row = await requireOwnedAppointment(trx, id, actor);
    if (!["confirmed", "upcoming", "waiting", "in_progress", "completed"].includes(normalizedStatus(row.status))) {
      throw createError(409, "Consultation notes are unavailable for this appointment");
    }
    await appointmentModel.updateAppointment(trx, id, changes);
  });
  return getById(user, id);
};

const addMessage = async (user, appointmentId, message) => {
  const actor = await getProfile(user);
  requireDoctor(actor);
  const id = parseId(appointmentId);

  await appointmentModel.db.transaction(async (trx) => {
    const row = await requireOwnedAppointment(trx, id, actor);
    if (!["pending", "pending_review", "needs_info", "confirmed", "upcoming", "waiting", "in_progress"].includes(normalizedStatus(row.status))) {
      throw createError(409, "Messages are unavailable for this appointment");
    }
    await appointmentModel.insertMessage(trx, { appointmentId: id, senderUserId: actor.id, message });
  });

  return getMessages(user, id);
};

const getMessages = async (user, appointmentId) => {
  const actor = await getProfile(user);
  const id = parseId(appointmentId);
  const appointment = await appointmentModel.getAppointment(id, actor);
  if (!appointment) throw createError(404, "Appointment not found");
  const messages = await appointmentModel.listMessages(id);
  return messages.map((message) => ({
    id: message.id,
    appointmentId: message.appointment_id,
    senderUserId: message.sender_user_id,
    senderRole: message.sender_role || (Number(message.sender_user_id) === Number(actor.id) ? "doctor" : "patient"),
    senderName: message.sender_name,
    message: message.message,
    createdAt: message.created_at,
  }));
};

module.exports = {
  list,
  getById,
  accept,
  reject,
  requestInfo,
  cancel,
  reschedule,
  complete,
  start,
  updateNotes,
  addMessage,
  getMessages,
};
