const db = require("../../knex_db/db");

const USER_RESPONSE_COLUMNS = [
  "id",
  "first_name",
  "last_name",
  "phone",
  "email",
  "role_id",
  "is_verified",
  "is_email_verified",
  "is_2fa_enabled",
  "country",
  "state",
  "status",
  "created_at",
  "updated_at",
];

const findUserByEmail = async (email) => {
  return db("users")
    .select("id", "email", "first_name", "status", "is_deleted", "is_email_verified")
    .where({ email })
    .first();
};

const findUserByPhone = async (phone) => {
  return db("users").select("id").where({ phone }).first();
};

const findAllowedRegistrationRole = async (roleId) => {
  return db("roles")
    .select("id", "name")
    .where({ id: roleId })
    .whereIn("name", ["Doctor", "Patient"])
    .first();
};

const createUser = async (userData) => {
  return db.transaction(async (transaction) => {
    const [user] = await transaction("users")
      .insert(userData)
      .returning(USER_RESPONSE_COLUMNS);

    return user;
  });
};

const createUserWithOtp = async (userData, otpData, roleName) => {
  return db.transaction(async (transaction) => {
    const [user] = await transaction("users")
      .insert(userData)
      .returning(USER_RESPONSE_COLUMNS);

    const profileTableByRole = {
      Doctor: "doctor",
      Patient: "patient",
    };
    const profileTable = profileTableByRole[roleName];

    if (profileTable) {
      const [roleProfile] = await transaction(profileTable)
        .insert({ user_id: user.id })
        .returning(roleName === "Doctor" ? "doc_id" : "patient_id");

      // The doctor profile API joins doctor_profiles, so create its row in the
      // same transaction as the doctor account. The migration backfill only
      // covers doctors that existed when the migration ran.
      if (roleName === "Doctor") {
        await transaction("doctor_profiles").insert({
          doctor_id: roleProfile.doc_id,
        });
      }
    }

    await transaction("otp_master").insert({
      user_id: user.id,
      email: user.email,
      ...otpData,
    });

    return user;
  });
};

const createOtpForUser = async ({
  userId,
  email,
  purpose,
  otpHash,
  expiresAt,
  resendCooldownMs,
}) => {
  return db.transaction(async (transaction) => {
    const user = await transaction("users")
      .select("id")
      .where({ id: userId, is_deleted: false })
      .forUpdate()
      .first();

    if (!user) {
      return { limited: true };
    }

    const latestOtp = await transaction("otp_master")
      .select("created_at")
      .where({ user_id: userId, purpose })
      .orderBy("created_at", "desc")
      .forUpdate()
      .first();

    if (
      latestOtp &&
      resendCooldownMs > 0 &&
      Date.now() - new Date(latestOtp.created_at).getTime() < resendCooldownMs
    ) {
      return { limited: true };
    }

    await transaction("otp_master")
      .where({ user_id: userId, purpose, is_used: false })
      .update({ is_used: true, updated_at: transaction.fn.now() });

    await transaction("otp_master").insert({
      user_id: userId,
      email,
      otp_hash: otpHash,
      purpose,
      expires_at: expiresAt,
    });

    return { limited: false };
  });
};

const findLatestOtpByUserAndPurpose = async (userId, purpose) => {
  return db("otp_master")
    .select("id", "otp_hash", "expires_at", "attempt_count", "is_used")
    .where({ user_id: userId, purpose })
    .orderBy("created_at", "desc")
    .first();
};

const incrementOtpAttempt = async (otpId, maxAttempts) => {
  const updated = await db("otp_master")
    .where({ id: otpId, is_used: false })
    .where("attempt_count", "<", maxAttempts)
    .increment("attempt_count", 1)
    .returning("id");

  return updated.length > 0;
};

const consumeOtpAndVerifyEmail = async ({ otpId, userId, maxAttempts }) => {
  return db.transaction(async (transaction) => {
    const user = await transaction("users")
      .select("id")
      .where({ id: userId, is_deleted: false })
      .first();

    if (!user) {
      return false;
    }

    const consumed = await transaction("otp_master")
      .where({ id: otpId, user_id: userId, is_used: false })
      .where("expires_at", ">", transaction.fn.now())
      .where("attempt_count", "<", maxAttempts)
      .update({ is_used: true, updated_at: transaction.fn.now() })
      .returning("id");

    if (consumed.length === 0) {
      return false;
    }

    await transaction("users")
      .where({ id: userId, is_deleted: false })
      .update({
        is_email_verified: true,
        is_verified: true,
        updated_at: transaction.fn.now(),
      });

    return true;
  });
};

const completePasswordReset = async ({
  otpId,
  userId,
  passwordHash,
  maxAttempts,
}) => {
  return db.transaction(async (transaction) => {
    const user = await transaction("users")
      .select("id", "token_version")
      .where({ id: userId, is_deleted: false })
      .forUpdate()
      .first();

    if (
      !user ||
      !Number.isSafeInteger(user.token_version) ||
      user.token_version < 0
    ) {
      return false;
    }

    const consumed = await transaction("otp_master")
      .where({ id: otpId, user_id: userId, is_used: false })
      .where("expires_at", ">", transaction.fn.now())
      .where("attempt_count", "<", maxAttempts)
      .update({ is_used: true, updated_at: transaction.fn.now() })
      .returning("id");

    if (consumed.length === 0) {
      return false;
    }

    const updatedUsers = await transaction("users")
      .where({
        id: userId,
        is_deleted: false,
        token_version: user.token_version,
      })
      .update({
        password: passwordHash,
        token_version: transaction.raw("?? + 1", ["token_version"]),
        updated_at: transaction.fn.now(),
      })
      .returning("id");

    if (updatedUsers.length !== 1) {
      throw new Error("Password reset could not update the account");
    }

    return true;
  });
};

const findUserByLoginEmail = async (email) => {
  return db("users")
    .select([
      "id",
      "first_name",
      "last_name",
      "phone",
      "email",
      "password",
      "token_version",
      "role_id",
      "is_verified",
      "is_email_verified",
      "is_2fa_enabled",
      "country",
      "state",
      "status",
      "is_deleted",
      "created_at",
      "updated_at",
    ])
    .where({ email, is_deleted: false })
    .first();
};

const findAuthenticatedUserById = async (userId) => {
  return db("users")
    .join("roles", "users.role_id", "roles.id")
    .select(
      "users.id",
      "users.email",
      "users.role_id",
      "users.token_version",
      "roles.name as role_name"
    )
    .where("users.id", userId)
    .where("users.is_deleted", false)
    .where("users.status", "active")
    .where("users.is_email_verified", true)
    .first();
};

module.exports = {
  findUserByEmail,
  findUserByPhone,
  findAllowedRegistrationRole,
  createUser,
  createUserWithOtp,
  createOtpForUser,
  findLatestOtpByUserAndPurpose,
  incrementOtpAttempt,
  consumeOtpAndVerifyEmail,
  completePasswordReset,
  findUserByLoginEmail,
  findAuthenticatedUserById,
};
