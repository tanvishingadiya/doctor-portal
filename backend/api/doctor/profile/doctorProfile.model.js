const db = require("../../../knex_db/db");

const PROFILE_COLUMNS = [
  "dp.doctor_id as doctorId",
  "dp.address as address",
  "dp.profile_photo_storage_key as profilePhotoStorageKey",
  "dp.specialties as specialties",
  "dp.years_of_experience as yearsOfExperience",
  "dp.qualifications as qualifications",
  "dp.medical_registration_number as medicalRegistrationNumber",
  "dp.clinic_name as clinicName",
  "dp.languages as languages",
  "dp.consultation_fees as consultationFees",
  "dp.bio as bio",
  "dp.two_factor_method as twoFactorMethod",
  "d.doc_id as doctorId",
  "u.id as userId",
  "u.first_name as firstName",
  "u.last_name as lastName",
  "u.email as email",
  "u.phone as mobile",
  "u.country as country",
  "u.state as state",
  "u.is_2fa_enabled as twoFactorEnabled",
];

const findProfileByUserId = (userId, query = db) =>
  query("doctor_profiles as dp")
    .join("doctor as d", "dp.doctor_id", "d.doc_id")
    .join("users as u", "d.user_id", "u.id")
    .select(PROFILE_COLUMNS)
    .where("u.id", userId)
    .where("u.is_deleted", false)
    .first();

const ensureProfileByUserId = async (userId) => {
  const doctor = await db("doctor")
    .select("doc_id")
    .where({ user_id: userId })
    .first();

  if (!doctor) return null;

  await db("doctor_profiles")
    .insert({ doctor_id: doctor.doc_id })
    .onConflict("doctor_id")
    .ignore();

  return findProfileByUserId(userId);
};

const updatePersonal = async (userId, values) =>
  db.transaction(async (trx) => {
    await trx("users")
      .where({ id: userId, is_deleted: false })
      .update({
        first_name: values.firstName,
        last_name: values.lastName,
        phone: values.mobile,
        country: values.country,
        state: values.state,
        updated_at: trx.fn.now(),
      });

    const doctor = await trx("doctor")
      .select("doc_id")
      .where({ user_id: userId })
      .first();

    if (!doctor) return null;

    await trx("doctor_profiles")
      .where({ doctor_id: doctor.doc_id })
      .update({
        address: values.address,
        updated_at: trx.fn.now(),
      });

    return findProfileByUserId(userId, trx);
  });

const updateProfessional = async (userId, values) => {
  const doctor = await db("doctor")
    .select("doc_id")
    .where({ user_id: userId })
    .first();

  if (!doctor) return null;

  await db("doctor_profiles")
    .where({ doctor_id: doctor.doc_id })
    .update({
      specialties: JSON.stringify(values.specialties),
      years_of_experience: values.yearsOfExperience,
      qualifications: values.qualifications,
      medical_registration_number: values.medicalRegistrationNumber,
      clinic_name: values.clinicName,
      languages: JSON.stringify(values.languages),
      consultation_fees: values.consultationFees,
      bio: values.bio,
      updated_at: db.fn.now(),
    });

  return findProfileByUserId(userId);
};

const updateRegistrationDetails = (userId, values) =>
  db.transaction(async (trx) => {
    const doctor = await trx("doctor")
      .select("doc_id")
      .where({ user_id: userId })
      .first();
    if (!doctor) return null;

    await trx("doctor")
      .where({ doc_id: doctor.doc_id })
      .update({
        license_number: values.licenseNumber,
        medical_registration_number: values.licenseNumber,
        issuing_authority: values.issuingAuthority,
        license_country: values.licenseCountry,
        license_state: values.licenseState,
        license_issue_date: values.licenseIssueDate,
        license_start_date: values.licenseStartDate,
        license_expiry_date: values.licenseExpiryDate,
        clinic_name: values.clinicName,
        practice_country: values.practiceCountry,
        practice_state: values.practiceState,
        languages_spoken: values.languages.join(", "),
        consultation_fee: values.consultationFee,
        consultation_type: values.consultationType,
        updated_at: trx.fn.now(),
      });

    await trx("users")
      .where({ id: userId, is_deleted: false })
      .update({ country: values.practiceCountry, state: values.practiceState, updated_at: trx.fn.now() });

    await trx("doctor_profiles")
      .where({ doctor_id: doctor.doc_id })
      .update({
        medical_registration_number: values.licenseNumber,
        clinic_name: values.clinicName,
        languages: JSON.stringify(values.languages),
        consultation_fees: values.consultationFee,
        updated_at: trx.fn.now(),
      });

    return findProfileByUserId(userId, trx);
  });

const updatePhotoStorageKey = async (userId, storageKey) => {
  const doctor = await db("doctor")
    .select("doc_id")
    .where({ user_id: userId })
    .first();

  if (!doctor) return null;

  return db("doctor_profiles")
    .where({ doctor_id: doctor.doc_id })
    .update({
      profile_photo_storage_key: storageKey,
      updated_at: db.fn.now(),
    });
};

const setTwoFactor = async (userId, enabled, method = null) => {
  const doctor = await db("doctor")
    .select("doc_id")
    .where({ user_id: userId })
    .first();

  if (!doctor) return 0;

  return db("users")
    .where({ id: userId, is_deleted: false })
    .update({
      is_2fa_enabled: enabled,
      updated_at: db.fn.now(),
    })
    .then(async (updatedUsers) => {
      if (!updatedUsers) return 0;

      await db("doctor_profiles")
        .where({ doctor_id: doctor.doc_id })
        .update({
          two_factor_method: enabled ? method : null,
          updated_at: db.fn.now(),
        });

      return updatedUsers;
    });
};

const findPasswordState = (userId, query = db) =>
  query("users")
    .select("password", "token_version")
    .where({ id: userId, is_deleted: false })
    .first();

const changePassword = async (
  userId,
  expectedCurrentHash,
  passwordHash,
  logoutOtherDevices
) =>
  db.transaction(async (trx) => {
    const user = await trx("users")
      .select("password", "token_version")
      .where({ id: userId, is_deleted: false })
      .forUpdate()
      .first();

    if (!user || user.password !== expectedCurrentHash) return null;

    const tokenVersion = logoutOtherDevices
      ? user.token_version + 1
      : user.token_version;

    await trx("users")
      .where({ id: userId, is_deleted: false })
      .update({
        password: passwordHash,
        token_version: tokenVersion,
        updated_at: trx.fn.now(),
      });

    return tokenVersion;
  });

const listDocuments = (doctorId) =>
  db("doctor_documents")
    .select(
      "id",
      "doctor_id as doctorId",
      "document_type as documentType",
      "original_name as originalName",
      "storage_key as storageKey",
      "mime_type as mimeType",
      "size_bytes as sizeBytes",
      "verification_status as verificationStatus",
      "created_at as createdAt",
      "updated_at as updatedAt"
    )
    .where({ doctor_id: doctorId })
    .orderBy("created_at", "desc");

const findDocument = (doctorId, documentId) =>
  db("doctor_documents")
    .select("id", "doctor_id", "storage_key", "original_name", "mime_type")
    .where({ doctor_id: doctorId, id: documentId })
    .first();

const createDocument = async (record) => {
  const [document] = await db("doctor_documents")
    .insert(record)
    .returning([
      "id",
      "doctor_id as doctorId",
      "document_type as documentType",
      "original_name as originalName",
      "mime_type as mimeType",
      "size_bytes as sizeBytes",
      "verification_status as verificationStatus",
      "created_at as createdAt",
    ]);

  return document;
};

const deleteDocument = async (doctorId, documentId) => {
  const [document] = await db("doctor_documents")
    .where({ doctor_id: doctorId, id: documentId })
    .delete()
    .returning(["storage_key", "original_name"]);

  return document || null;
};

module.exports = {
  findProfileByUserId,
  ensureProfileByUserId,
  updatePersonal,
  updateProfessional,
  updateRegistrationDetails,
  updatePhotoStorageKey,
  setTwoFactor,
  findPasswordState,
  changePassword,
  listDocuments,
  findDocument,
  createDocument,
  deleteDocument,
};
