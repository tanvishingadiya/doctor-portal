const db = require("../db");

const EMAIL_DOMAIN = "telemedicine.example.test";
const APPOINTMENT_FIXTURES = [
  { key: 1, patient: 1, doctor: 1, day: 1, time: [9, 0], duration: 30, type: "video", status: "pending", reason: "Headache and dizziness for the past week" },
  { key: 2, patient: 2, doctor: 2, day: 0, time: [9, 30], duration: 30, type: "video", status: "confirmed", reason: "Follow-up on blood pressure medication" },
  { key: 3, patient: 3, doctor: 3, day: 0, time: [10, 30], duration: 30, type: "audio", status: "waiting", reason: "Persistent back pain" },
  { key: 4, patient: 4, doctor: 1, day: 0, time: [11, 0], duration: 45, type: "video", status: "in_progress", reason: "Diabetes check-up and diet review" },
  { key: 5, patient: 5, doctor: 2, day: -1, time: [14, 0], duration: 30, type: "video", status: "completed", reason: "Review of lab results" },
  { key: 6, patient: 6, doctor: 3, day: -1, time: [15, 0], duration: 30, type: "chat", status: "no_show", reason: "Seasonal allergy symptoms" },
  { key: 7, patient: 7, doctor: 1, day: 1, time: [9, 0], duration: 30, type: "video", status: "cancelled", reason: "Routine health check" },
  { key: 8, patient: 8, doctor: 2, day: 0, time: [12, 0], duration: 30, type: "video", status: "needs_info", reason: "Chest tightness after exercise" },
  { key: 9, patient: 9, doctor: 3, day: 1, time: [10, 0], duration: 30, type: "video", status: "rejected", reason: "Joint pain in both knees" },
  { key: 10, patient: 10, doctor: 1, day: 1, time: [10, 0], duration: 30, type: "video", status: "pending", reason: "Trouble sleeping for two weeks" },
  { key: 11, patient: 11, doctor: 2, day: 1, time: [10, 30], duration: 30, type: "audio", status: "confirmed", reason: "Shortness of breath while climbing stairs" },
  { key: 12, patient: 12, doctor: 3, day: -1, time: [16, 0], duration: 30, type: "video", status: "completed", reason: "Recurring migraines" },
  { key: 13, patient: 13, doctor: 1, day: 1, time: [11, 0], duration: 30, type: "chat", status: "pending", reason: "Cholesterol management" },
  { key: 14, patient: 14, doctor: 2, day: 1, time: [11, 30], duration: 45, type: "video", status: "confirmed", reason: "Stomach pain after meals" },
  { key: 15, patient: 15, doctor: 3, day: -1, time: [17, 0], duration: 30, type: "video", status: "completed", reason: "Follow-up after treatment" },
  { key: 16, patient: 16, doctor: 1, day: 1, time: [14, 0], duration: 30, type: "video", status: "pending", reason: "Seasonal allergy symptoms" },
];

const localDate = (date = new Date()) => {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date).map(({ type, value }) => [type, value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
};

const scheduledAt = (dayOffset, [hours, minutes]) => {
  const date = new Date(`${localDate()}T00:00:00+05:30`);
  date.setTime(date.getTime() + dayOffset * 86_400_000 + hours * 3_600_000 + minutes * 60_000);
  return date;
};

const emailFor = (kind, number) =>
  `${kind}${String(number).padStart(kind === "doctor" ? 2 : 4, "0")}@${EMAIL_DOMAIN}`;

exports.seed = async function (knex) {
  await knex.transaction(async (trx) => {
    const appointmentColumns = await trx("appointments").columnInfo();
    const doctorColumn = appointmentColumns.doctor_id ? "doctor_id" : "doc_id";
    const patientRows = await trx("patient as p")
      .join("users as u", "p.user_id", "u.id")
      .whereIn("u.email", APPOINTMENT_FIXTURES.map(({ patient }) => emailFor("patient", patient)))
      .select("p.patient_id", "u.email", "u.phone");
    const doctorRows = await trx("doctor as d")
      .join("users as u", "d.user_id", "u.id")
      .whereIn("u.email", [1, 2, 3].map((doctor) => emailFor("doctor", doctor)))
      .select("d.doc_id", "d.user_id", "u.email");

    const patients = Object.fromEntries(
      patientRows.map((row) => [row.email, row])
    );
    const doctors = Object.fromEntries(
      doctorRows.map((row) => [row.email, row])
    );

    for (const fixture of APPOINTMENT_FIXTURES) {
      const patient = patients[emailFor("patient", fixture.patient)];
      const doctor = doctors[emailFor("doctor", fixture.doctor)];
      if (!patient || !doctor) {
        throw new Error("Seed patients and doctors first with npm run seed:demo.");
      }

      const values = {
        patient_id: patient.patient_id,
        [doctorColumn]: doctor.doc_id,
        scheduled_at: scheduledAt(fixture.day, fixture.time),
        duration_minutes: fixture.duration,
        consultation_type: fixture.type,
        status: fixture.status,
        reason: `[Demo appointment ${String(fixture.key).padStart(2, "0")}] ${fixture.reason}`,
        cancellation_reason: fixture.status === "cancelled" ? "Schedule conflict" : null,
        cancellation_notes: null,
        rejection_reason: fixture.status === "rejected" ? "Schedule conflict" : null,
        rejection_notes: null,
        responded_at: ["confirmed", "rejected", "completed", "no_show", "cancelled"].includes(fixture.status)
          ? trx.fn.now()
          : null,
        cancelled_at: fixture.status === "cancelled" ? trx.fn.now() : null,
      };
      const optionalValues = {
        appointment_code: `DEMO-APT-${String(fixture.key).padStart(4, "0")}`,
        visit_for: "myself",
        dependent_name: null,
        contact_phone: patient.phone,
        contact_email: patient.email,
        guest_email: null,
      };
      for (const [column, value] of Object.entries(optionalValues)) {
        if (appointmentColumns[column]) values[column] = value;
      }

      const reason = values.reason;
      const existing = await trx("appointments")
        .select("id")
        .where({ patient_id: patient.patient_id, [doctorColumn]: doctor.doc_id, reason })
        .first();

      let appointmentId;
      if (existing) {
        appointmentId = existing.id;
        await trx("appointments")
          .where({ id: appointmentId })
          .update({ ...values, updated_at: trx.fn.now() });
      } else {
        const [inserted] = await trx("appointments").insert(values).returning("id");
        appointmentId = inserted.id;
      }

      if (fixture.status === "needs_info") {
        const existingMessage = await trx("appointment_messages")
          .where({ appointment_id: appointmentId, sender_user_id: doctor.user_id })
          .first();
        if (!existingMessage) {
          await trx("appointment_messages").insert({
            appointment_id: appointmentId,
            sender_user_id: doctor.user_id,
            sender_role: "doctor",
            message: "Please share when your symptoms began and how severe they are.",
            message_text: "Please share when your symptoms began and how severe they are.",
          });
        }
      }
    }
  });

  console.log("Seeded 16 demo appointments across the 3 demo doctors.");
};
