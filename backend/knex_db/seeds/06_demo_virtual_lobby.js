const EMAIL_DOMAIN = "telemedicine.example.test";
const LOBBY_FIXTURES = [
  { doctor: 1, patient: 1, slot: 30, type: "video", status: "waiting", reason: "Video consultation demo" },
  { doctor: 1, patient: 4, slot: 60, type: "audio", status: "confirmed", reason: "Audio consultation demo" },
  { doctor: 1, patient: 7, slot: 90, type: "chat", status: "waiting", reason: "Chat consultation demo" },
  { doctor: 2, patient: 2, slot: 0, type: "video", status: "waiting", reason: "Video consultation demo" },
  { doctor: 2, patient: 5, slot: 60, type: "audio", status: "confirmed", reason: "Audio consultation demo" },
  { doctor: 2, patient: 8, slot: 90, type: "chat", status: "waiting", reason: "Chat consultation demo" },
  { doctor: 3, patient: 3, slot: 0, type: "video", status: "waiting", reason: "Video consultation demo" },
  { doctor: 3, patient: 6, slot: 30, type: "audio", status: "confirmed", reason: "Audio consultation demo" },
  { doctor: 3, patient: 9, slot: 60, type: "chat", status: "waiting", reason: "Chat consultation demo" },
];

const localDate = () => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: process.env.APP_TIME_ZONE || "Asia/Kolkata",
    year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(new Date()).map(({ type, value }) => [type, value]));
  return `${parts.year}-${parts.month}-${parts.day}`;
};

const userEmail = (role, number) =>
  `${role}${String(number).padStart(role === "doctor" ? 2 : 4, "0")}@${EMAIL_DOMAIN}`;

exports.seed = async (knex) => {
  const date = localDate();
  await knex.transaction(async (trx) => {
    const appointmentColumns = await trx("appointments").columnInfo();
    const doctorColumn = appointmentColumns.doctor_id ? "doctor_id" : "doc_id";
    let created = 0;
    let refreshed = 0;
    for (const fixture of LOBBY_FIXTURES) {
      const doctor = await trx("doctor as d")
        .join("users as u", "d.user_id", "u.id")
        .where("u.email", userEmail("doctor", fixture.doctor))
        .first({ id: "d.doc_id", userId: "u.id" });
      const patient = await trx("patient as p")
        .join("users as u", "p.user_id", "u.id")
        .where("u.email", userEmail("patient", fixture.patient))
        .first({ id: "p.patient_id", phone: "u.phone", email: "u.email" });

      if (!doctor || !patient || patient.id == null || doctor.id == null) {
        throw new Error("Seed demo doctors and patients first with npm run seed:demo.");
      }
      if ((fixture.patient - 1) % 3 !== (fixture.doctor - 1)) {
        throw new Error(`Demo patient ${fixture.patient} is not assigned to doctor ${fixture.doctor}.`);
      }

      const time = `${String(9 + Math.floor(fixture.slot / 60)).padStart(2, "0")}:${String(fixture.slot % 60).padStart(2, "0")}:00`;
      const scheduledAt = new Date(`${date}T${time}+05:30`);
      const reason = `[Demo lobby D${fixture.doctor}-P${fixture.patient}] ${fixture.reason}`;
      const values = {
        patient_id: patient.id,
        [doctorColumn]: doctor.id,
        scheduled_at: scheduledAt,
        duration_minutes: 30,
        consultation_type: fixture.type,
        status: fixture.status,
        reason,
        cancellation_reason: null,
        cancellation_notes: null,
        rejection_reason: null,
        rejection_notes: null,
        responded_at: fixture.status === "confirmed" ? trx.fn.now() : null,
        cancelled_at: null,
        updated_at: trx.fn.now(),
      };
      const optionalValues = {
        appointment_code: `DEMO-LOBBY-D${fixture.doctor}-P${fixture.patient}`,
        visit_for: "myself",
        dependent_name: null,
        contact_phone: patient.phone,
        contact_email: patient.email,
        guest_email: null,
      };
      for (const [column, value] of Object.entries(optionalValues)) {
        if (appointmentColumns[column]) values[column] = value;
      }

      const existing = await trx("appointments")
        .where({ [doctorColumn]: doctor.id, patient_id: patient.id, reason })
        .first("id");
      if (existing) {
        await trx("appointments").where({ id: existing.id }).update(values);
        refreshed += 1;
      } else {
        await trx("appointments").insert(values);
        created += 1;
      }
    }
    console.log(`Virtual lobby demo appointments ready: ${created} created, ${refreshed} refreshed for ${date}.`);
  });
};
