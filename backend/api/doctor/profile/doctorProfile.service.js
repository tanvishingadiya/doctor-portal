const bcrypt = require("bcrypt");
const path = require("path");
const model = require("./doctorProfile.model");
const {
  validatePersonal,
  validateProfessional,
  validateRegistration,
} = require("./doctorProfile.validator");
const jwtService = require("../../../services/jwt.service");
const {
  resolveStorageKey,
  unlinkStorageKey,
  verifyFileSignature,
} = require("./doctorProfile.upload");

const DOCUMENT_TYPE_MAP = {
  medicalLicense: "medical_license",
  specialtyCertifications: "specialty_certifications",
  governmentId: "government_id",
  renewalDocuments: "renewal_documents",
};

const DOCUMENT_TYPE_LABELS = Object.fromEntries(
  Object.entries(DOCUMENT_TYPE_MAP).map(([label, value]) => [value, label])
);

const httpError = (status, message) => {
  const error = new Error(message);
  error.status = status;
  return error;
};

const getProfile = async (userId) => {
  // Older registrations may have a doctor row but no doctor_profiles row.
  // Repair that safely on read so their profile can still load.
  const row = await model.ensureProfileByUserId(userId);
  if (!row) throw httpError(404, "Doctor profile not found.");

  return {
    profile: {
      firstName: row.firstName,
      lastName: row.lastName,
      email: row.email,
      mobile: row.mobile,
      address: row.address || "",
      country: row.country || "",
      state: row.state || "",
      photoUrl: row.profilePhotoStorageKey
        ? "/api/doctor/profile/photo"
        : null,
    },
    professional: {
      specialties: row.specialties || [],
      yearsOfExperience: row.yearsOfExperience ?? "",
      qualifications: row.qualifications || "",
      medicalRegistrationNumber: row.medicalRegistrationNumber || "",
      clinicName: row.clinicName || "",
      languages: row.languages || [],
      consultationFees:
        row.consultationFees === null
          ? ""
          : Number(row.consultationFees),
      bio: row.bio || "",
    },
    security: {
      twoFactorEnabled: Boolean(row.twoFactorEnabled),
      twoFactorMethod: row.twoFactorMethod || null,
    },
  };
};

const updatePersonal = async (userId, body) => {
  const current = await model.findProfileByUserId(userId);
  if (!current) throw httpError(404, "Doctor profile not found.");

  if (
    body.email !== undefined &&
    String(body.email).trim().toLowerCase() !== current.email.toLowerCase()
  ) {
    throw httpError(400, "Email address is read-only in the doctor profile.");
  }

  try {
    return await model.updatePersonal(userId, validatePersonal(body));
  } catch (error) {
    if (error.code === "23505") {
      throw httpError(409, "That phone number is already registered.");
    }
    throw error;
  }
};

const updateProfessional = async (userId, body) => {
  const values = validateProfessional(body);

  try {
    return await model.updateProfessional(userId, values);
  } catch (error) {
    if (error.code === "23505") {
      throw httpError(409, "That medical registration number is already in use.");
    }
    throw error;
  }
};

const saveRegistrationDetails = async (userId, body) => {
  try {
    await model.ensureProfileByUserId(userId);
    const result = await model.updateRegistrationDetails(
      userId,
      validateRegistration(body)
    );
    if (!result) throw httpError(404, "Doctor profile not found.");
    return result;
  } catch (error) {
    if (error.code === "23505") {
      throw httpError(409, "That medical registration number is already in use.");
    }
    throw error;
  }
};

const safeName = (fileName) =>
  path
    .basename(String(fileName || "document"))
    .replace(/[\x00-\x1f\x7f]/g, "")
    .slice(0, 255) || "document";

const uploadDocument = async (userId, documentType, file) => {
  const storedDocumentType = DOCUMENT_TYPE_MAP[documentType];

  if (!storedDocumentType) {
    throw httpError(400, "Unsupported document type.");
  }
  if (!file) throw httpError(400, "Choose a document to upload.");

  const doctor = await model.findProfileByUserId(userId);
  if (!doctor) {
    await unlinkStorageKey(file.filename);
    throw httpError(404, "Doctor profile not found.");
  }

  try {
    await verifyFileSignature(file);

    return await model.createDocument({
      doctor_id: doctor.doctorId,
      document_type: storedDocumentType,
      original_name: safeName(file.originalname),
      storage_key: file.filename,
      mime_type: file.mimetype,
      size_bytes: file.size,
      verification_status: "pending",
    });
  } catch (error) {
    await unlinkStorageKey(file.filename);
    throw error;
  }
};

const listDocuments = async (userId) => {
  const doctor = await model.findProfileByUserId(userId);
  if (!doctor) throw httpError(404, "Doctor profile not found.");

  const documents = await model.listDocuments(doctor.doctorId);

  return documents.map((document) => ({
    ...document,
    documentType:
      DOCUMENT_TYPE_LABELS[document.documentType] || document.documentType,
  }));
};

const getDocument = async (userId, documentId) => {
  const doctor = await model.findProfileByUserId(userId);
  if (!doctor) throw httpError(404, "Doctor profile not found.");

  const document = await model.findDocument(doctor.doctorId, documentId);
  if (!document) throw httpError(404, "Document not found.");

  return {
    ...document,
    filePath: resolveStorageKey(document.storage_key),
  };
};

const deleteDocument = async (userId, documentId) => {
  const doctor = await model.findProfileByUserId(userId);
  if (!doctor) throw httpError(404, "Doctor profile not found.");

  const document = await model.deleteDocument(doctor.doctorId, documentId);
  if (!document) throw httpError(404, "Document not found.");

  await unlinkStorageKey(document.storage_key);
};

const uploadPhoto = async (userId, file) => {
  if (!file) throw httpError(400, "Choose a profile photo to upload.");

  const current = await model.findProfileByUserId(userId);
  if (!current) {
    await unlinkStorageKey(file.filename);
    throw httpError(404, "Doctor profile not found.");
  }

  try {
    await verifyFileSignature(file);

    const updated = await model.updatePhotoStorageKey(userId, file.filename);
    if (!updated) throw httpError(404, "Doctor profile not found.");
  } catch (error) {
    await unlinkStorageKey(file.filename);
    throw error;
  }

  if (current.profilePhotoStorageKey) {
    await unlinkStorageKey(current.profilePhotoStorageKey);
  }

  return { photoUrl: "/api/doctor/profile/photo" };
};

const getPhoto = async (userId) => {
  const profile = await model.findProfileByUserId(userId);
  if (!profile?.profilePhotoStorageKey) {
    throw httpError(404, "Profile photo not found.");
  }

  return {
    filePath: resolveStorageKey(profile.profilePhotoStorageKey),
    fileName: "doctor-profile-photo",
  };
};

const changePassword = async (userId, body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw httpError(400, "Request body must be an object.");
  }

  const { currentPassword, newPassword, confirmPassword } = body;

  if (typeof currentPassword !== "string" || !currentPassword) {
    throw httpError(400, "Current password is required.");
  }

  if (
    typeof newPassword !== "string" ||
    newPassword.length < 8 ||
    Buffer.byteLength(newPassword, "utf8") > 72
  ) {
    throw httpError(
      400,
      "New password must be at least 8 characters and no more than 72 bytes."
    );
  }

  if (newPassword !== confirmPassword) {
    throw httpError(400, "New password and confirmation do not match.");
  }

  if (typeof body.logoutOtherDevices !== "boolean") {
    throw httpError(400, "Choose whether to log out other devices.");
  }

  const current = await model.findPasswordState(userId);
  if (!current || !(await bcrypt.compare(currentPassword, current.password))) {
    // The signed-in session is valid; only the submitted current password is wrong.
    // Use 400 so the frontend's global 401 handler does not clear the session.
    throw httpError(400, "Current password is incorrect.");
  }

  if (await bcrypt.compare(newPassword, current.password)) {
    throw httpError(400, "Choose a password different from your current password.");
  }

  const hash = await bcrypt.hash(newPassword, 12);
  const tokenVersion = await model.changePassword(
    userId,
    current.password,
    hash,
    body.logoutOtherDevices
  );

  if (tokenVersion === null) {
    throw httpError(409, "Your password changed during this request. Please try again.");
  }

  return {
    loggedOutOtherDevices: body.logoutOtherDevices,
    token: body.logoutOtherDevices
      ? jwtService.signAccessToken(userId, tokenVersion)
      : undefined,
  };
};

const updateTwoFactor = async (userId, body) => {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw httpError(400, "Request body must be an object.");
  }

  if (body.enabled === false) {
    await model.setTwoFactor(userId, false);
    return { enabled: false, method: null };
  }

  if (body.enabled === true) {
    if (!["sms", "whatsapp"].includes(body.method)) {
      throw httpError(400, "Choose SMS or WhatsApp for two-factor authentication.");
    }
    throw httpError(503, "SMS and WhatsApp code delivery is not configured yet.");
  }

  throw httpError(400, "The enabled field must be true or false.");
};

module.exports = {
  getProfile,
  updatePersonal,
  updateProfessional,
  saveRegistrationDetails,
  uploadDocument,
  listDocuments,
  getDocument,
  deleteDocument,
  uploadPhoto,
  getPhoto,
  changePassword,
  updateTwoFactor,
};
