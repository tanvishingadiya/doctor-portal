const model = require("./prescription.model");
const notificationService = require("../notification/notification.service");

const fail = (status, message) => Object.assign(new Error(message), { status, statusCode: status });
const requireText = (value, name, max, required = true) => {
  if ((required && (typeof value !== "string" || !value.trim())) || (value != null && (typeof value !== "string" || value.trim().length > max))) {
    throw fail(400, `${name} is required and must be no more than ${max} characters`);
  }
  return value == null ? null : value.trim() || null;
};
const asId = (value, label = "ID") => {
  const match = String(value).match(/^(?:(?:PAT|APT|RX)-)?0*([1-9]\d*)$/i);
  if (!match || !Number.isSafeInteger(Number(match[1]))) throw fail(400, `Invalid ${label}`);
  return Number(match[1]);
};
const getActor = async (user) => {
  const doctor = await model.getDoctorId(user.id);
  if (!doctor) throw fail(403, "Active doctor profile is required");
  return { userId: user.id, doctorId: doctor.id };
};
const findOwnedAppointment = async (appointmentId, patientId, doctorId) => {
  const doctorColumn = await model.db.schema.hasColumn("appointments", "doctor_id") ? "doctor_id" : "doc_id";
  return model.db("appointments")
    .where({ id: appointmentId, patient_id: patientId, [doctorColumn]: doctorId })
    .first("id");
};
const notifyPatient = async (connection, patientId, { title, message, source, dedupe }) => {
  const patient = await connection("patient").where({ patient_id: patientId }).first("user_id");
  if (!patient?.user_id) return;
  await notificationService.createNotification({
    recipientUserId: Number(patient.user_id), category: "Prescriptions", type: "record", title, message,
    targetPath: "/patient/records", sourceModule: "prescription", sourceId: String(source),
    dedupeKey: `patient:prescription:${source}:${dedupe}`,
  }, connection);
};
const ownedPatient = async (patientId, doctorId) => {
  const id = asId(patientId, "patient ID");
  const patient = await model.getPatient(id, doctorId);
  if (!patient) throw fail(404, "Patient not found or not assigned to this doctor");
  return patient;
};
const publicPatientId = (id) => `PAT-${String(id).padStart(5, "0")}`;
const patientDto = (row, conditions = [], allergies = []) => ({
  id: row.patient_id,
  patientId: publicPatientId(row.patient_id),
  userId: row.user_id,
  name: [row.first_name, row.last_name].filter(Boolean).join(" "),
  email: row.email,
  phone: row.phone,
  state: row.state || null,
  age: row.age ?? null,
  conditions,
  allergies,
});
const terms = async (patientId) => {
  const [conditions, allergies] = await Promise.all([
    model.listPatientTerms("patient_conditions", patientId),
    model.listPatientTerms("patient_allergies", patientId),
  ]);
  return { conditions: conditions.map((item) => item.name), allergies: allergies.map((item) => item.name) };
};
const doctorPatient = async (user, patientId) => {
  const actor = await getActor(user);
  const patient = await ownedPatient(patientId, actor.doctorId);
  const health = await terms(patient.patient_id);
  return { actor, patient, health };
};

const listPatients = async (user, input) => {
  const actor = await getActor(user);
  const { patients, total } = await model.listPatients({
    doctorId: actor.doctorId,
    search: input.search || "",
    allergy: input.allergy || "all",
    page: input.page || 1,
    pageSize: input.page_size || 25,
  });
  const items = await Promise.all(patients.map(async (patient) => {
    const health = await terms(patient.patient_id);
    return patientDto(patient, health.conditions, health.allergies);
  }));
  return { items, total, page: input.page || 1, page_size: input.page_size || 25 };
};

const getPatient = async (user, patientId) => {
  const { actor, patient, health } = await doctorPatient(user, patientId);
  const prescriptions = await model.listPrescriptions(patient.patient_id, actor.doctorId);
  return { ...patientDto(patient, health.conditions, health.allergies), latestPrescription: prescriptions[0] || null };
};

const listPrescriptions = async (user, patientId) => {
  const { actor, patient } = await doctorPatient(user, patientId);
  const prescriptions = await model.listPrescriptions(patient.patient_id, actor.doctorId);
  return Promise.all(prescriptions.map(async (prescription) => {
    const medications = await model.listMedications({ patientId: patient.patient_id, doctorId: actor.doctorId, prescriptionId: prescription.id });
    return {
      ...prescription,
      medication: medications.map((medication) => medication.name).join(", "),
      medications,
    };
  }));
};

const createPrescription = async (user, patientId, input) => {
  const { actor, patient } = await doctorPatient(user, patientId);
  const appointmentId = input.appointment_id ? asId(input.appointment_id, "appointment ID") : null;
  if (appointmentId) {
    const appointment = await findOwnedAppointment(appointmentId, patient.patient_id, actor.doctorId);
    if (!appointment) throw fail(404, "Appointment not found for this patient");
  }
  const prescription = await model.db.transaction(async (trx) => {
    const [created] = await trx("prescriptions").insert({
      patient_id: patient.patient_id,
      doctor_id: actor.doctorId,
      appointment_id: appointmentId,
      diagnosis: requireText(input.diagnosis, "Diagnosis", 200),
      treatment_plan: requireText(input.treatment_plan, "Treatment plan", 500, false),
      clinical_notes: requireText(input.clinical_notes, "Clinical notes", 1000, false),
    }).returning("*");
    await notifyPatient(trx, patient.patient_id, { title: "New prescription available", message: "Your doctor added a prescription to your records.", source: created.id, dedupe: "created" });
    return created;
  });
  return prescription;
};

const saveCurrentPrescription = async (user, patientId, input) => {
  const { actor, patient } = await doctorPatient(user, patientId);
  const appointmentId = input.appointment_id ? asId(input.appointment_id, "appointment ID") : null;
  if (appointmentId && !(await findOwnedAppointment(appointmentId, patient.patient_id, actor.doctorId))) {
    throw fail(404, "Appointment not found for this patient");
  }
  const prescriptions = await model.listPrescriptions(patient.patient_id, actor.doctorId);
  // Keep one prescription record per appointment. Reusing the patient's latest
  // active prescription here would silently move it away from its earlier visit.
  const current = appointmentId
    ? prescriptions.find((item) => Number(item.appointment_id) === appointmentId && item.status === "active")
    : prescriptions.find((item) => item.status === "active");
  if (current) {
    return updatePrescription(user, current.id, input);
  }
  return createPrescription(user, patientId, input);
};

const updatePrescription = async (user, prescriptionId, input) => {
  const actor = await getActor(user);
  const id = asId(prescriptionId, "prescription ID");
  const existing = await model.getPrescription(id, actor.doctorId);
  if (!existing) throw fail(404, "Prescription not found");
  if (existing.status !== "active") throw fail(409, "Cancelled prescriptions cannot be edited");
  const changes = {};
  if (Object.hasOwn(input, "diagnosis")) changes.diagnosis = requireText(input.diagnosis, "Diagnosis", 200);
  if (Object.hasOwn(input, "treatment_plan")) changes.treatment_plan = requireText(input.treatment_plan, "Treatment plan", 500, false);
  if (Object.hasOwn(input, "clinical_notes")) changes.clinical_notes = requireText(input.clinical_notes, "Clinical notes", 1000, false);
  if (!Object.keys(changes).length) throw fail(400, "Provide at least one prescription field to update");
  changes.updated_at = model.db.fn.now();
  const [row] = await model.db("prescriptions").where({ id }).update(changes).returning("*");
  return row;
};

const medicationFields = (input) => {
  const fields = {
    name: requireText(input.name, "Medication name", 60),
    dosage: requireText(input.dosage, "Dosage", 40),
    frequency: requireText(input.frequency, "Frequency", 40),
    duration: requireText(input.duration, "Duration", 30),
    route: requireText(input.route, "Route", 30),
    instructions: requireText(input.instructions, "Instructions", 200, false),
  };
  if (!/^[A-Za-z][A-Za-z0-9 ().,'-]*$/.test(fields.name)) throw fail(400, "Medication name contains unsupported characters");
  if (!/^\d+(\.\d+)?\s?(mg|mcg|g|ml|iu|units?|puffs?|tablets?|capsules?|drops?)$/i.test(fields.dosage)) throw fail(400, "Dosage must include a number and unit, such as 500 mg");
  if (!/^\d+\s?(day|days|week|weeks|month|months)$/i.test(fields.duration)) throw fail(400, "Duration must include a number and days, weeks, or months");
  if (!["Oral", "Intravenous", "Intramuscular", "Subcutaneous", "Topical", "Inhalation"].includes(fields.route)) throw fail(400, "Select a supported medication route");
  return fields;
};

const addMedication = async (user, prescriptionId, input) => {
  const actor = await getActor(user);
  const id = asId(prescriptionId, "prescription ID");
  const prescription = await model.getPrescription(id, actor.doctorId);
  if (!prescription) throw fail(404, "Prescription not found");
  if (prescription.status !== "active") throw fail(409, "Cannot add medication to a cancelled prescription");
  const [medication] = await model.db("prescription_medications").insert({ prescription_id: id, ...medicationFields(input) }).returning("*");
  const safety = await getSafety(user, prescription.patient_id, medication.name);
  return { ...medication, safetyAlerts: safety.alerts };
};

const addMedicationForPatient = async (user, patientId, input) => {
  const { actor, patient } = await doctorPatient(user, patientId);
  const prescriptions = await model.listPrescriptions(patient.patient_id, actor.doctorId);
  const current = prescriptions.find((item) => item.status === "active");
  if (!current) throw fail(409, "Save a diagnosis before adding medication");
  return addMedication(user, current.id, input);
};

const removeMedication = async (user, prescriptionId, medicationId) => {
  const actor = await getActor(user);
  const rxId = asId(prescriptionId, "prescription ID");
  const medId = asId(medicationId, "medication ID");
  const medication = await model.getMedication(medId, rxId, actor.doctorId);
  if (!medication) throw fail(404, "Medication not found");
  await model.db("prescription_medications").where({ id: medId }).del();
  return { deleted: true, medicationId: medId };
};

const removePatientMedication = async (user, patientId, medicationId) => {
  const { actor, patient } = await doctorPatient(user, patientId);
  const id = asId(medicationId, "medication ID");
  const medication = await model.getPatientMedication(id, patient.patient_id, actor.doctorId);
  if (!medication) throw fail(404, "Medication not found");
  await model.db("prescription_medications").where({ id }).del();
  return { deleted: true, medicationId: id };
};

const getMedications = async (user, patientId) => {
  const { actor, patient } = await doctorPatient(user, patientId);
  return model.listMedications({ patientId: patient.patient_id, doctorId: actor.doctorId });
};

const getSafety = async (user, patientId, proposedMedication = "") => {
  const { actor, patient, health } = await doctorPatient(user, patientId);
  const medications = await model.listMedications({ patientId: patient.patient_id, doctorId: actor.doctorId });
  const alerts = health.allergies.map((allergen) => ({
    type: "allergy",
    name: `${allergen} Allergy`,
    message: `Patient has a documented allergy to ${allergen}.`,
  }));
  const medicationCounts = new Map();
  for (const medication of medications) {
    const normalizedName = medication.name.trim().toLowerCase();
    medicationCounts.set(normalizedName, (medicationCounts.get(normalizedName) || 0) + 1);
  }
  for (const [name, count] of medicationCounts) {
    if (count > 1) alerts.push({
      type: "duplicate",
      name: "Duplicate medication",
      message: `${name} appears ${count} times on this patient's medication list.`,
    });
  }
  if (proposedMedication) {
    for (const allergen of health.allergies) {
      if (proposedMedication.toLowerCase().includes(allergen.toLowerCase()) || allergen.toLowerCase().includes(proposedMedication.toLowerCase())) {
        if (!alerts.some((alert) => alert.type === "allergy" && alert.name === `${allergen} Allergy`)) {
          alerts.push({ type: "allergy", name: `${allergen} Allergy`, message: `Patient has a documented allergy to ${allergen}.` });
        }
      }
    }
    if (medications.some((item) => item.name.trim().toLowerCase() === proposedMedication.trim().toLowerCase()) &&
      !alerts.some((alert) => alert.type === "duplicate" && alert.message.toLowerCase().includes(proposedMedication.trim().toLowerCase()))) {
      alerts.push({ type: "duplicate", name: "Duplicate medication", message: `${proposedMedication} is already on this patient's medication list.` });
    }
  }
  return { patientId: publicPatientId(patient.patient_id), conditions: health.conditions, allergies: health.allergies, medications, alerts, interactionChecks: "not_configured" };
};

const createLabOrder = async (user, patientId, input) => {
  const { actor, patient } = await doctorPatient(user, patientId);
  const appointmentId = input.appointment_id ? asId(input.appointment_id, "appointment ID") : null;
  if (appointmentId && !(await findOwnedAppointment(appointmentId, patient.patient_id, actor.doctorId))) {
    throw fail(404, "Appointment not found for this patient");
  }
  let prescriptionId = input.prescription_id ? asId(input.prescription_id, "prescription ID") : null;
  if (appointmentId) {
    const attached = (await model.listPrescriptions(patient.patient_id, actor.doctorId))
      .find((item) => Number(item.appointment_id) === appointmentId && item.status === "active");
    if (!attached) throw fail(409, "Save the appointment prescription before ordering a lab test for this visit");
    if (prescriptionId && Number(attached.id) !== prescriptionId) throw fail(409, "The selected prescription is not linked to this appointment");
    prescriptionId = attached.id;
  } else if (!prescriptionId) {
    const current = (await model.listPrescriptions(patient.patient_id, actor.doctorId)).find((item) => item.status === "active");
    prescriptionId = current?.id || null;
  }
  if (prescriptionId) {
    const prescription = await model.getPrescription(prescriptionId, actor.doctorId);
    if (!prescription || prescription.patient_id !== patient.patient_id) throw fail(404, "Prescription not found for this patient");
  }
  const [order] = await model.db.transaction(async (trx) => {
    const [created] = await trx("lab_orders").insert({
      patient_id: patient.patient_id,
      doctor_id: actor.doctorId,
      prescription_id: prescriptionId,
      test: requireText(input.test, "Test", 80),
      category: input.category || "Lab",
      lab_partner: requireText(input.lab_partner, "Lab partner", 60),
      instructions: requireText(input.instructions, "Instructions", 200, false),
      priority: input.priority || "Routine",
    }).returning("*");
    await trx("lab_order_events").insert({ lab_order_id: created.id, status: "ordered" });
      await notifyPatient(trx, patient.patient_id, { title: "Lab test ordered", message: `${created.test} was added to your lab orders.`, source: created.id, dedupe: "lab-ordered" });
    return [created];
  });
  return { ...order, tracking: await model.listLabEvents(order.id) };
};

const getLabOrders = async (user, patientId) => {
  const { actor, patient } = await doctorPatient(user, patientId);
  const orders = await model.listLabOrders(patient.patient_id, actor.doctorId);
  return Promise.all(orders.map(async (order) => ({ ...order, tracking: await model.listLabEvents(order.id), reportReady: Boolean(order.report_storage_key) })));
};

const getLabOrder = async (user, orderId) => {
  const actor = await getActor(user);
  const order = await model.getLabOrder(asId(orderId, "lab order ID"), actor.doctorId);
  if (!order) throw fail(404, "Lab order not found");
  return { ...order, tracking: await model.listLabEvents(order.id), reportReady: Boolean(order.report_storage_key) };
};

const VALID_LAB_TRANSITIONS = {
  ordered: ["sample_scheduled", "cancelled"],
  sample_scheduled: ["sample_collected", "cancelled"],
  sample_collected: ["processing", "cancelled"],
  processing: ["report_ready", "cancelled"],
  report_ready: ["delivered"],
  delivered: [],
  cancelled: [],
};
const updateLabStatus = async (user, orderId, input) => {
  const actor = await getActor(user);
  const id = asId(orderId, "lab order ID");
  const order = await model.getLabOrder(id, actor.doctorId);
  if (!order) throw fail(404, "Lab order not found");
  if (!VALID_LAB_TRANSITIONS[order.status]?.includes(input.status)) throw fail(409, "Invalid lab order status transition");
  await model.db.transaction(async (trx) => {
    await trx("lab_orders").where({ id }).update({
      status: input.status,
      result: input.result || order.result,
      report_ready_at: input.status === "report_ready" ? trx.fn.now() : order.report_ready_at,
      updated_at: trx.fn.now(),
    });
    await trx("lab_order_events").insert({ lab_order_id: id, status: input.status, note: input.note || null });
    if (["report_ready", "delivered"].includes(input.status)) await notifyPatient(trx, order.patient_id, { title: input.status === "delivered" ? "Lab report delivered" : "Lab report ready", message: `Your ${order.test || order.test_name || "lab"} report is ${input.status === "delivered" ? "available in your records" : "ready to view"}.`, source: id, dedupe: input.status });
  });
  return getLabOrder(user, id);
};

const uploadLabReport = async (user, orderId, file) => {
  const actor = await getActor(user);
  const id = asId(orderId, "lab order ID");
  const order = await model.getLabOrder(id, actor.doctorId);
  if (!order) throw fail(404, "Lab order not found");
  if (!["processing", "report_ready"].includes(order.status)) throw fail(409, "A report can only be added while the order is processing or report-ready");
  await model.db.transaction(async (trx) => {
    await trx("lab_orders").where({ id }).update({
      report_file_name: file.originalname.slice(0, 255),
      report_storage_key: file.filename,
      report_mime_type: file.mimetype,
      status: "report_ready",
      report_ready_at: trx.fn.now(),
      updated_at: trx.fn.now(),
    });
    await trx("lab_order_events").insert({ lab_order_id: id, status: "report_ready", note: "Report uploaded" });
    await notifyPatient(trx, order.patient_id, { title: "Lab report ready", message: `Your ${order.test || order.test_name || "lab"} report is ready to view.`, source: id, dedupe: "report-ready" });
  });
  return getLabOrder(user, id);
};

module.exports = { listPatients, getPatient, listPrescriptions, createPrescription, saveCurrentPrescription, updatePrescription, getMedications, addMedication, addMedicationForPatient, removeMedication, removePatientMedication, getSafety, createLabOrder, getLabOrders, getLabOrder, updateLabStatus, uploadLabReport, asId };
