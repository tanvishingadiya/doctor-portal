// -------------------------------------------------------- Migration Up -------------------------------------------------------- //

// Create the medical history attachments table.
exports.up = async function (knex) {

  await knex.schema.createTable(
    "medical_history_attachments",
    (table) => {

      // Primary key.
      table.increments("attachment_id").primary();

      // Reference the patient master table.
      table.integer("patient_id")
        .notNullable()
        .references("patient_id")
        .inTable("patient")
        .onUpdate("CASCADE")
        .onDelete("RESTRICT");


      // -------------------------------------------------------- Attachment Details -------------------------------------------------------- //

      // Store the attachment title.
      table.string("title", 200)
        .notNullable();

      // Store the attachment description.
      table.text("description")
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

      // Store the attachment upload timestamp.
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

      // Store the user who deleted the attachment.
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

      // Prevent permanent deletion when an attachment is under hold.
      table.boolean("retention_hold")
        .notNullable()
        .defaultTo(false);


      // -------------------------------------------------------- Timestamps -------------------------------------------------------- //

      // Store the creation and update timestamps.
      table.timestamps(true, true);


      // -------------------------------------------------------- Indexes -------------------------------------------------------- //

      // Create an index for patient attachment queries.
      table.index([
        "patient_id",
        "is_deleted",
        "uploaded_at"
      ], "history_attachments_patient_idx");

      // Create an index for retention policy queries.
      table.index([
        "is_deleted",
        "retention_hold",
        "retention_until"
      ], "history_attachments_retention_idx");

    }
  );


  // -------------------------------------------------------- File MIME Type Constraint -------------------------------------------------------- //

  // Allow only supported document and image formats.
  await knex.raw(`
    ALTER TABLE medical_history_attachments

    ADD CONSTRAINT history_attachment_mime_check

    CHECK (
      mime_type IN (
        'application/pdf',
        'image/jpeg',
        'image/png'
      )
    )
  `);


  // -------------------------------------------------------- File Size Constraint -------------------------------------------------------- //

  // Limit the original uploaded file size to 10 MB.
  await knex.raw(`
    ALTER TABLE medical_history_attachments

    ADD CONSTRAINT history_attachment_size_check

    CHECK (
      file_size > 0
      AND file_size <= 10485760
    )
  `);


  // -------------------------------------------------------- Soft Delete Constraint -------------------------------------------------------- //

  // Ensure that soft delete fields remain consistent.
  await knex.raw(`
    ALTER TABLE medical_history_attachments

    ADD CONSTRAINT history_attachment_soft_delete_check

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

// Drop the medical history attachments table.
exports.down = async function (knex) {

  await knex.schema.dropTableIfExists(
    "medical_history_attachments"
  );

};