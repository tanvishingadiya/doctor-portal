// -------------------------------------------------------- All Imports -------------------------------------------------------- //
const model = require("./records.model");

const {
  storeEncryptedFile,
  readEncryptedFile,
  deleteStoredFile
} = require("./records.storage");


// -------------------------------------------------------- File Configuration -------------------------------------------------------- //

// Define the maximum original file size.
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Define the supported medical file formats.
const supportedMimeTypes = [
  "application/pdf",
  "image/jpeg",
  "image/png"
];


// -------------------------------------------------------- Common Error Handler -------------------------------------------------------- //

// Create an error with the required HTTP status code.
const createError = (message, statusCode) => {

  const error = new Error(message);

  error.statusCode = statusCode;
  error.status = statusCode;

  return error;

};


// -------------------------------------------------------- Get Authenticated Patient ID -------------------------------------------------------- //

// Find the patient ID using the authenticated user ID.
const patientId = async (user_id) => {

  const patient = await model.findPatientByUserId(user_id);

  // Check whether the patient profile exists.
  if (!patient) {

    throw createError(
      "Patient profile not found",
      403
    );

  }

  return patient.patient_id;

};


// -------------------------------------------------------- Format Doctor Details -------------------------------------------------------- //

// Format the doctor's first and last name.
const formatDoctor = (record) => {

  if (
    !Object.prototype.hasOwnProperty.call(
      record,
      "doctor_first_name"
    )
  ) {

    return record;

  }

  const {
    doctor_first_name,
    doctor_last_name,
    ...data
  } = record;

  return {

    ...data,

    doctor_name: [
      doctor_first_name,
      doctor_last_name
    ]
      .filter(Boolean)
      .join(" ")

  };

};


// -------------------------------------------------------- Remove Internal Fields -------------------------------------------------------- //

// Remove private storage and internal database fields.
const clean = (record) => {

  const {

    is_deleted,

    deleted_at,

    deleted_by,

    retention_until,

    retention_hold,

    file_data,

    file_key,

    ...data

  } = formatDoctor(record);

  return data;

};


// -------------------------------------------------------- Records Dashboard Summary -------------------------------------------------------- //

// Get the authenticated patient's records dashboard summary.
const getSummary = async (user_id) => {

  const patient_id = await patientId(user_id);

  return model.summary(patient_id);

};


// -------------------------------------------------------- Records List With Pagination -------------------------------------------------------- //

// Get the patient's records with pagination.
const getList = async (
  user_id,
  kind,
  options = {}
) => {

  const patient_id = await patientId(user_id);

  const result = await model.list(
    kind,
    patient_id,
    options
  );

  let records = result.records.map(clean);

  // Include medicine details for prescription records.
  if (kind === "prescriptions") {

    const ids = records.map(
      (record) => record.prescription_id
    );

    const items = await model.getPrescriptionItems(
      patient_id,
      ids
    );

    const grouped = new Map();

    // Group medicines by prescription ID.
    for (const item of items) {

      if (!grouped.has(item.prescription_id)) {

        grouped.set(
          item.prescription_id,
          []
        );

      }

      grouped
        .get(item.prescription_id)
        .push(item);

    }

    // Include medicines and medicine count in the response.
    records = records.map((record) => {

      const medicines =
        grouped.get(record.prescription_id) || [];

      return {

        ...record,

        medicines,

        medicine_count: medicines.length

      };

    });

  }

  return {

    records,

    total: result.total,

    page: result.page,

    limit: result.limit,

    totalPages: result.totalPages

  };

};


// -------------------------------------------------------- Single Record Details -------------------------------------------------------- //

// Get the details of a record belonging to the patient.
const getDetail = async (
  user_id,
  kind,
  id
) => {

  const patient_id = await patientId(user_id);

  const record = await model.detail(
    kind,
    patient_id,
    id
  );

  // Check whether the requested record exists.
  if (!record) {

    throw createError(
      "Record not found",
      404
    );

  }

  const data = clean(record);

  // Include medicine details for prescription records.
  if (kind === "prescriptions") {

    const medicines = await model.getPrescriptionItems(
      patient_id,
      [id]
    );

    return {

      ...data,

      medicines,

      medicine_count: medicines.length

    };

  }

  return data;

};


// -------------------------------------------------------- Lab Order Tracking -------------------------------------------------------- //

// Get the tracking progress of a patient's lab order.
const getTracking = async (
  user_id,
  id
) => {

  const patient_id = await patientId(user_id);

  const order = await model.detail(
    "labOrders",
    patient_id,
    id
  );

  // Check whether the requested lab order exists.
  if (!order) {

    throw createError(
      "Lab order not found",
      404
    );

  }

  const tracking = await model.getTracking(
    patient_id,
    id
  );

  // Format the tracking stages.
  const stages = tracking.map((stage) => ({

    ...stage,

    completed: stage.status === "Completed"

  }));

  // Find the current tracking stage.
  const currentStage =

    stages.find(
      (stage) => stage.status === "In Progress"
    ) ||

    stages.find(
      (stage) => stage.status === "Pending"
    ) ||

    null;

  // Calculate the number of completed stages.
  const completedStages = stages.filter(
    (stage) => stage.completed
  ).length;

  return {

    lab_order_id: order.lab_order_id,

    order_status: order.status,

    current_stage:
      currentStage?.stage || null,

    total_stages: stages.length,

    completed_stages: completedStages,

    progress_percentage:

      stages.length > 0

        ? Math.round(
            (completedStages / stages.length) * 100
          )

        : 0,

    stages

  };

};


// -------------------------------------------------------- Lab Order Rescheduling -------------------------------------------------------- //

// Reschedule an eligible lab order belonging to the patient.
const rescheduleLabOrder = async (
  user_id,
  id,
  data
) => {

  const patient_id = await patientId(user_id);

  const scheduledAt = new Date(
    data.sample_scheduled_at
  );

  // Validate the new sample collection date.
  if (
    !Number.isFinite(scheduledAt.getTime()) ||
    scheduledAt.getTime() <= Date.now()
  ) {

    throw createError(
      "New sample collection date must be in the future",
      400
    );

  }

  const result = await model.rescheduleLabOrder(

    patient_id,

    id,

    scheduledAt.toISOString(),

    data.reschedule_reason

  );

  // Handle the lab order rescheduling result.
  switch (result.result) {

    case "NOT_FOUND":

      throw createError(
        "Lab order not found",
        404
      );

    case "NOT_ALLOWED":

      throw createError(
        "This lab order cannot be rescheduled",
        409
      );

    case "TRACKING_MISSING":

      throw createError(
        "Required lab tracking stages are missing",
        409
      );

    case "SUCCESS":

      return {

        ...clean(result.data),

        reschedule_scope: "local",

        lab_confirmation_pending: true

      };

    default:

      throw createError(
        "Unable to reschedule lab order",
        500
      );

  }

};


// -------------------------------------------------------- Medical History -------------------------------------------------------- //

// Get the patient's medical history by category.
const getMedicalHistory = async (
  user_id,
  options = {}
) => {

  const category =
    options.category || "conditions";

  // Get attachments from the separate attachments table.
  if (category === "attachments") {

    const result = await getList(
      user_id,
      "attachments",
      options
    );

    return {

      ...result,

      category

    };

  }

  // Get clinical medical history records.
  const result = await getList(

    user_id,

    "medicalHistory",

    {

      ...options,

      category

    }

  );

  return {

    ...result,

    category

  };

};


// -------------------------------------------------------- Preview And Download Files -------------------------------------------------------- //

// Retrieve and decrypt a file belonging to the authenticated patient.
const getFile = async (
  user_id,
  kind,
  id
) => {

  const patient_id = await patientId(user_id);

  // Verify the parent record and patient ownership.
  const record = await model.detail(
    kind,
    patient_id,
    id
  );

  if (!record) {

    throw createError(
      "Record not found",
      404
    );

  }

  let file;

  let storageCategory;

  // Retrieve a medical report file reference.
  if (kind === "reports") {

    file = await model.getReportFile(
      patient_id,
      id
    );

    storageCategory = "medical_reports";

  }

  // Retrieve a medical history attachment reference.
  else if (kind === "attachments") {

    file = await model.getAttachmentFile(
      patient_id,
      id
    );

    storageCategory = "medical_history_attachments";

  }

  // Retrieve consultation, prescription, lab and invoice files.
  else {

    file = await model.getDocument(
      kind,
      patient_id,
      id
    );

    storageCategory = "records_documents";

  }

  // Check whether the encrypted file reference exists.
  if (!file || !file.file_key) {

    throw createError(
      "Document is not available",
      404
    );

  }

  // Validate the stored file MIME type.
  if (!supportedMimeTypes.includes(file.mime_type)) {

    throw createError(
      "Stored document type is invalid",
      500
    );

  }

  // Read and decrypt the encrypted local file.
  const file_data = await readEncryptedFile(

    file.file_key,

    storageCategory,

    patient_id

  );

  // Verify the original file size after decryption.
  if (
    !Buffer.isBuffer(file_data) ||
    !file_data.length ||
    file_data.length > MAX_FILE_SIZE ||
    file_data.length !== Number(file.file_size)
  ) {

    throw createError(
      "Stored document size verification failed",
      500
    );

  }

  // Return the decrypted file without exposing its storage key.
  return {

    original_filename: file.original_filename,

    mime_type: file.mime_type,

    file_size: file_data.length,

    file_data

  };

};


// -------------------------------------------------------- Local File Upload Security -------------------------------------------------------- //

// Allow medical file uploads only in the local development environment.
const checkLocalUpload = async () => {

  if (

    process.env.NODE_ENV === "production" ||

    process.env.RECORDS_LOCAL_UPLOAD !== "1" ||

    !(await model.isLocalTestDatabase())

  ) {

    throw createError(
      "Local file upload is disabled",
      503
    );

  }

};


// -------------------------------------------------------- Common File Validation -------------------------------------------------------- //

// Verify the uploaded binary data before encrypted storage.
const validateFile = (data, file) => {

  // Check whether the original file exists.
  if (!Buffer.isBuffer(file) || !file.length) {

    throw createError(
      "File is required",
      400
    );

  }

  // Validate the maximum original file size.
  if (file.length > MAX_FILE_SIZE) {

    throw createError(
      "File size cannot exceed 10 MB",
      413
    );

  }

  // Validate the supported file MIME type.
  if (!supportedMimeTypes.includes(data.mime_type)) {

    throw createError(
      "Unsupported file type",
      415
    );

  }

  // Validate the original file name.
  if (
    typeof data.original_filename !== "string" ||
    !data.original_filename.trim() ||
    data.original_filename.length > 255
  ) {

    throw createError(
      "Invalid file name",
      400
    );

  }

};


// -------------------------------------------------------- Failed Upload Cleanup -------------------------------------------------------- //

// Clean up a stored file when database insertion is definitively rejected.
const cleanupFailedUpload = async (
  error,
  fileKey,
  storageCategory
) => {

  // Check PostgreSQL error classes for rejected statements.
  const databaseCode = String(error.code || "");

  const rejectedStatement =
    /^[0-9A-Z]{5}$/.test(databaseCode) &&

    ["22", "23", "42"]
      .includes(databaseCode.slice(0, 2));

  // Preserve the file when the database commit result is uncertain.
  if (!rejectedStatement) {

    console.error(
      "Records file reconciliation required"
    );

    return;

  }

  try {

    await deleteStoredFile(
      fileKey,
      storageCategory
    );

  } catch {

    // Preserve the original database error.
    console.error(
      "Records file cleanup failed"
    );

  }

};


// -------------------------------------------------------- Common Encrypted File Storage -------------------------------------------------------- //

// Store the encrypted file and save its database metadata.
const saveEncryptedRecord = async (
  patient_id,
  data,
  file,
  storageCategory,
  insertRecord
) => {

  // Validate the uploaded file before encryption.
  validateFile(data, file);

  // Encrypt and save the original file in private local storage.
  const fileKey = await storeEncryptedFile(

    file,

    storageCategory,

    patient_id

  );

  let record;

  try {

    // Save the file reference and metadata in PostgreSQL.
    record = await insertRecord(

      patient_id,

      {

        ...data,

        file_size: file.length,

        file_key: fileKey

      }

    );

  } catch (error) {

    // Clean up the file when the database rejects the insert.
    await cleanupFailedUpload(

      error,

      fileKey,

      storageCategory

    );

    throw error;

  }

  // Remove internal fields before returning the response.
  return clean(record);

};


// -------------------------------------------------------- Upload Medical Report -------------------------------------------------------- //

// Upload a medical report using encrypted local storage.
const addReport = async (
  user_id,
  data,
  file
) => {

  const patient_id = await patientId(user_id);

  // Verify whether local uploads are enabled.
  await checkLocalUpload();

  // Prevent appointment linking until integration is available.
  if (data.record_type === "Upcoming Appointment") {

    throw createError(
      "Appointment linking is not available yet. Select General Record.",
      409
    );

  }

  // Save the medical report and its encrypted file.
  return saveEncryptedRecord(

    patient_id,

    {

      title: data.title,

      report_type: data.report_type,

      report_date: data.report_date,

      record_type: data.record_type,

      provider: data.provider,

      notes: data.notes,

      original_filename: data.original_filename,

      mime_type: data.mime_type

    },

    file,

    "medical_reports",

    model.addReport

  );

};


// -------------------------------------------------------- Delete Medical Report -------------------------------------------------------- //

// Soft delete a medical report without removing the encrypted file.
const deleteReport = async (
  user_id,
  id
) => {

  const patient_id = await patientId(user_id);

  // Store the authenticated user ID during soft deletion.
  const deleted = await model.deleteReport(

    patient_id,

    id,

    user_id

  );

  // Check whether the requested medical report exists.
  if (!deleted) {

    throw createError(
      "Medical report not found",
      404
    );

  }

  // Preserve the encrypted file according to the retention policy.
  return {

    report_id: id,

    deleted: true

  };

};


// -------------------------------------------------------- Upload Medical History Attachment -------------------------------------------------------- //

// Upload a medical history attachment using encrypted local storage.
const addAttachment = async (
  user_id,
  data,
  file
) => {

  const patient_id = await patientId(user_id);

  // Verify whether local uploads are enabled.
  await checkLocalUpload();

  // Save the attachment and its encrypted file.
  return saveEncryptedRecord(

    patient_id,

    {

      title: data.title,

      description: data.description,

      original_filename: data.original_filename,

      mime_type: data.mime_type

    },

    file,

    "medical_history_attachments",

    model.addAttachment

  );

};


// -------------------------------------------------------- Delete Medical History Attachment -------------------------------------------------------- //

// Soft delete an attachment without removing the encrypted file.
const deleteAttachment = async (
  user_id,
  id
) => {

  const patient_id = await patientId(user_id);

  // Store the authenticated user ID during soft deletion.
  const deleted = await model.deleteAttachment(

    patient_id,

    id,

    user_id

  );

  // Check whether the requested attachment exists.
  if (!deleted) {

    throw createError(
      "Attachment not found",
      404
    );

  }

  // Preserve the encrypted file according to the retention policy.
  return {

    attachment_id: id,

    deleted: true

  };

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

// Export Records service functions for use in the controller layer.
module.exports = {

  getSummary,

  getList,

  getDetail,

  getTracking,

  rescheduleLabOrder,

  getMedicalHistory,

  getFile,

  addReport,

  deleteReport,

  addAttachment,

  deleteAttachment

};