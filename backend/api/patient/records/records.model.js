// -------------------------------------------------------- All Imports -------------------------------------------------------- //
const db = require("../../../knex_db/db");


// -------------------------------------------------------- Patient Profile -------------------------------------------------------- //

// Find the patient profile using the authenticated user ID.
const findPatientByUserId = (user_id) => {

  return db("patient")
    .where({ user_id })
    .first("patient_id", "user_id");

};


// -------------------------------------------------------- Records Table Configuration -------------------------------------------------------- //

// Define the tables and response fields used by the Records module.
const configs = {

  consultations: {

    table: "consultations",
    id: "consultation_id",
    date: "consultation_date",
    doctor: true,

    fields: [
      "consultation_id",
      "patient_id",
      "doc_id",
      "consultation_date",
      "description",
      "status",
      "created_at",
      "updated_at"
    ]

  },

  prescriptions: {

    table: "prescriptions",
    id: "prescription_id",
    date: "prescription_date",
    doctor: true,

    fields: [
      "prescription_id",
      "patient_id",
      "doc_id",
      "prescription_date",
      "expiry_date",
      "notes",
      "status",
      "created_at",
      "updated_at"
    ]

  },

  labOrders: {

    table: "lab_orders",
    id: "lab_order_id",
    date: "order_date",
    doctor: true,

    fields: [
      "lab_order_id",
      "patient_id",
      "doc_id",
      "test_name",
      "lab_name",
      "order_date",
      "sample_type",
      "sample_scheduled_at",
      "instructions",
      "status",
      "rescheduled_at",
      "reschedule_reason",
      "created_at",
      "updated_at"
    ]

  },

  reports: {

    table: "medical_reports",
    id: "report_id",
    date: "uploaded_at",

    fields: [
      "report_id",
      "patient_id",
      "title",
      "report_type",
      "report_date",
      "record_type",
      "provider",
      "notes",
      "original_filename",
      "mime_type",
      "file_size",
      "status",
      "uploaded_at",
      "created_at",
      "updated_at"
    ]

  },

  payments: {

    table: "payments",
    id: "payment_id",
    date: "payment_date",

    fields: [
      "payment_id",
      "patient_id",
      "payment_date",
      "amount",
      "currency",
      "method",
      "invoice_number",
      "status",
      "created_at",
      "updated_at"
    ]

  },

  medicalHistory: {

    table: "medical_history",
    id: "history_id",
    date: "record_date",

    fields: [
      "history_id",
      "patient_id",
      "category",
      "description",
      "record_date",
      "amount",
      "method",
      "additional_amount",
      "notes",
      "created_at",
      "updated_at"
    ]

  },

  attachments: {

    table: "medical_history_attachments",
    id: "attachment_id",
    date: "uploaded_at",

    fields: [
      "attachment_id",
      "patient_id",
      "title",
      "description",
      "original_filename",
      "mime_type",
      "file_size",
      "uploaded_at",
      "created_at",
      "updated_at"
    ]

  }

};


// -------------------------------------------------------- Common Query -------------------------------------------------------- //

// Create a common query for active records belonging to the patient.
const query = (kind, patient_id) => {

  const config = configs[kind];

  const result = db(`${config.table} as r`)
    .where("r.patient_id", patient_id)
    .where("r.is_deleted", false);

  // Join the doctor and users tables for doctor information.
  if (config.doctor) {

    result
      .join(
        "doctor as d",
        "r.doc_id",
        "d.doc_id"
      )
      .join(
        "users as u",
        "d.user_id",
        "u.id"
      );

  }

  return result;

};


// -------------------------------------------------------- Select Required Fields -------------------------------------------------------- //

// Select only the required fields for the API response.
const selectFields = (result, kind) => {

  const config = configs[kind];

  result.select(
    config.fields.map((field) => `r.${field}`)
  );

  // Include the doctor's first and last name when required.
  if (config.doctor) {

    result.select(
      "u.first_name as doctor_first_name",
      "u.last_name as doctor_last_name"
    );

  }

  return result;

};


// -------------------------------------------------------- Records List with Pagination -------------------------------------------------------- //

// Get the patient's records with pagination and category filtering.
const list = async (
  kind,
  patient_id,
  {
    page = 1,
    limit = 10,
    category
  } = {}
) => {

  const config = configs[kind];

  const result = query(kind, patient_id);

  // Filter medical history records by category.
  if (kind === "medicalHistory" && category) {

    result.where("r.category", category);

  }

  // Calculate the pagination offset.
  const offset = (page - 1) * limit;

  // Fetch records and their total count.
  const [records, count] = await Promise.all([

    selectFields(result.clone(), kind)

      .orderByRaw("?? DESC NULLS LAST", [
        `r.${config.date}`
      ])

      .orderBy(`r.${config.id}`, "desc")

      .limit(limit)

      .offset(offset),

    result.clone()

      .count(`r.${config.id} as total`)

      .first()

  ]);

  return {

    records,

    total: Number(count.total),

    page,

    limit,

    totalPages: Math.ceil(
      Number(count.total) / limit
    )

  };

};


// -------------------------------------------------------- Single Record Details -------------------------------------------------------- //

// Get the details of a record belonging to the authenticated patient.
const detail = (kind, patient_id, id) => {

  return selectFields(
    query(kind, patient_id),
    kind
  )
    .where(`r.${configs[kind].id}`, id)
    .first();

};


// -------------------------------------------------------- Prescription Medicines -------------------------------------------------------- //

// Get medicine details for the patient's prescriptions.
const getPrescriptionItems = async (
  patient_id,
  ids
) => {

  // Return an empty list when no prescription IDs are provided.
  if (!ids.length) {

    return [];

  }

  return db("prescription_items as i")

    .join(
      "prescriptions as p",
      "i.prescription_id",
      "p.prescription_id"
    )

    .where("p.patient_id", patient_id)

    .where("p.is_deleted", false)

    .whereIn("i.prescription_id", ids)

    .select("i.*")

    .orderBy("i.item_id");

};


// -------------------------------------------------------- Lab Order Tracking -------------------------------------------------------- //

// Get the tracking stages of a patient's lab order.
const getTracking = (patient_id, id) => {

  return db("lab_order_tracking as t")

    .join(
      "lab_orders as l",
      "t.lab_order_id",
      "l.lab_order_id"
    )

    .where("l.patient_id", patient_id)

    .where("l.is_deleted", false)

    .where("t.lab_order_id", id)

    .select("t.*")

    .orderBy("t.stage_order", "asc");

};


// -------------------------------------------------------- Lab Order Rescheduling -------------------------------------------------------- //

// Reschedule an eligible lab order using a database transaction.
const rescheduleLabOrder = async (
  patient_id,
  id,
  scheduledAt,
  reason
) => {

  return db.transaction(async (trx) => {

    // Lock the patient's lab order during the transaction.
    const order = await trx("lab_orders")

      .where({
        lab_order_id: id,
        patient_id,
        is_deleted: false
      })

      .forUpdate()

      .first();

    // Check whether the lab order exists.
    if (!order) {

      return {
        result: "NOT_FOUND"
      };

    }

    // Define the statuses eligible for rescheduling.
    const allowedStatuses = [
      "pending",
      "scheduled",
      "ordered",
      "upcoming",
      "in progress"
    ];

    // Prevent rescheduling for unsupported order statuses.
    if (
      !allowedStatuses.includes(
        order.status.toLowerCase().trim()
      )
    ) {

      return {
        result: "NOT_ALLOWED"
      };

    }

    // Lock the related tracking stages.
    const tracking = await trx("lab_order_tracking")

      .where("lab_order_id", id)

      .forUpdate();

    // Check whether sample collection has already started.
    const collectionStarted = tracking.some(

      (stage) =>

        stage.stage_order >= 3 &&

        (
          stage.event_at !== null ||

          ["In Progress", "Completed", "Cancelled"]
            .includes(stage.status)
        )

    );

    // Prevent rescheduling after sample collection begins.
    if (collectionStarted) {

      return {
        result: "NOT_ALLOWED"
      };

    }

    // Check whether the required tracking stages exist.
    const hasScheduledStage = tracking.some(
      (stage) => stage.stage_order === 2
    );

    const hasCollectionStage = tracking.some(
      (stage) => stage.stage_order === 3
    );

    if (!hasScheduledStage || !hasCollectionStage) {

      return {
        result: "TRACKING_MISSING"
      };

    }

    // Update the lab order schedule.
    const [updatedOrder] = await trx("lab_orders")

      .where({
        lab_order_id: id,
        patient_id,
        is_deleted: false
      })

      .update({

        sample_scheduled_at: scheduledAt,

        rescheduled_at: trx.fn.now(),

        reschedule_reason: reason || null,

        updated_at: trx.fn.now()

      })

      .returning("*");

    // Update the estimated sample collection dates.
    await trx("lab_order_tracking")

      .where("lab_order_id", id)

      .whereIn("stage_order", [2, 3])

      .update({

        estimated_at: scheduledAt,

        updated_at: trx.fn.now()

      });

    // Clear outdated estimates for future tracking stages.
    await trx("lab_order_tracking")

      .where("lab_order_id", id)

      .where("stage_order", ">", 3)

      .where("status", "Pending")

      .update({

        estimated_at: null,

        updated_at: trx.fn.now()

      });

    return {

      result: "SUCCESS",

      data: updatedOrder

    };

  });

};


// -------------------------------------------------------- Supported Record Documents -------------------------------------------------------- //

// Define the record types that contain downloadable documents.
const documentKinds = [
  "consultations",
  "prescriptions",
  "labOrders",
  "payments"
];


// -------------------------------------------------------- Consultation, Prescription, Lab and Invoice Documents -------------------------------------------------------- //

// Get the encrypted file reference for a patient's record document.
const getDocument = (
  kind,
  patient_id,
  id
) => {

  // Validate the requested document category.
  if (!documentKinds.includes(kind)) {

    throw new Error(
      "Invalid records document category."
    );

  }

  const config = configs[kind];

  return query(kind, patient_id)

    .join(
      "records_documents as f",
      `r.${config.id}`,
      `f.${config.id}`
    )

    .where(`r.${config.id}`, id)

    // Exclude soft-deleted documents.
    .where("f.is_deleted", false)

    .select(

      "f.original_filename",

      "f.mime_type",

      "f.file_size",

      "f.file_key"

    )

    .first();

};


// -------------------------------------------------------- Upload Medical Report -------------------------------------------------------- //

// Save the medical report metadata and encrypted local file reference.
const addReport = async (
  patient_id,
  data
) => {

  const [record] = await db("medical_reports")

    .insert({

      patient_id,

      title: data.title,

      report_type: data.report_type,

      report_date: data.report_date || null,

      record_type:
        data.record_type || "General Record",

      provider: data.provider || null,

      notes: data.notes || null,

      original_filename: data.original_filename,

      mime_type: data.mime_type,

      file_size: data.file_size,

      file_key: data.file_key,

      status: "Review Required"

    })

    .returning(configs.reports.fields);

  return record;

};


// -------------------------------------------------------- Report Preview and Download -------------------------------------------------------- //

// Get the encrypted file reference for a patient's medical report.
const getReportFile = (
  patient_id,
  id
) => {

  return query("reports", patient_id)

    .where("r.report_id", id)

    .first(

      "r.original_filename",

      "r.mime_type",

      "r.file_size",

      "r.file_key"

    );

};


// -------------------------------------------------------- Delete Medical Report -------------------------------------------------------- //

// Soft delete a patient's medical report without removing the stored file.
const deleteReport = async (
  patient_id,
  id,
  user_id
) => {

  const affected = await db("medical_reports")

    .where({
      report_id: id,
      patient_id,
      is_deleted: false
    })

    .update({

      is_deleted: true,

      deleted_at: db.fn.now(),

      deleted_by: user_id,

      updated_at: db.fn.now()

    });

  return affected > 0;

};


// -------------------------------------------------------- Upload Medical History Attachment -------------------------------------------------------- //

// Save the attachment metadata and encrypted local file reference.
const addAttachment = async (
  patient_id,
  data
) => {

  const [attachment] = await db(
    "medical_history_attachments"
  )

    .insert({

      patient_id,

      title: data.title,

      description: data.description || null,

      original_filename: data.original_filename,

      mime_type: data.mime_type,

      file_size: data.file_size,

      file_key: data.file_key

    })

    .returning(configs.attachments.fields);

  return attachment;

};


// -------------------------------------------------------- Attachment Preview and Download -------------------------------------------------------- //

// Get the encrypted file reference for a patient's history attachment.
const getAttachmentFile = (
  patient_id,
  id
) => {

  return query("attachments", patient_id)

    .where("r.attachment_id", id)

    .first(

      "r.original_filename",

      "r.mime_type",

      "r.file_size",

      "r.file_key"

    );

};


// -------------------------------------------------------- Delete Medical History Attachment -------------------------------------------------------- //

// Soft delete a history attachment without removing the encrypted file.
const deleteAttachment = async (
  patient_id,
  id,
  user_id
) => {

  const affected = await db(
    "medical_history_attachments"
  )

    .where({
      attachment_id: id,
      patient_id,
      is_deleted: false
    })

    .update({

      is_deleted: true,

      deleted_at: db.fn.now(),

      deleted_by: user_id,

      updated_at: db.fn.now()

    });

  return affected > 0;

};


// -------------------------------------------------------- Records Dashboard Summary -------------------------------------------------------- //

// Get the patient's records dashboard summary.
const summary = async (patient_id) => {

  const [

    consultations,

    prescriptions,

    reports,

    payments

  ] = await Promise.all([

    // Get consultation count and the latest visit.
    query("consultations", patient_id)

      .count("r.consultation_id as total")

      .max("r.consultation_date as latest")

      .first(),


    // Get active and non-expired prescriptions.
    query("prescriptions", patient_id)

      .whereRaw(
        "LOWER(r.status) = ?",
        ["active"]
      )

      .andWhere(function () {

        this.whereNull("r.expiry_date")

          .orWhere(
            "r.expiry_date",
            ">=",
            db.raw("CURRENT_DATE")
          );

      })

      .count("r.prescription_id as total")

      .max("r.updated_at as latest")

      .first(),


    // Get active medical reports and the latest upload.
    query("reports", patient_id)

      .count("r.report_id as total")

      .max("r.uploaded_at as latest")

      .first(),


    // Get paid payment records in INR.
    query("payments", patient_id)

      .where("r.currency", "INR")

      .whereRaw(
        "LOWER(r.status) = ?",
        ["paid"]
      )

      .sum("r.amount as total")

      .max("r.payment_date as latest")

      .first()

  ]);

  return {

    consultations: {

      total: Number(consultations.total),

      last_visit: consultations.latest

    },

    prescriptions: {

      active_count: Number(prescriptions.total),

      last_updated: prescriptions.latest

    },

    reports: {

      total: Number(reports.total),

      last_uploaded: reports.latest

    },

    payments: {

      total_paid: payments.total || "0.00",

      currency: "INR",

      last_payment: payments.latest

    }

  };

};


// -------------------------------------------------------- Local Development Database Check -------------------------------------------------------- //

// Verify that file uploads are using the local test database.
const isLocalTestDatabase = async () => {

  const { rows } = await db.raw(`
    SELECT
      current_database() AS db,
      host(inet_server_addr()) AS host
  `);

  return (

    rows[0].db === "telemedicine_db" &&

    ["127.0.0.1", "::1", null]
      .includes(rows[0].host)

  );

};


// -------------------------------------------------------- All Exports -------------------------------------------------------- //

// Export Records model functions for use in the service layer.
module.exports = {

  findPatientByUserId,

  list,

  detail,

  getPrescriptionItems,

  getTracking,

  rescheduleLabOrder,

  getDocument,

  addReport,

  getReportFile,

  deleteReport,

  addAttachment,

  getAttachmentFile,

  deleteAttachment,

  summary,

  isLocalTestDatabase

};