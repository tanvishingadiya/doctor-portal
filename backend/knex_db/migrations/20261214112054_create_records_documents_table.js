// -------------------------------------------------------- Migration Up -------------------------------------------------------- //

// Create the records documents table.
exports.up = async function (knex) {

  await knex.schema.createTable(
    "records_documents",
    (table) => {

      // Primary key.
      table.increments("document_id").primary();


      // -------------------------------------------------------- Record Relationships -------------------------------------------------------- //

      // Reference the consultation record.
      table.integer("consultation_id")
        .nullable()
        .unique()
        .references("consultation_id")
        .inTable("consultations")
        .onUpdate("CASCADE")
        .onDelete("RESTRICT");

      // Reference the prescription record.
      table.integer("prescription_id")
        .nullable()
        .unique()
        .references("prescription_id")
        .inTable("prescriptions")
        .onUpdate("CASCADE")
        .onDelete("RESTRICT");

      // Reference the lab order record.
      table.integer("lab_order_id")
        .nullable()
        .unique()
        .references("lab_order_id")
        .inTable("lab_orders")
        .onUpdate("CASCADE")
        .onDelete("RESTRICT");

      // Reference the payment record.
      table.integer("payment_id")
        .nullable()
        .unique()
        .references("payment_id")
        .inTable("payments")
        .onUpdate("CASCADE")
        .onDelete("RESTRICT");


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

      // Store the user who deleted the document.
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

      // Prevent permanent deletion when a document is under hold.
      table.boolean("retention_hold")
        .notNullable()
        .defaultTo(false);


      // -------------------------------------------------------- Timestamps -------------------------------------------------------- //

      // Store the creation and update timestamps.
      table.timestamps(true, true);


      // -------------------------------------------------------- Indexes -------------------------------------------------------- //

      // Create an index for retention policy queries.
      table.index([
        "is_deleted",
        "retention_hold",
        "retention_until"
      ], "records_documents_retention_idx");

    }
  );


  // -------------------------------------------------------- Document Parent Constraint -------------------------------------------------------- //

  // Ensure that each document belongs to exactly one record.
  await knex.raw(`
    ALTER TABLE records_documents

    ADD CONSTRAINT records_document_parent_check

    CHECK (
      num_nonnulls(
        consultation_id,
        prescription_id,
        lab_order_id,
        payment_id
      ) = 1
    )
  `);


  // -------------------------------------------------------- File MIME Type Constraint -------------------------------------------------------- //

  // Allow only supported document and image formats.
  await knex.raw(`
    ALTER TABLE records_documents

    ADD CONSTRAINT records_document_mime_check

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
    ALTER TABLE records_documents

    ADD CONSTRAINT records_document_size_check

    CHECK (
      file_size > 0
      AND file_size <= 10485760
    )
  `);


  // -------------------------------------------------------- Soft Delete Constraint -------------------------------------------------------- //

  // Ensure that soft delete fields remain consistent.
  await knex.raw(`
    ALTER TABLE records_documents

    ADD CONSTRAINT records_document_soft_delete_check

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

// Drop the records documents table.
exports.down = async function (knex) {

  await knex.schema.dropTableIfExists(
    "records_documents"
  );

};