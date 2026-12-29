const db = require("../db");

const EMAIL_DOMAIN = "telemedicine.example.test";
const DOCTOR_EMAILS = [1, 2, 3].map((number) =>
  `doctor${String(number).padStart(2, "0")}@${EMAIL_DOMAIN}`
);
const REQUEST_COUNTS = [4, 3, 3];
const REASONS = [
  "Routine follow-up and medication review",
  "Discuss recent lab results",
  "Recurring headache and dizziness",
  "Blood pressure follow-up",
  "Review of ongoing symptoms",
  "Preventive health consultation",
  "Sleep and fatigue concerns",
  "Questions about current treatment plan",
  "Seasonal allergy symptoms",
  "General health check-in",
];

const dateAt = (dayOffset, hour, minute) => {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
};

const dateOnly = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

exports.seed = async function (knex) {
  const insertedOrUpdated = await knex.transaction(async (trx) => {
    const columns = await trx("appointments").columnInfo();
    const doctorColumn = columns.doctor_id ? "doctor_id" : "doc_id";
    const doctors = await trx("doctor as d")
      .join("users as u", "u.id", "d.user_id")
      .whereIn("u.email", DOCTOR_EMAILS)
      .select("d.doc_id", "d.user_id", "u.email");
    if (doctors.length !== 3) {
      throw new Error("Seed the three demo doctors before running this appointment seed.");
    }

    let fixtureNumber = 0;
    let count = 0;
    for (const [doctorIndex, doctor] of doctors.sort((a, b) => a.email.localeCompare(b.email)).entries()) {
      const patients = await trx("patient as p")
        .join("users as u", "u.id", "p.user_id")
        .where("p.assigned_doctor_id", doctor.doc_id)
        .where("u.is_deleted", false)
        .select("p.patient_id", "u.email", "u.phone")
        .orderBy("p.patient_id");
      if (patients.length < 20 + REQUEST_COUNTS[doctors.findIndex((row) => row.doc_id === doctor.doc_id)]) {
        throw new Error(`Not enough assigned demo patients for ${doctor.email}.`);
      }

      const usedPatientIds = await trx("appointments")
        .where((query) => query.where(doctorColumn, doctor.doc_id)
          .orWhere(doctorColumn === "doc_id" ? "doctor_id" : "doc_id", doctor.doc_id))
        .where((query) => query.whereNull("reason").orWhereNot("reason", "like", "[Demo expanded %"))
        .pluck("patient_id");
      const available = patients.filter((patient) => !usedPatientIds.includes(patient.patient_id));
      const requestCount = REQUEST_COUNTS[doctorIndex];
      const needed = 20 + requestCount;
      const fixtureOffset = REQUEST_COUNTS.slice(0, doctorIndex).reduce((total, requests) => total + 20 + requests, 0);
      if (available.length < needed) {
        throw new Error(`Not enough unused demo patients for ${doctor.email}; expected ${needed}.`);
      }

      const existingDemoRows = await trx("appointments")
        .where((query) => query.where(doctorColumn, doctor.doc_id)
          .orWhere(doctorColumn === "doc_id" ? "doctor_id" : "doc_id", doctor.doc_id))
        .where("reason", "like", "[Demo expanded %")
        .select("id", "patient_id", "reason");
      const existingByCode = new Map(existingDemoRows.map((row) => {
        const key = row.reason.match(/\[Demo expanded (?:scheduled|request) (\d{3})\]/)?.[1];
        return [`DEMO-EXP-${key}`, row];
      }));
      const patientById = new Map(patients.map((patient) => [patient.patient_id, patient]));
      const expandedPatientIds = new Set(existingDemoRows.map((row) => row.patient_id));
      const candidates = available.filter((patient) => !expandedPatientIds.has(patient.patient_id));
      const selectedPatientIds = new Set();
      const fixtures = Array.from({ length: needed }, (_, slot) => {
        const existingCode = `DEMO-EXP-${String(fixtureOffset + slot + 1).padStart(3, "0")}`;
        const existing = existingByCode.get(existingCode);
        const patient = existing
          ? patientById.get(existing.patient_id)
          : candidates.find((row) => !selectedPatientIds.has(row.patient_id));
        if (!patient) throw new Error(`Unable to allocate a patient to ${doctor.email}.`);
        selectedPatientIds.add(patient.patient_id);
        return {
          patient,
          index: slot < 20 ? slot : slot - 20,
          status: slot < 20 ? "confirmed" : "pending",
          prefix: slot < 20 ? "SCHEDULED" : "REQUEST",
          key: fixtureOffset + slot + 1,
        };
      });

      for (const fixture of fixtures) {
        fixtureNumber += 1;
        const key = String(fixture.key).padStart(3, "0");
        const request = fixture.prefix === "REQUEST";
        const slot = request ? fixture.index + 20 : fixture.index;
        const scheduled = dateAt(slot + 1, 9 + (slot % 8), slot % 2 ? 30 : 0);
        const reason = `[Demo expanded ${fixture.prefix.toLowerCase()} ${key}] ${REASONS[slot % REASONS.length]}`;
        const values = {
          patient_id: fixture.patient.patient_id,
          [doctorColumn]: doctor.doc_id,
          appointment_code: `DEMO-EXP-${key}`,
          scheduled_at: scheduled,
          duration_minutes: 30,
          consultation_type: ["video", "audio", "chat"][slot % 3],
          status: fixture.status,
          reason,
          responded_at: null,
          cancellation_reason: null,
          cancellation_notes: null,
          rejection_reason: null,
          rejection_notes: null,
          contact_phone: fixture.patient.phone,
          contact_email: fixture.patient.email,
          symptoms: REASONS[slot % REASONS.length],
          scheduled_date: dateOnly(scheduled),
          scheduled_time: `${String(scheduled.getHours()).padStart(2, "0")}:${String(scheduled.getMinutes()).padStart(2, "0")}`,
          updated_at: trx.fn.now(),
        };
        for (const field of Object.keys(values)) {
          if (!columns[field]) delete values[field];
        }

        const existing = await trx("appointments").where({ reason }).first("id");
        if (existing) {
          await trx("appointments").where({ id: existing.id }).update(values);
        } else {
          await trx("appointments").insert(values);
        }
        count += 1;
      }
    }
    return count;
  });

  console.log(`Seeded or refreshed ${insertedOrUpdated - 10} scheduled appointments (20 per doctor) and 10 pending booking requests.`);
};
