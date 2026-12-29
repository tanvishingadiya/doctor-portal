const db = require("../../../knex_db/db");
const { applyExpiringSoonFilter } = require("../../../utils/licenseExpiry");

const PROVIDER_SELECT_COLUMNS = [
  "doctor.doc_id",
  "doctor.user_id",
  "users.first_name",
  "users.last_name",
  "users.email",
  "users.phone",
  "users.country",
  "users.state",
  "users.status",
  "users.is_verified",
  "users.is_email_verified",
  "users.created_at",
  "users.updated_at",
  "doctor.license_number",
  "doctor.license_type",
  "doctor.verification_status",
  "doctor.medical_registration_number",
  "doctor.issuing_authority",
  "doctor.license_country",
  "doctor.license_state",
  "doctor.license_issue_date",
  "doctor.license_start_date",
  "doctor.license_expiry_date",
  "doctor.specialties",
  "doctor.years_of_experience",
  "doctor.qualifications",
  "doctor.bio",
  "doctor.clinic_name",
  "doctor.practice_country",
  "doctor.practice_state",
  "doctor.languages_spoken",
  "doctor.consultation_fee",
  "doctor.consultation_type",
  "doctor.medical_license_document",
  db.raw(`(
    SELECT pd.created_at
    FROM provider_documents AS pd
    WHERE pd.doc_id = doctor.doc_id
      AND pd.document_type = 'medical_license'
      AND pd.file_path = doctor.medical_license_document
    ORDER BY pd.created_at DESC, pd.id DESC
    LIMIT 1
  ) AS medical_license_document_submitted_at`),
  "doctor.qualification_certificates",
  "doctor.government_id",
  "doctor.rejection_reason",
  "doctor.created_at as profile_created_at",
  "doctor.updated_at as profile_updated_at",
];

const baseProviderQuery = (knexInstance = db) =>
  knexInstance("doctor")
    .innerJoin("users", "doctor.user_id", "users.id")
    .where("users.is_deleted", false);

const applyProviderFilters = (query, { status, search }) => {
  if (status) {
    const normalized = String(status).trim().toLowerCase();
    if (normalized === "approved") {
      query.where("doctor.verification_status", "verified");
    } else if (normalized === "active") {
      query.where("users.status", "active");
    } else if (normalized === "expiring") {
      applyExpiringSoonFilter(query, "doctor.license_expiry_date");
    } else if (["pending", "rejected"].includes(normalized)) {
      query.where("doctor.verification_status", normalized);
    } else if (["suspended", "inactive"].includes(normalized)) {
      query.where("users.status", normalized);
    }
  }

  if (search && String(search).trim()) {
    const pattern = `%${String(search).trim()}%`;
    query.andWhere((qb) => {
      qb.whereILike("users.first_name", pattern)
        .orWhereILike("users.last_name", pattern)
        .orWhereRaw("CONCAT(users.first_name, ' ', users.last_name) ILIKE ?", [pattern])
        .orWhereILike("users.email", pattern)
        .orWhereILike("users.phone", pattern)
        .orWhereILike("doctor.specialties", pattern)
        .orWhereILike("doctor.license_number", pattern);
    });
  }

  return query;
};

const listProviders = async ({ status, search, limit, offset }) => {
  const dataQuery = applyProviderFilters(
    baseProviderQuery().select(PROVIDER_SELECT_COLUMNS),
    { status, search }
  )
    .orderBy("doctor.created_at", "desc")
    .limit(limit)
    .offset(offset);

  const countQuery = applyProviderFilters(
    baseProviderQuery().count("doctor.doc_id as total"),
    { status, search }
  ).first();

  const [rows, countResult] = await Promise.all([dataQuery, countQuery]);
  return {
    rows,
    total: Number(countResult?.total || 0),
  };
};

const findProviderByDocId = async (docId, knexInstance = db) => {
  return baseProviderQuery(knexInstance)
    .select(PROVIDER_SELECT_COLUMNS)
    .where("doctor.doc_id", docId)
    .first();
};

const findDoctorRole = async (knexInstance = db) => {
  return knexInstance("roles")
    .select("id", "name")
    .whereRaw("LOWER(name) = 'doctor'")
    .first();
};

const insertProviderDocuments = async (trx, docId, documentRecords = []) => {
  if (documentRecords.length === 0) return;

  await trx("provider_documents").insert(
    documentRecords.map((document) => ({
      doc_id: docId,
      document_type: document.document_type,
      file_path: document.file_path,
      created_at: trx.fn.now(),
      updated_at: trx.fn.now(),
    }))
  );
};

const createProvider = async ({ userData, doctorData, documentRecords = [] }) => {
  return db.transaction(async (trx) => {
    const [user] = await trx("users").insert(userData).returning("id");
    const [doctor] = await trx("doctor")
      .insert({
        user_id: user.id,
        ...doctorData,
      })
      .returning("doc_id");

    await insertProviderDocuments(trx, doctor.doc_id, documentRecords);
    return findProviderByDocId(doctor.doc_id, trx);
  });
};

const updateProvider = async (docId, userId, { userData, doctorData, documentRecords = [] }) => {
  return db.transaction(async (trx) => {
    if (Object.keys(userData).length > 0) {
      await trx("users")
        .where({ id: userId, is_deleted: false })
        .update({ ...userData, updated_at: trx.fn.now() });
    }

    if (Object.keys(doctorData).length > 0) {
      await trx("doctor")
        .where({ doc_id: docId })
        .update({ ...doctorData, updated_at: trx.fn.now() });
    }

    await insertProviderDocuments(trx, docId, documentRecords);
    return findProviderByDocId(docId, trx);
  });
};

const updateProviderStatus = async (
  docId,
  userId,
  { userUpdates, doctorUpdates, auditEvent, writeAuditEvent }
) => {
  return db.transaction(async (trx) => {
    // Lock in the same user-then-doctor order used by provider profile updates.
    const lockedUser = await trx("users")
      .select("id", "status", "is_verified")
      .where({ id: userId, is_deleted: false })
      .forUpdate()
      .first();
    if (!lockedUser) return null;

    const lockedDoctor = await trx("doctor")
      .select("doc_id", "user_id", "verification_status", "rejection_reason")
      .where({ doc_id: docId, user_id: userId })
      .forUpdate()
      .first();
    if (!lockedDoctor) return null;

    const previous = {
      accountStatus: lockedUser.status,
      isVerified: lockedUser.is_verified,
      verificationStatus: lockedDoctor.verification_status,
      rejectionReason: lockedDoctor.rejection_reason,
    };

    await trx("users")
      .where({ id: userId, is_deleted: false })
      .update({ ...userUpdates, updated_at: trx.fn.now() });

    if (doctorUpdates && Object.keys(doctorUpdates).length > 0) {
      await trx("doctor")
        .where({ doc_id: docId })
        .update({ ...doctorUpdates, updated_at: trx.fn.now() });
    }

    const provider = await findProviderByDocId(docId, trx);
    if (typeof writeAuditEvent === "function") {
      await writeAuditEvent(trx, {
        ...auditEvent,
        docId,
        userId,
        previous,
        updated: {
          accountStatus: provider?.status ?? userUpdates.status ?? lockedUser.status,
          isVerified: provider?.is_verified ?? userUpdates.is_verified ?? lockedUser.is_verified,
          verificationStatus:
            provider?.verification_status ??
            doctorUpdates?.verification_status ??
            lockedDoctor.verification_status,
          rejectionReason:
            provider?.rejection_reason ??
            (Object.prototype.hasOwnProperty.call(doctorUpdates || {}, "rejection_reason")
              ? doctorUpdates.rejection_reason
              : lockedDoctor.rejection_reason),
        },
      });
    }

    return provider;
  });
};

const softDeleteProvider = async (userId) => {
  return db("users")
    .where({ id: userId, is_deleted: false })
    .update({
      is_deleted: true,
      deleted_at: db.fn.now(),
      status: "inactive",
      updated_at: db.fn.now(),
    });
};

module.exports = {
  listProviders,
  findProviderByDocId,
  findDoctorRole,
  createProvider,
  updateProvider,
  updateProviderStatus,
  softDeleteProvider,
};
