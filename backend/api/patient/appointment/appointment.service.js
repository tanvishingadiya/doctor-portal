const appointmentModel = require("./appointment.model");
const db = require("../../../knex_db/db");
const notificationService = require("../../doctor/notification/notification.service");

// Helper to create an error with an HTTP status code (handled by app.js)
const createServiceError = (message, statusCode) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.status = statusCode;
  return error;
};

// Maps UI tabs to appointment statuses in PostgreSQL
const TAB_STATUS_MAP = {
  requests: ["Pending Review", "Needs Info", "Rejected", "Confirmed", "pending", "needs_info", "rejected", "confirmed"],
  upcoming: ["Confirmed", "Upcoming", "confirmed", "upcoming", "Waiting", "waiting", "In Progress", "in_progress"],
  past: ["Completed", "Cancelled", "completed", "cancelled"],
};

// Supported promo coupons for Pricing step
const COUPON_DISCOUNTS = {
  FIRST100: 100,
  HEALTH50: 50,
};

// ==========================================
// HELPERS FOR BOTH DB SCHEMAS (local & merged)
// ==========================================

// Convert scheduled_date ("2026-12-20") + scheduled_time ("10:00 AM") OR scheduled_at into a Date
const parseScheduledAt = (payload) => {
  if (payload.scheduled_at) {
    const dt = new Date(payload.scheduled_at);
    if (!Number.isNaN(dt.getTime())) return dt;
  }

  if (payload.scheduled_date) {
    const datePart = String(payload.scheduled_date).slice(0, 10);
    const timeStr = String(payload.scheduled_time || "09:00 AM").trim();
    const combined = new Date(`${datePart} ${timeStr}`);
    if (!Number.isNaN(combined.getTime())) return combined;
    const dateOnly = new Date(datePart);
    if (!Number.isNaN(dateOnly.getTime())) return dateOnly;
  }

  throw createServiceError("Valid scheduled date and time are required", 400);
};

// Extract booking metadata from technical_logs JSONB array (used on merged schema)
const getBookingMeta = (row) => {
  const logs = Array.isArray(row?.technical_logs) ? row.technical_logs : [];
  return logs.find((entry) => entry && entry.type === "booking_meta") || {};
};

const buildUpdatedTechnicalLogs = (row, metaUpdates) => {
  const existingLogs = Array.isArray(row?.technical_logs) ? row.technical_logs : [];
  const otherLogs = existingLogs.filter((entry) => !entry || entry.type !== "booking_meta");
  const currentMeta = getBookingMeta(row);

  return JSON.stringify([
    ...otherLogs,
    {
      type: "booking_meta",
      ...currentMeta,
      ...metaUpdates,
    },
  ]);
};

// Normalize DB row from either schema into a consistent API response
const formatAppointment = (row) => {
  if (!row) return null;

  const meta = getBookingMeta(row);
  const rawDate = row.scheduled_at || row.scheduled_date;
  const parsedDate = rawDate ? new Date(rawDate) : null;
  const scheduledDate =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toISOString().slice(0, 10)
      : null;

  const scheduledTime =
    row.scheduled_time ||
    meta.scheduled_time ||
    (row.scheduled_at && parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate.toLocaleTimeString("en-US", {
          hour: "numeric",
          minute: "2-digit",
          hour12: true,
        })
      : "");

  return {
    ...row,
    appointment_id: row.appointment_id || row.id,
    scheduled_date: scheduledDate,
    scheduled_time: scheduledTime,
    symptoms: row.symptoms || row.reason || meta.symptoms || "",
    visit_for: row.visit_for || meta.visit_for || "myself",
    dependent_name: row.dependent_name ?? meta.dependent_name ?? null,
    contact_phone: row.contact_phone || meta.contact_phone || "",
    contact_email: row.contact_email || meta.contact_email || "",
    guest_email: row.guest_email ?? meta.guest_email ?? null,
    consultation_fee: Number(row.consultation_fee ?? meta.consultation_fee ?? 500),
    platform_fee: Number(row.platform_fee ?? meta.platform_fee ?? 50),
    discount_amount: Number(row.discount_amount ?? meta.discount_amount ?? 0),
    total_amount: Number(row.total_amount ?? meta.total_amount ?? 550),
    coupon_code: row.coupon_code ?? meta.coupon_code ?? null,
    use_insurance: Boolean(row.use_insurance ?? meta.use_insurance),
    lobby_status: row.lobby_status || meta.lobby_status || "Waiting",
    estimated_wait_minutes: Number(
      row.estimated_wait_minutes ?? meta.estimated_wait_minutes ?? 3
    ),
    started_at: row.started_at || row.start_time || meta.started_at || null,
    ended_at: row.ended_at || row.end_time || meta.ended_at || null,
    visit_summary: Array.isArray(row.visit_summary)
      ? row.visit_summary
      : Array.isArray(meta.visit_summary)
        ? meta.visit_summary
        : [],
    care_instructions: Array.isArray(row.care_instructions)
      ? row.care_instructions
      : Array.isArray(meta.care_instructions)
        ? meta.care_instructions
        : [],
  };
};

// STEP 1: Verify the logged-in user has a Patient profile
const getPatientOrThrow = async (userId) => {
  const patient = await appointmentModel.findPatientByUserId(userId);
  if (!patient) {
    throw createServiceError("Patient profile not found", 404);
  }
  return patient;
};

// STEP 2: Verify the appointment belongs to the logged-in Patient
const getOwnedAppointmentOrThrow = async (userId, appointmentId) => {
  const patient = await getPatientOrThrow(userId);
  const appointment = await appointmentModel.findAppointmentByIdAndPatient(
    appointmentId,
    patient.patient_id
  );
  if (!appointment) {
    throw createServiceError("Appointment not found", 404);
  }
  return { patient, appointment };
};

// STEP 3: Verify the logged-in user has a Doctor profile
const getDoctorOrThrow = async (userId) => {
  const doctor = await appointmentModel.findDoctorByUserId(userId);
  if (!doctor) {
    throw createServiceError("Doctor profile not found", 404);
  }
  return doctor;
};

// STEP 4: Verify the appointment belongs to the logged-in Doctor
const getDoctorAppointmentOrThrow = async (userId, appointmentId) => {
  const doctor = await getDoctorOrThrow(userId);
  const appointment = await appointmentModel.findAppointmentByIdAndDoctor(
    appointmentId,
    doctor.doc_id
  );
  if (!appointment) {
    throw createServiceError("Appointment not found for this doctor", 404);
  }
  return { doctor, appointment };
};

// ==========================================
// PATIENT FUNCTIONS
// ==========================================

// BOOKING STEP 1 (Get Started): Create appointment + check double-booking
const bookAppointment = async (userId, payload) => {
  const patient = await getPatientOrThrow(userId);
  const doctor = await appointmentModel.findDoctorById(payload.doc_id);
  if (!doctor) {
    throw createServiceError("Selected doctor not found", 404);
  }

  const schema = await appointmentModel.getAppointmentSchema();
  const scheduledAt = parseScheduledAt(payload);
  const scheduledDate = scheduledAt.toISOString().slice(0, 10);
  const scheduledTime =
    payload.scheduled_time ||
    scheduledAt.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

  const conflict = await appointmentModel.findConflictingSlot(doctor.doc_id, {
    scheduledAt,
    scheduledDate,
    scheduledTime,
  });
  if (conflict) {
    throw createServiceError(
      "This time slot is already booked for the selected doctor",
      409
    );
  }

  const consultationFee = 500;
  const platformFee = 50;

  const insertData = schema.hasScheduledAt
    ? {
        patient_id: patient.patient_id,
        doc_id: doctor.doc_id,
        consultation_type: payload.consultation_type || "Video Call",
        status: "Pending Review",
        scheduled_at: scheduledAt,
        duration_minutes: 15,
        consent_status: "Confirmed",
        reason: payload.symptoms,
        visit_for: payload.visit_for || "myself",
        dependent_name:
          payload.visit_for === "dependent" ? payload.dependent_name || null : null,
        contact_phone: payload.contact_phone,
        contact_email: payload.contact_email,
        guest_email: payload.guest_email || null,
        technical_logs: JSON.stringify([
          {
            type: "booking_meta",
            scheduled_time: scheduledTime,
            visit_for: payload.visit_for,
            dependent_name:
              payload.visit_for === "dependent" ? payload.dependent_name || null : null,
            contact_phone: payload.contact_phone,
            contact_email: payload.contact_email,
            guest_email: payload.guest_email || null,
            consultation_fee: consultationFee,
            platform_fee: platformFee,
            discount_amount: 0,
            total_amount: consultationFee + platformFee,
            coupon_code: null,
            use_insurance: false,
            lobby_status: "Waiting",
            estimated_wait_minutes: 3,
            visit_summary: [],
            care_instructions: [],
          },
        ]),
      }
    : {
        patient_id: patient.patient_id,
        doc_id: doctor.doc_id,
        visit_for: payload.visit_for,
        dependent_name:
          payload.visit_for === "dependent" ? payload.dependent_name || null : null,
        symptoms: payload.symptoms,
        contact_phone: payload.contact_phone,
        contact_email: payload.contact_email,
        guest_email: payload.guest_email || null,
        consultation_type: payload.consultation_type || "Video Call",
        scheduled_date: scheduledDate,
        scheduled_time: scheduledTime,
        duration_minutes: 15,
        status: "Pending Review",
        consultation_fee: consultationFee,
        platform_fee: platformFee,
        discount_amount: 0,
        total_amount: consultationFee + platformFee,
      };

  const created = await appointmentModel.createAppointment(insertData);
  const createdId = created[schema.pk] ?? created.id ?? created.appointment_id;
  const doctorAccount = await db("doctor").where({ doc_id: doctor.doc_id }).first("user_id");
  if (doctorAccount?.user_id && createdId) {
    await notificationService.createNotification({
      recipientUserId: Number(doctorAccount.user_id),
      category: "Appointments",
      type: "appointment",
      title: "New appointment request",
      message: "A patient has requested an appointment. Review the request to respond.",
      targetPath: `/doctor/appointments/${createdId}`,
      sourceModule: "appointment",
      sourceId: String(createdId),
      dedupeKey: `doctor:appointment:${createdId}:requested`,
    });
  }
  return formatAppointment({
    ...created,
    doctor_name: `Dr. ${doctor.first_name} ${doctor.last_name}`,
  });
};

// LIST PAGE (Requests / Upcoming / Past): Fetch appointments + real summary card
const listAppointments = async (userId, tab = "requests") => {
  const patient = await getPatientOrThrow(userId);
  const activeTab = TAB_STATUS_MAP[tab] ? tab : "requests";

  const rows = await appointmentModel.findAppointmentsByPatient(
    patient.patient_id,
    TAB_STATUS_MAP[activeTab]
  );
  const appointments = rows.map(formatAppointment);

  let summary = {};
  if (activeTab === "requests") {
    const nextRow = await appointmentModel.findNextConfirmedAppointment(
      patient.patient_id
    );
    summary = {
      totalRequests: appointments.length,
      pending: appointments.filter((a) =>
        ["Pending Review", "Needs Info", "pending", "needs_info"].includes(a.status)
      ).length,
      rejected: appointments.filter((a) =>
        ["Rejected", "rejected"].includes(a.status)
      ).length,
      confirmed: appointments.filter((a) =>
        ["Confirmed", "confirmed"].includes(a.status)
      ).length,
      nextAppointment: nextRow ? formatAppointment(nextRow) : null,
    };
  } else if (activeTab === "upcoming") {
    const todayStr = new Date().toISOString().slice(0, 10);
    const nextRow = await appointmentModel.findNextConfirmedAppointment(
      patient.patient_id
    );
    summary = {
      today: appointments.filter(
        (a) => a.scheduled_date && a.scheduled_date === todayStr
      ).length,
      thisWeek: appointments.length,
      nextAppointment: nextRow ? formatAppointment(nextRow) : null,
    };
  } else {
    const lastRow = await appointmentModel.findLastCompletedAppointment(
      patient.patient_id
    );
    summary = {
      totalVisits: appointments.filter((a) =>
        ["Completed", "completed"].includes(a.status)
      ).length,
      thisMonth: appointments.length,
      lastVisit: lastRow ? formatAppointment(lastRow) : null,
    };
  }

  return { tab: activeTab, appointments, summary };
};

// DETAILS PAGE (Summary tab): Get single appointment details
const getAppointmentDetails = async (userId, appointmentId) => {
  const { appointment } = await getOwnedAppointmentOrThrow(userId, appointmentId);
  return formatAppointment(appointment);
};

// BOOKING STEP 2A (Pricing - Apply button): Preview coupon discount before payment
const previewCoupon = async (userId, appointmentId, couponCode) => {
  const { appointment } = await getOwnedAppointmentOrThrow(userId, appointmentId);
  const formatted = formatAppointment(appointment);

  const code = couponCode.trim().toUpperCase();
  if (!COUPON_DISCOUNTS[code]) {
    throw createServiceError("Invalid coupon code", 400);
  }

  const consultationFee = Number(formatted.consultation_fee);
  const platformFee = Number(formatted.platform_fee);
  const discountAmount = COUPON_DISCOUNTS[code];
  const totalAmount = Math.max(0, consultationFee + platformFee - discountAmount);

  return {
    appointment_id: formatted.appointment_id,
    coupon_code: code,
    consultation_fee: consultationFee,
    platform_fee: platformFee,
    discount_amount: discountAmount,
    total_amount: totalAmount,
  };
};

// BOOKING STEP 2B (Pricing): save pricing choices and keep the request pending doctor review.
// No payment row is created here; this project has no payment-provider confirmation yet.
const updatePricingAndConfirm = async (userId, appointmentId, payload) => {
  const { patient, appointment } = await getOwnedAppointmentOrThrow(
    userId,
    appointmentId
  );
  const schema = await appointmentModel.getAppointmentSchema();
  const formatted = formatAppointment(appointment);

  const code = payload.coupon_code ? payload.coupon_code.trim().toUpperCase() : null;
  if (code && !COUPON_DISCOUNTS[code]) {
    throw createServiceError("Invalid coupon code", 400);
  }

  const consultationFee = Number(formatted.consultation_fee);
  const platformFee = Number(formatted.platform_fee);
  const discountAmount = code ? COUPON_DISCOUNTS[code] : 0;
  const totalAmount = Math.max(0, consultationFee + platformFee - discountAmount);

  const updates = schema.hasScheduledAt
    ? {
        status: "Pending Review",
        technical_logs: buildUpdatedTechnicalLogs(appointment, {
          coupon_code: code,
          discount_amount: discountAmount,
          use_insurance: Boolean(payload.use_insurance),
          total_amount: totalAmount,
        }),
      }
    : {
        coupon_code: code,
        discount_amount: discountAmount,
        use_insurance: Boolean(payload.use_insurance),
        total_amount: totalAmount,
        status: "Pending Review",
      };

  const updated = await appointmentModel.updateAppointmentById(
    appointmentId,
    patient.patient_id,
    updates
  );

  return formatAppointment({ ...updated, doctor_name: appointment.doctor_name });
};

// BOOKING STEP 3 (Lobby): Update waiting room status
const updateLobbyStatus = async (userId, appointmentId, lobbyStatus) => {
  const { patient, appointment } = await getOwnedAppointmentOrThrow(
    userId,
    appointmentId
  );
  const status = String(appointment.status || "").trim().toLowerCase().replace(/[ _-]+/g, "_");
  if (!["confirmed", "upcoming", "waiting", "in_progress"].includes(status)) {
    throw createServiceError("The doctor must accept this appointment before you can join the lobby", 409);
  }
  if (lobbyStatus === "In Call" && status !== "in_progress") {
    throw createServiceError("Please wait for the doctor to start the consultation", 409);
  }
  const schema = await appointmentModel.getAppointmentSchema();

  const updates = schema.hasScheduledAt
    ? {
        technical_logs: buildUpdatedTechnicalLogs(appointment, {
          lobby_status: lobbyStatus,
        }),
      }
    : { lobby_status: lobbyStatus };

  const updated = await appointmentModel.updateAppointmentById(
    appointmentId,
    patient.patient_id,
    updates
  );
  return formatAppointment({ ...updated, doctor_name: appointment.doctor_name });
};

// BOOKING STEP 4 (Consultation): Start or end the video consultation
const updateConsultation = async (userId, appointmentId, action) => {
  const { patient, appointment } = await getOwnedAppointmentOrThrow(
    userId,
    appointmentId
  );
  const status = String(appointment.status || "").trim().toLowerCase().replace(/[ _-]+/g, "_");
  if (action === "start" && status !== "in_progress") {
    throw createServiceError("Please wait for the doctor to start the consultation", 409);
  }
  const schema = await appointmentModel.getAppointmentSchema();

  const isStarting = action === "start";
  const timestamp = new Date();
  const updates = {};
  if (schema.hasLobbyStatus) updates.lobby_status = isStarting ? "In Call" : "Ended";
  if (isStarting) {
    if (schema.hasStartedAt) updates.started_at = timestamp;
    else if (schema.hasStartTime) updates.start_time = timestamp;
  } else {
    updates.status = "Completed";
    if (schema.hasEndedAt) updates.ended_at = timestamp;
    else if (schema.hasEndTime) updates.end_time = timestamp;
  }
  if (schema.hasTechnicalLogs) {
    updates.technical_logs = buildUpdatedTechnicalLogs(appointment, {
      lobby_status: isStarting ? "In Call" : "Ended",
      [isStarting ? "started_at" : "ended_at"]: timestamp.toISOString(),
    });
  }

  const updated = await appointmentModel.updateAppointmentById(
    appointmentId,
    patient.patient_id,
    updates
  );
  return formatAppointment({ ...updated, doctor_name: appointment.doctor_name });
};

// RESCHEDULE: Move appointment to a new date/time (checks double-booking)
const rescheduleAppointment = async (userId, appointmentId, payload) => {
  const { patient, appointment } = await getOwnedAppointmentOrThrow(
    userId,
    appointmentId
  );
  if (["Completed", "Cancelled", "completed", "cancelled"].includes(appointment.status)) {
    throw createServiceError(
      "Cannot reschedule a completed or cancelled appointment",
      400
    );
  }

  const schema = await appointmentModel.getAppointmentSchema();
  const formatted = formatAppointment(appointment);
  const newScheduledAt = parseScheduledAt(payload);
  const newDate = newScheduledAt.toISOString().slice(0, 10);
  const newTime =
    payload.scheduled_time ||
    newScheduledAt.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

  const conflict = await appointmentModel.findConflictingSlot(
    appointment.doc_id,
    { scheduledAt: newScheduledAt, scheduledDate: newDate, scheduledTime: newTime },
    formatted.appointment_id
  );
  if (conflict) {
    throw createServiceError(
      "This new time slot is already booked for the doctor",
      409
    );
  }

  const updates = schema.hasScheduledAt
    ? {
        scheduled_at: newScheduledAt,
        status: "Confirmed",
        technical_logs: buildUpdatedTechnicalLogs(appointment, {
          scheduled_time: newTime,
        }),
      }
    : {
        scheduled_date: newDate,
        scheduled_time: newTime,
        status: "Confirmed",
      };

  const updated = await appointmentModel.updateAppointmentById(
    appointmentId,
    patient.patient_id,
    updates
  );
  return formatAppointment({ ...updated, doctor_name: appointment.doctor_name });
};

// CANCEL: Mark appointment as Cancelled
const cancelAppointment = async (userId, appointmentId) => {
  const { patient, appointment } = await getOwnedAppointmentOrThrow(
    userId,
    appointmentId
  );
  if (["Completed", "completed"].includes(appointment.status)) {
    throw createServiceError("Completed appointments cannot be cancelled", 400);
  }

  const schema = await appointmentModel.getAppointmentSchema();
  const updates = schema.hasScheduledAt
    ? {
        status: "Cancelled",
        cancelled_by: userId,
        cancelled_at: new Date(),
        technical_logs: buildUpdatedTechnicalLogs(appointment, {
          lobby_status: "Ended",
        }),
      }
    : {
        status: "Cancelled",
        lobby_status: "Ended",
      };

  const updated = await appointmentModel.updateAppointmentById(
    appointmentId,
    patient.patient_id,
    updates
  );
  return formatAppointment({ ...updated, doctor_name: appointment.doctor_name });
};

// DETAILS SUB-TABS: Prescription, Lab Orders, Attachments, Invoice, Messages
const getPrescriptions = async (userId, appointmentId) => {
  await getOwnedAppointmentOrThrow(userId, appointmentId);
  return appointmentModel.findPrescriptionsByAppointment(appointmentId);
};

const getLabOrders = async (userId, appointmentId) => {
  await getOwnedAppointmentOrThrow(userId, appointmentId);
  return appointmentModel.findLabOrdersByAppointment(appointmentId);
};

const getAttachments = async (userId, appointmentId) => {
  await getOwnedAppointmentOrThrow(userId, appointmentId);
  return appointmentModel.findAttachmentsByAppointment(appointmentId);
};

const addAttachment = async (userId, appointmentId, payload) => {
  await getOwnedAppointmentOrThrow(userId, appointmentId);

  const kind = payload.kind || "pdf";
  const defaultTag = kind === "image" ? "Imaging" : "PDF";

  return appointmentModel.createAttachment({
    appointment_id: appointmentId,
    file_name: payload.file_name,
    kind,
    tag: payload.tag || defaultTag,
    file_url: payload.file_url,
    provider_name: payload.provider_name || "Patient Upload",
    uploaded_on: new Date().toISOString().slice(0, 10),
  });
};

const getInvoices = async (userId, appointmentId) => {
  await getOwnedAppointmentOrThrow(userId, appointmentId);
  return appointmentModel.findPaymentsByAppointment(appointmentId);
};

const getMessages = async (userId, appointmentId) => {
  await getOwnedAppointmentOrThrow(userId, appointmentId);
  return appointmentModel.findMessagesByAppointment(appointmentId);
};

const sendMessage = async (userId, appointmentId, messageText) => {
  await getOwnedAppointmentOrThrow(userId, appointmentId);
  return appointmentModel.createMessage({
    appointment_id: appointmentId,
    sender_user_id: userId,
    sender_role: "patient",
    message_text: messageText,
  });
};

// ==========================================
// DOCTOR FUNCTIONS (for Doctor-side testing)
// ==========================================

const listDoctorAppointments = async (userId, status = null) => {
  const doctor = await getDoctorOrThrow(userId);
  const rows = await appointmentModel.findAppointmentsByDoctor(doctor.doc_id, status);
  return rows.map(formatAppointment);
};

const updateStatusByDoctor = async (userId, appointmentId, status) => {
  const { doctor } = await getDoctorAppointmentOrThrow(userId, appointmentId);
  const updated = await appointmentModel.updateAppointmentByDoctor(
    appointmentId,
    doctor.doc_id,
    { status }
  );
  return formatAppointment(updated);
};

const updateVisitSummaryByDoctor = async (userId, appointmentId, payload) => {
  const { doctor, appointment } = await getDoctorAppointmentOrThrow(userId, appointmentId);
  const schema = await appointmentModel.getAppointmentSchema();

  const updates = schema.hasScheduledAt
    ? {
        technical_logs: buildUpdatedTechnicalLogs(appointment, {
          visit_summary: payload.visit_summary || [],
          care_instructions: payload.care_instructions || [],
        }),
      }
    : {
        visit_summary: JSON.stringify(payload.visit_summary || []),
        care_instructions: JSON.stringify(payload.care_instructions || []),
      };

  const updated = await appointmentModel.updateAppointmentByDoctor(
    appointmentId,
    doctor.doc_id,
    updates
  );
  return formatAppointment(updated);
};

const addPrescriptionByDoctor = async (userId, appointmentId, payload) => {
  const { doctor } = await getDoctorAppointmentOrThrow(userId, appointmentId);
  return appointmentModel.createPrescription({
    appointment_id: appointmentId,
    prescribed_by: doctor.doctor_name,
    specialty: payload.specialty || "General Physician",
    prescribed_date: new Date().toISOString().slice(0, 10),
    status: "Generated",
    medications: JSON.stringify(payload.medications || []),
  });
};

const addLabOrderByDoctor = async (userId, appointmentId, payload) => {
  const { doctor } = await getDoctorAppointmentOrThrow(userId, appointmentId);
  return appointmentModel.createLabOrder({
    appointment_id: appointmentId,
    test_name: payload.test_name,
    ordered_by: doctor.doctor_name,
    order_date: new Date().toISOString().slice(0, 10),
    lab_partner: payload.lab_partner,
    status: payload.status || "Ordered",
  });
};

const getMessagesByDoctor = async (userId, appointmentId) => {
  await getDoctorAppointmentOrThrow(userId, appointmentId);
  return appointmentModel.findMessagesByAppointment(appointmentId);
};

const sendMessageByDoctor = async (userId, appointmentId, messageText) => {
  await getDoctorAppointmentOrThrow(userId, appointmentId);
  return appointmentModel.createMessage({
    appointment_id: appointmentId,
    sender_user_id: userId,
    sender_role: "doctor",
    message_text: messageText,
  });
};

module.exports = {
  bookAppointment,
  listAppointments,
  getAppointmentDetails,
  previewCoupon,
  updatePricingAndConfirm,
  updateLobbyStatus,
  updateConsultation,
  rescheduleAppointment,
  cancelAppointment,
  getPrescriptions,
  getLabOrders,
  getAttachments,
  addAttachment,
  getInvoices,
  getMessages,
  sendMessage,
  listDoctorAppointments,
  updateStatusByDoctor,
  updateVisitSummaryByDoctor,
  addPrescriptionByDoctor,
  addLabOrderByDoctor,
  getMessagesByDoctor,
  sendMessageByDoctor,
};
