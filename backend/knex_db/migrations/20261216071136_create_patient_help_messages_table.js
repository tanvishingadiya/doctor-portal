// -------------------------------------------------------- Create Patient Help Messages Table -------------------------------------------------------- //

exports.up = async function (knex) {

  await knex.schema.createTable("patient_help_messages", (table) => {

    // Primary Key
    table.increments("message_id").primary();


    // Patient Details
    table.integer("patient_id")
      .notNullable()
      .references("patient_id")
      .inTable("patient")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");


    // Sender Details
    table.integer("sender_user_id")
      .notNullable()
      .references("id")
      .inTable("users")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");

    table.string("sender_role", 20).notNullable();


    // Message Details
    table.string("message_type", 20)
      .notNullable()
      .defaultTo("Text");

    table.text("message").nullable();


    // File Details
    table.string("original_filename", 255).nullable();

    table.string("mime_type", 100).nullable();

    table.integer("file_size").nullable();

    table.uuid("file_key").unique().nullable();


    // Voice Message Details
    table.integer("duration_ms").nullable();


    // Message Delivery Status
    table.timestamp("delivered_at", {
      useTz: true
    }).nullable();

    table.timestamp("read_at", {
      useTz: true
    }).nullable();


    // Soft Delete Fields
    table.boolean("is_deleted")
      .notNullable()
      .defaultTo(false);

    table.timestamp("deleted_at", {
      useTz: true
    }).nullable();

    table.integer("deleted_by")
      .nullable()
      .references("id")
      .inTable("users")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");


    // Data Retention Fields
    table.timestamp("retention_until", {
      useTz: true
    }).nullable();

    table.boolean("retention_hold")
      .notNullable()
      .defaultTo(false);


    // Timestamps
    table.timestamps(true, true);


    // Indexes
    table.index(
      ["patient_id", "is_deleted", "created_at"],
      "patient_help_messages_patient_idx"
    );

    table.index(
      ["sender_user_id"],
      "patient_help_messages_sender_idx"
    );

    table.index(
      ["patient_id", "read_at"],
      "patient_help_messages_read_idx"
    );

    table.index(
      ["is_deleted", "retention_until"],
      "patient_help_messages_retention_idx"
    );

  });


  // -------------------------------------------------------- Sender Role Constraint -------------------------------------------------------- //

  await knex.raw(`
    ALTER TABLE patient_help_messages
    ADD CONSTRAINT patient_help_sender_role_check
    CHECK (
      sender_role IN ('Patient', 'Support')
    )
  `);


  // -------------------------------------------------------- Message Type Constraint -------------------------------------------------------- //

  await knex.raw(`
    ALTER TABLE patient_help_messages
    ADD CONSTRAINT patient_help_message_type_check
    CHECK (
      message_type IN ('Text', 'Attachment', 'Voice')
    )
  `);


  // -------------------------------------------------------- Message Content Constraint -------------------------------------------------------- //

  // Allow encrypted Base64 text messages and captions.
  await knex.raw(`
    ALTER TABLE patient_help_messages
    ADD CONSTRAINT patient_help_message_content_check
    CHECK (
      (
        message_type = 'Text'
        AND message IS NOT NULL
        AND CHAR_LENGTH(message) BETWEEN 40 AND 26708
        AND original_filename IS NULL
        AND mime_type IS NULL
        AND file_size IS NULL
        AND file_key IS NULL
        AND duration_ms IS NULL
      )
      OR
      (
        message_type IN ('Attachment', 'Voice')
        AND original_filename IS NOT NULL
        AND mime_type IS NOT NULL
        AND file_size IS NOT NULL
        AND file_key IS NOT NULL
        AND (
          message IS NULL
          OR CHAR_LENGTH(message) BETWEEN 40 AND 26708
        )
      )
    )
  `);


  // -------------------------------------------------------- File MIME Type Constraint -------------------------------------------------------- //

  await knex.raw(`
    ALTER TABLE patient_help_messages
    ADD CONSTRAINT patient_help_message_mime_check
    CHECK (
      (
        message_type = 'Text'
        AND mime_type IS NULL
      )
      OR
      (
        message_type = 'Attachment'
        AND mime_type IN (
          'application/pdf',
          'image/jpeg',
          'image/png'
        )
      )
      OR
      (
        message_type = 'Voice'
        AND mime_type IN (
          'audio/webm',
          'audio/ogg',
          'audio/wav',
          'audio/mp4'
        )
      )
    )
  `);


  // -------------------------------------------------------- File Size Constraint -------------------------------------------------------- //

  await knex.raw(`
    ALTER TABLE patient_help_messages
    ADD CONSTRAINT patient_help_message_size_check
    CHECK (
      file_size IS NULL
      OR file_size BETWEEN 1 AND 10485760
    )
  `);


  // -------------------------------------------------------- Voice Duration Constraint -------------------------------------------------------- //

  await knex.raw(`
    ALTER TABLE patient_help_messages
    ADD CONSTRAINT patient_help_message_duration_check
    CHECK (
      (
        message_type = 'Voice'
        AND (
          duration_ms IS NULL
          OR duration_ms BETWEEN 1 AND 1800000
        )
      )
      OR
      (
        message_type IN ('Text', 'Attachment')
        AND duration_ms IS NULL
      )
    )
  `);


  // -------------------------------------------------------- Delivery And Read Constraint -------------------------------------------------------- //

  await knex.raw(`
    ALTER TABLE patient_help_messages
    ADD CONSTRAINT patient_help_message_delivery_check
    CHECK (
      read_at IS NULL
      OR (
        delivered_at IS NOT NULL
        AND read_at >= delivered_at
      )
    )
  `);


  // -------------------------------------------------------- Soft Delete Constraint -------------------------------------------------------- //

  await knex.raw(`
    ALTER TABLE patient_help_messages
    ADD CONSTRAINT patient_help_message_soft_delete_check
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


// -------------------------------------------------------- Drop Patient Help Messages Table -------------------------------------------------------- //

exports.down = async function (knex) {

  await knex.schema.dropTableIfExists(
    "patient_help_messages"
  );

};