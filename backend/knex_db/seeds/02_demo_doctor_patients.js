const path = require("path");
const bcrypt = require("bcrypt");
const { demoPatientName } = require("../demoPatientNames");
require("dotenv").config({ path: path.resolve(__dirname, "../../.env") });

const DOCTOR_COUNT = 3;
const PATIENT_COUNT = 1000;
const EMAIL_DOMAIN = "telemedicine.example.test";
const BATCH_SIZE = 200;
const FIRST_NAMES = [
  "Aarav", "Aditi", "Anaya", "Arjun", "Diya", "Ishaan", "Kavya", "Mira",
  "Neel", "Riya", "Sana", "Vivaan", "Zoya", "Kabir", "Meera", "Dev",
];
const LAST_NAMES = [
  "Shah", "Patel", "Rao", "Mehta", "Nair", "Kapoor", "Joshi", "Iyer",
  "Khan", "Das", "Singh", "Verma", "Reddy", "Malik", "Bose", "Sethi",
];

const chunks = (items, size) => {
  const result = [];
  for (let i = 0; i < items.length; i += size) {
    result.push(items.slice(i, i + size));
  }
  return result;
};

const demoPerson = (index, role, passwordHash) => {
  const { first_name: firstName, last_name: lastName } = role === "Patient"
    ? demoPatientName(index)
    : { first_name: FIRST_NAMES[(index - 1) % FIRST_NAMES.length], last_name: LAST_NAMES[(index * 7 - 1) % LAST_NAMES.length] };
  const tag = role === "Doctor" ? `doctor${String(index).padStart(2, "0")}` : `patient${String(index).padStart(4, "0")}`;

  return {
    first_name: firstName,
    last_name: lastName,
    phone: role === "Doctor"
      ? `70001${String(index).padStart(5, "0")}`
      : `155502${String(index).padStart(5, "0")}`,
    email: `${tag}@${EMAIL_DOMAIN}`,
    password: passwordHash,
    role,
  };
};

const upsertUsers = async (trx, people, roleIds) => {
  const rows = people.map(({ role, ...person }) => ({
    ...person,
    role_id: roleIds[role],
    is_verified: true,
    is_email_verified: true,
    is_2fa_enabled: false,
    status: "active",
    is_deleted: false,
    token_version: 0,
  }));

  for (const batch of chunks(rows, BATCH_SIZE)) {
    await trx("users").insert(batch).onConflict("email").merge([
      "first_name",
      "last_name",
      "phone",
      "password",
      "role_id",
      "is_verified",
      "is_email_verified",
      "is_2fa_enabled",
      "status",
      "is_deleted",
      "token_version",
      "updated_at",
    ]);
  }
};

exports.seed = async function (knex) {
  const demoPassword = process.env.DEMO_SEED_PASSWORD;
  if (
    !demoPassword ||
    demoPassword.length < 8 ||
    Buffer.byteLength(demoPassword, "utf8") > 72
  ) {
    throw new Error("Set DEMO_SEED_PASSWORD in backend/.env (8 to 72 bytes).");
  }

  const passwordHash = await bcrypt.hash(demoPassword, 12);

  await knex.transaction(async (trx) => {
    await trx("roles")
      .insert([
        { name: "Admin" },
        { name: "Doctor" },
        { name: "Patient" },
        { name: "Support" },
      ])
      .onConflict("name")
      .ignore();

    const roleRows = await trx("roles").select("id", "name");
    const roleIds = Object.fromEntries(roleRows.map(({ id, name }) => [name, id]));
    if (!roleIds.Doctor || !roleIds.Patient) {
      throw new Error("Doctor and Patient roles are required before seeding.");
    }

    const doctors = Array.from({ length: DOCTOR_COUNT }, (_, i) =>
      demoPerson(i + 1, "Doctor", passwordHash)
    );
    const patients = Array.from({ length: PATIENT_COUNT }, (_, i) =>
      demoPerson(i + 1, "Patient", passwordHash)
    );

    await upsertUsers(trx, doctors, roleIds);
    await upsertUsers(trx, patients, roleIds);

    const doctorEmails = doctors.map(({ email }) => email);
    const doctorUsers = await trx("users")
      .select("id", "email")
      .whereIn("email", doctorEmails);
    const doctorUserIds = Object.fromEntries(
      doctorUsers.map(({ id, email }) => [email, id])
    );
    const doctorRows = doctors.map(({ email }) => ({
      user_id: doctorUserIds[email],
    }));

    for (const batch of chunks(doctorRows, BATCH_SIZE)) {
      await trx("doctor").insert(batch).onConflict("user_id").ignore();
    }

    const doctorProfiles = await trx("doctor")
      .join("users", "doctor.user_id", "users.id")
      .select("doctor.doc_id", "users.email")
      .whereIn("users.email", doctorEmails);
    const doctorProfileIds = Object.fromEntries(
      doctorProfiles.map(({ doc_id, email }) => [email, doc_id])
    );

    const patientEmails = patients.map(({ email }) => email);
    await trx("users")
      .where("email", "like", `patient%@${EMAIL_DOMAIN}`)
      .whereNotIn("email", patientEmails)
      .del();

    const patientUsers = await trx("users")
      .select("id", "email")
      .whereIn("email", patientEmails);
    const patientRows = patientUsers.map(({ id, email }) => {
      const patientNumber = Number(email.match(/patient(\d+)@/)[1]);
      const doctorIndex = (patientNumber - 1) % DOCTOR_COUNT;
      return {
        user_id: id,
        assigned_doctor_id: doctorProfileIds[doctorEmails[doctorIndex]],
      };
    });

    for (const batch of chunks(patientRows, BATCH_SIZE)) {
      await trx("patient")
        .insert(batch)
        .onConflict("user_id")
        .merge(["assigned_doctor_id", "updated_at"]);
    }
  });

  console.log("Seeded 3 demo doctors and 1,000 demo patients (split 334/333/333).");
};
