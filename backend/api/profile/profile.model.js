const db = require("../../knex_db/db");

const USER_PROFILE_COLUMNS = [
  "u.id as user_id",
  "u.first_name",
  "u.last_name",
  "u.email",
  "u.phone",
  "u.country",
  "u.state",
  "u.status",
  "u.role_id",
  "r.name as role_name",
  "u.is_verified",
  "u.is_email_verified",
  "u.created_at",
  "u.updated_at",
];

const findBaseUser = async (userId, knexInstance = db) =>
  knexInstance("users as u")
    .innerJoin("roles as r", "u.role_id", "r.id")
    .select(USER_PROFILE_COLUMNS)
    .where({ "u.id": userId, "u.is_deleted": false })
    .first();

const findAdminProfile = async (userId, knexInstance = db) =>
  knexInstance("admin as a")
    .leftJoin("admin_user_profiles as aup", "a.admin_id", "aup.admin_id")
    .select(
      "a.admin_id",
      "aup.admin_role",
      "aup.permissions",
      "aup.note",
      "aup.gender",
      "aup.city",
      "aup.avatar_url",
      "aup.last_active_at"
    )
    .where("a.user_id", userId)
    .first();

const findDoctorProfile = async (userId, knexInstance = db) =>
  knexInstance("doctor as d")
    .leftJoin("doctor_profiles as dp", "d.doc_id", "dp.doctor_id")
    .select(
      "d.doc_id",
      "d.license_number",
      "d.medical_registration_number",
      "d.specialties",
      "d.years_of_experience",
      "d.qualifications",
      "d.bio",
      "d.clinic_name",
      "d.practice_country",
      "d.practice_state",
      "d.languages_spoken",
      "d.consultation_fee",
      "d.consultation_type",
      "dp.address",
      "dp.consultation_fees"
    )
    .where("d.user_id", userId)
    .first();

const findPatientProfile = async (userId, knexInstance = db) =>
  knexInstance("patient")
    .select(
      "patient_id",
      "dob",
      "gender",
      "blood_group",
      "emergency_contact",
      "emergency_name",
      "full_address",
      "zipcode",
      "location",
      "insurance_status",
      "service_key"
    )
    .where("user_id", userId)
    .first();

const findSupportProfile = async (userId, knexInstance = db) =>
  knexInstance("support_profiles")
    .select("id as support_profile_id", "gender", "city", "profile_image")
    .where("user_id", userId)
    .first();

const updateUserAndRoleProfile = async (userId, roleName, roleId, { userUpdates, roleUpdates }) => {
  return db.transaction(async (trx) => {
    if (Object.keys(userUpdates).length > 0) {
      await trx("users")
        .where({ id: userId, is_deleted: false })
        .update({ ...userUpdates, updated_at: trx.fn.now() });
    }

    const normalizedRole = String(roleName || "").trim().toLowerCase();

    if (Object.keys(roleUpdates).length > 0) {
      if (normalizedRole === "admin") {
        let adminRow = await trx("admin").where({ user_id: userId }).first();
        if (!adminRow) {
          [adminRow] = await trx("admin").insert({ user_id: userId, role_id: roleId }).returning("*");
        }
        const existingProfile = await trx("admin_user_profiles").where({ admin_id: adminRow.admin_id }).first();
        if (existingProfile) {
          await trx("admin_user_profiles")
            .where({ admin_id: adminRow.admin_id })
            .update({ ...roleUpdates, updated_at: trx.fn.now() });
        } else {
          await trx("admin_user_profiles").insert({
            admin_id: adminRow.admin_id,
            ...roleUpdates,
          });
        }
      } else if (normalizedRole === "patient") {
        await trx("patient")
          .where({ user_id: userId })
          .update({ ...roleUpdates, updated_at: trx.fn.now() });
      } else if (normalizedRole === "doctor") {
        await trx("doctor")
          .where({ user_id: userId })
          .update({ ...roleUpdates, updated_at: trx.fn.now() });
      } else if (normalizedRole === "support") {
        const existing = await trx("support_profiles").where({ user_id: userId }).first();
        if (existing) {
          await trx("support_profiles")
            .where({ user_id: userId })
            .update({ ...roleUpdates, updated_at: trx.fn.now() });
        } else {
          await trx("support_profiles").insert({
            user_id: userId,
            ...roleUpdates,
          });
        }
      }
    }

    return findBaseUser(userId, trx);
  });
};

module.exports = {
  findBaseUser,
  findAdminProfile,
  findDoctorProfile,
  findPatientProfile,
  findSupportProfile,
  updateUserAndRoleProfile,
};
