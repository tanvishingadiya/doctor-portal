const crypto = require("crypto");
const bcrypt = require("bcrypt");
const fs = require("fs/promises");
const path = require("path");
const providersModel = require("./providers.model");
const {
  getProviderDocumentUrl,
  PROVIDER_UPLOAD_DIR,
} = require("../../../middleware/upload.middleware");
const {
  createServiceError,
  getDuplicateError,
  parsePagination,
} = require("../../../utils/serviceHelpers");

const USER_UPDATABLE_FIELDS = [
  "first_name",
  "last_name",
  "phone",
  "email",
  "country",
  "state",
];

const DOCTOR_UPDATABLE_FIELDS = [
  "license_number",
  "license_type",
  "medical_registration_number",
  "issuing_authority",
  "license_country",
  "license_state",
  "license_issue_date",
  "license_start_date",
  "license_expiry_date",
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
];

const DOCUMENT_FIELDS = [
  "medical_license_document",
  "qualification_certificates",
  "government_id",
];

const DOCUMENT_TYPE_BY_FIELD = {
  medical_license_document: "medical_license",
  qualification_certificates: "qualification_certificates",
  government_id: "government_id",
};

const pickDefinedFields = (source, allowedKeys) => {
  const result = {};
  for (const key of allowedKeys) {
    if (Object.prototype.hasOwnProperty.call(source, key) && source[key] !== undefined) {
      result[key] = source[key] === "" ? null : source[key];
    }
  }
  return result;
};

const extractDocumentUrls = (files = {}) => {
  const docs = {};
  for (const field of DOCUMENT_FIELDS) {
    const fileList = files[field];
    if (Array.isArray(fileList) && fileList.length > 0) {
      docs[field] = getProviderDocumentUrl(fileList[0].filename);
    }
  }
  return docs;
};

const buildDocumentRecords = (files = {}) =>
  Object.entries(DOCUMENT_TYPE_BY_FIELD).flatMap(([field, documentType]) => {
    const file = Array.isArray(files[field]) ? files[field][0] : null;
    if (!file) return [];
    return [{
      document_type: documentType,
      file_path: getProviderDocumentUrl(file.filename),
    }];
  });

const cleanupUploadedFiles = async (files = {}) => {
  const root = path.resolve(PROVIDER_UPLOAD_DIR);
  const uploaded = Object.values(files).flatMap((items) =>
    Array.isArray(items) ? items : []
  );

  await Promise.all(uploaded.map(async (file) => {
    if (!file?.filename) return;
    const candidate = path.resolve(root, path.basename(file.filename));
    if (!candidate.startsWith(`${root}${path.sep}`)) return;
    try {
      await fs.unlink(candidate);
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error("Unable to remove failed provider upload", {
          filename: path.basename(file.filename),
          code: error.code,
        });
      }
    }
  }));
};

const listProviders = async (query) => {
  const { page, limit, offset } = parsePagination(query);
  const { rows, total } = await providersModel.listProviders({
    status: query.status,
    search: query.search,
    limit,
    offset,
  });

  return {
    providers: rows,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit) || 1,
    },
  };
};

const getProviderById = async (docId) => {
  const provider = await providersModel.findProviderByDocId(docId);
  if (!provider) {
    throw createServiceError("Provider not found", 404);
  }
  return provider;
};

const createProvider = async (payload, files) => {
  try {
    const doctorRole = await providersModel.findDoctorRole();
    if (!doctorRole) {
      throw createServiceError("Doctor role is not configured", 500);
    }

    const rawPassword =
      payload.password && String(payload.password).trim()
        ? String(payload.password)
        : crypto.randomBytes(16).toString("hex");
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const userData = {
      first_name: String(payload.first_name).trim(),
      last_name: String(payload.last_name).trim(),
      email: String(payload.email).trim().toLowerCase(),
      phone: String(payload.phone).trim(),
      password: hashedPassword,
      role_id: doctorRole.id,
      country: payload.country || payload.practice_country || null,
      state: payload.state || payload.practice_state || null,
      status: payload.status || "active",
      // Active account access is not evidence of credential approval.
      is_verified: false,
      is_email_verified: true,
    };

    const doctorData = {
      ...pickDefinedFields(payload, DOCTOR_UPDATABLE_FIELDS),
      ...extractDocumentUrls(files),
    };

    return await providersModel.createProvider({
      userData,
      doctorData,
      documentRecords: buildDocumentRecords(files),
    });
  } catch (error) {
    await cleanupUploadedFiles(files);
    const duplicate = getDuplicateError(error);
    if (duplicate) throw duplicate;
    throw error;
  }
};

const updateProvider = async (docId, payload, files) => {
  try {
    const existing = await getProviderById(docId);

    const userData = pickDefinedFields(payload, USER_UPDATABLE_FIELDS);
    if (userData.email) {
      userData.email = String(userData.email).trim().toLowerCase();
    }

    const doctorData = {
      ...pickDefinedFields(payload, DOCTOR_UPDATABLE_FIELDS),
      ...extractDocumentUrls(files),
    };

    if (Object.keys(userData).length === 0 && Object.keys(doctorData).length === 0) {
      throw createServiceError("No valid fields provided for update", 400);
    }

    return await providersModel.updateProvider(docId, existing.user_id, {
      userData,
      doctorData,
      documentRecords: buildDocumentRecords(files),
    });
  } catch (error) {
    await cleanupUploadedFiles(files);
    const duplicate = getDuplicateError(error);
    if (duplicate) throw duplicate;
    throw error;
  }
};

const resolveProviderStatusTransition = ({ action, status, rejection_reason }) => {
  if (action && status) {
    throw createServiceError("Provide either action or status, not both", 400);
  }

  const key = String(action || status || "").trim().toLowerCase();
  if (!key) throw createServiceError("Action or status is required", 400);

  const isReject = key === "reject" || (!action && key === "rejected");
  if (isReject) {
    const reason = typeof rejection_reason === "string" ? rejection_reason.trim() : "";
    if (!reason) {
      throw createServiceError("Rejection reason is required when rejecting a provider", 400);
    }
    return {
      action: action ? "reject" : "status_rejected",
      userUpdates: { status: "rejected", is_verified: false },
      doctorUpdates: { verification_status: "rejected", rejection_reason: reason },
      credentialDecision: "rejected",
    };
  }

  if (key === "approve") {
    return {
      action: "approve",
      userUpdates: { status: "active", is_verified: true },
      doctorUpdates: { verification_status: "verified", rejection_reason: null },
      credentialDecision: "verified",
    };
  }

  const accountStatusByAction = { suspend: "suspended", reactivate: "active" };
  if (action && Object.prototype.hasOwnProperty.call(accountStatusByAction, key)) {
    return {
      action: key,
      userUpdates: { status: accountStatusByAction[key] },
      doctorUpdates: {},
    };
  }

  // Legacy direct status values now affect account access only, except rejected,
  // which remains the direct-status alias for the credential rejection decision.
  if (!action && ["active", "pending", "suspended"].includes(key)) {
    return {
      action: `status_${key}`,
      userUpdates: { status: key },
      doctorUpdates: {},
    };
  }

  throw createServiceError("Invalid provider status or action", 400);
};

const updateProviderStatus = async (
  docId,
  payload,
  { actorUserId = null, writeAuditEvent } = {}
) => {
  const transition = resolveProviderStatusTransition(payload || {});
  if (
    typeof writeAuditEvent === "function" &&
    (!Number.isSafeInteger(actorUserId) || actorUserId <= 0)
  ) {
    throw createServiceError("A trusted audit actor is required", 500);
  }
  const existing = await getProviderById(docId);
  const provider = await providersModel.updateProviderStatus(docId, existing.user_id, {
    userUpdates: transition.userUpdates,
    doctorUpdates: transition.doctorUpdates,
    auditEvent: {
      action: transition.action,
      actorUserId,
      credentialDecision: transition.credentialDecision || null,
    },
    writeAuditEvent,
  });

  if (!provider) throw createServiceError("Provider not found", 404);
  return provider;
};

const deleteProvider = async (docId) => {
  const existing = await getProviderById(docId);
  await providersModel.softDeleteProvider(existing.user_id);
  return { doc_id: existing.doc_id, user_id: existing.user_id };
};

module.exports = {
  listProviders,
  getProviderById,
  createProvider,
  updateProvider,
  updateProviderStatus,
  resolveProviderStatusTransition,
  deleteProvider,
};
