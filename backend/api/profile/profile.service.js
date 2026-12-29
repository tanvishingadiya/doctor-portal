const profileModel = require("./profile.model");
const { createServiceError, getDuplicateError } = require("../../utils/serviceHelpers");

const ROLE_ALLOWED_FIELDS = {
  admin: ["gender", "city", "avatar_url", "note"],
  patient: [
    "dob",
    "gender",
    "blood_group",
    "emergency_contact",
    "emergency_name",
    "full_address",
    "zipcode",
    "location",
    "insurance_status",
  ],
  doctor: [
    "specialties",
    "years_of_experience",
    "qualifications",
    "bio",
    "clinic_name",
    "practice_country",
    "practice_state",
    "languages_spoken",
    "consultation_fee",
    "consultation_type",
  ],
  support: ["gender", "city", "profile_image"],
};

const normalizePayload = (body = {}) => {
  const normalized = { ...body };
  if (body.firstName !== undefined && body.first_name === undefined) normalized.first_name = body.firstName;
  if (body.lastName !== undefined && body.last_name === undefined) normalized.last_name = body.lastName;
  if (body.contactNumber !== undefined && body.phone === undefined) normalized.phone = body.contactNumber;
  return normalized;
};

const pickFields = (source, keys) => {
  const out = {};
  for (const k of keys) {
    if (Object.prototype.hasOwnProperty.call(source, k) && source[k] !== undefined) {
      out[k] = source[k] === "" ? null : source[k];
    }
  }
  return out;
};

const getProfile = async (userId) => {
  const user = await profileModel.findBaseUser(userId);
  if (!user) {
    throw createServiceError("User not found", 404);
  }

  const role = String(user.role_name || "").trim().toLowerCase();
  let roleProfile = null;

  if (role === "admin") {
    roleProfile = await profileModel.findAdminProfile(userId);
  } else if (role === "doctor") {
    roleProfile = await profileModel.findDoctorProfile(userId);
  } else if (role === "patient") {
    roleProfile = await profileModel.findPatientProfile(userId);
  } else if (role === "support") {
    roleProfile = await profileModel.findSupportProfile(userId);
  }

  return {
    ...user,
    profile: roleProfile || {},
  };
};

const updateProfile = async (userId, rawBody) => {
  const user = await profileModel.findBaseUser(userId);
  if (!user) {
    throw createServiceError("User not found", 404);
  }

  const payload = normalizePayload(rawBody);
  const userUpdates = pickFields(payload, [
    "first_name",
    "last_name",
    "email",
    "phone",
    "country",
    "state",
  ]);
  if (userUpdates.email) {
    userUpdates.email = String(userUpdates.email).trim().toLowerCase();
  }

  const role = String(user.role_name || "").trim().toLowerCase();
  const roleUpdates = pickFields(payload, ROLE_ALLOWED_FIELDS[role] || []);

  if (Object.keys(userUpdates).length === 0 && Object.keys(roleUpdates).length === 0) {
    throw createServiceError("No valid profile fields provided for update", 400);
  }

  try {
    await profileModel.updateUserAndRoleProfile(userId, role, user.role_id, {
      userUpdates,
      roleUpdates,
    });
    return getProfile(userId);
  } catch (error) {
    const duplicate = getDuplicateError(error);
    if (duplicate) throw duplicate;
    throw error;
  }
};

module.exports = {
  getProfile,
  updateProfile,
};
