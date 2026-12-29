// -------------------------------------------------------- Migration Up -------------------------------------------------------- //

// Create the medical reports table.
exports.up = async function (knex) {

  await knex.schema.createTable("medical_reports", (table) => {

    // Primary key.
    table.increments("report_id").primary();

    // Reference the patient master table.
    table.integer("patient_id")
      .notNullable()
      .references("patient_id")
      .inTable("patient")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");

    // Store the medical report details.
    table.string("title", 200)
      .notNullable();

    table.string("report_type", 50)
      .notNullable();

    table.date("report_date")
      .nullable();

    table.string("record_type", 30)
      .notNullable()
      .defaultTo("General Record");

    table.string("provider", 200)
      .nullable();

    table.text("notes")
      .nullable();


    // -------------------------------------------------------- File Details -------------------------------------------------------- //

    // Store the original file name.
    table.string("original_filename", 255)
      .notNullable();

    // Store the file MIME type.
    table.string("mime_type", 100)
      .notNullable();

    // Store the original file size in bytes.
    table.integer("file_size")
      .notNullable();

    // Store the unique reference to the encrypted local file.
    table.uuid("file_key")
      .notNullable()
      .unique();


    // -------------------------------------------------------- Report Status -------------------------------------------------------- //

    // Store the current report status.
    table.string("status", 30)
      .notNullable()
      .defaultTo("Review Required");

    // Store the report upload timestamp.
    table.timestamp("uploaded_at", {
      useTz: true
    })
      .notNullable()
      .defaultTo(knex.fn.now());


    // -------------------------------------------------------- Soft Delete -------------------------------------------------------- //

    // Store the soft delete status.
    table.boolean("is_deleted")
      .notNullable()
      .defaultTo(false);

    // Store the deletion timestamp.
    table.timestamp("deleted_at", {
      useTz: true
    })
      .nullable();

    // Store the user who deleted the report.
    table.integer("deleted_by")
      .nullable()
      .references("id")
      .inTable("users")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");


    // -------------------------------------------------------- Data Retention -------------------------------------------------------- //

    // Store the approved minimum retention timestamp.
    table.timestamp("retention_until", {
      useTz: true
    })
      .nullable();

    // Prevent permanent deletion when a record is under hold.
    table.boolean("retention_hold")
      .notNullable()
      .defaultTo(false);


    // -------------------------------------------------------- Timestamps -------------------------------------------------------- //

    // Store the creation and update timestamps.
    table.timestamps(true, true);


    // -------------------------------------------------------- Indexes -------------------------------------------------------- //

    // Create an index for patient report queries.
    table.index([
      "patient_id",
      "is_deleted",
      "uploaded_at"
    ]);

    // Create an index for report type filtering.
    table.index([
      "patient_id",
      "report_type"
    ]);

    // Create an index for retention policy queries.
    table.index([
      "is_deleted",
      "retention_hold",
      "retention_until"
    ], "medical_reports_retention_idx");

  });


  // -------------------------------------------------------- Report Type Constraint -------------------------------------------------------- //

  // Allow only supported medical report types.
  await knex.raw(`
    ALTER TABLE medical_reports
    ADD CONSTRAINT medical_report_type_check
    CHECK (
      report_type IN (
        'Lab Report',
        'Prescription',
        'X-Ray',
        'MRI',
        'Other'
      )
    )
  `);


  // -------------------------------------------------------- Record Type Constraint -------------------------------------------------------- //

  // Allow only supported record types.
  await knex.raw(`
    ALTER TABLE medical_reports
    ADD CONSTRAINT medical_record_type_check
    CHECK (
      record_type IN (
        'General Record',
        'Upcoming Appointment'
      )
    )
  `);


  // -------------------------------------------------------- File MIME Type Constraint -------------------------------------------------------- //

  // Allow only supported document and image formats.
  await knex.raw(`
    ALTER TABLE medical_reports
    ADD CONSTRAINT medical_report_mime_check
    CHECK (
      mime_type IN (
        'application/pdf',
        'image/jpeg',
        'image/png'
      )
    )
  `);


  // -------------------------------------------------------- File Size Constraint -------------------------------------------------------- //

  // Limit the original file size to 10 MB.
  await knex.raw(`
    ALTER TABLE medical_reports
    ADD CONSTRAINT medical_report_size_check
    CHECK (
      file_size > 0
      AND file_size <= 10485760
    )
  `);


  // -------------------------------------------------------- Report Status Constraint -------------------------------------------------------- //

  // Allow only supported medical report statuses.
  await knex.raw(`
    ALTER TABLE medical_reports
    ADD CONSTRAINT medical_report_status_check
    CHECK (
      status IN (
        'Review Required',
        'Normal'
      )
    )
  `);


  // -------------------------------------------------------- Soft Delete Constraint -------------------------------------------------------- //

  // Ensure that soft delete fields remain consistent.
  await knex.raw(`
    ALTER TABLE medical_reports
    ADD CONSTRAINT medical_report_soft_delete_check
    CHECK (
      (
        is_deleted = false
        AND deleted_at IS NULL
        AND deleted_by IS NULL
      )
      OR
      (
        is_deleted = true
        AND deleted_at IS NOT NULL
        AND deleted_by IS NOT NULL
      )
    )
  `);

};


// -------------------------------------------------------- Migration Down -------------------------------------------------------- //

// Drop the medical reports table.
exports.down = async function (knex) {

  await knex.schema.dropTableIfExists(
    "medical_reports"
  );

};