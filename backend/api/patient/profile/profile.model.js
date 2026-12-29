const db = require("../../../knex_db/db");

const PROFILE_FIELDS = [
  "date_of_birth", "gender", "blood_group", "emergency_contact_number",
  "emergency_contact_name", "full_address", "zipcode", "location_state",
  "has_insurance", "service_key", "profile_picture",
];
const USER_PROFILE_FIELDS = ["first_name", "last_name", "phone", "country", "state"];

const getProfileByUserId = async (userId, trx = db) => trx("patient as p")
  .join("users as u", "u.id", "p.user_id")
  .leftJoin("patient_insurance as pi", "pi.patient_id", "p.patient_id")
  .where("u.id", userId)
  .select(
    "p.patient_id", "u.id as user_id", "u.first_name", "u.last_name", "u.email",
    "u.phone", "u.country", "u.state", ...PROFILE_FIELDS.map((field) => `p.${field}`),
    "pi.insurance_number", "pi.policy_holder", "pi.coverage_type",
    "pi.valid_from", "pi.valid_until"
  )
  .first();

const updateProfile = async (userId, profile, insurance) => db.transaction(async (trx) => {
  const patient = await trx("patient").where({ user_id: userId }).select("patient_id").first();
  if (!patient) return null;

  const update = {};
  for (const field of PROFILE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(profile, field)) update[field] = profile[field];
  }
  if (Object.keys(update).length) {
    update.updated_at = trx.fn.now();
    await trx("patient").where({ patient_id: patient.patient_id }).update(update);
  }
  const userUpdate = {};
  for (const field of USER_PROFILE_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(profile, field)) userUpdate[field] = profile[field];
  }
  if (Object.keys(userUpdate).length) {
    userUpdate.updated_at = trx.fn.now();
    await trx("users").where({ id: userId }).update(userUpdate);
  }

  if (profile.has_insurance === false) {
    await trx("patient_insurance").where({ patient_id: patient.patient_id }).del();
  } else if (insurance) {
    const values = { ...insurance, updated_at: trx.fn.now() };
    const existing = await trx("patient_insurance").where({ patient_id: patient.patient_id }).first();
    if (existing) await trx("patient_insurance").where({ patient_id: patient.patient_id }).update(values);
    else await trx("patient_insurance").insert({ ...values, patient_id: patient.patient_id });
  }

  return getProfileByUserId(userId, trx);
});

module.exports = { getProfileByUserId, updateProfile };
