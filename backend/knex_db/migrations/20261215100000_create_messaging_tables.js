exports.up = async function (knex) {
  await knex.schema.createTable("conversations", (table) => {
    table.increments("id").primary();

    table.integer("doctor_id").unsigned().notNullable()
      .references("doc_id").inTable("doctor").onDelete("CASCADE");

    table.integer("patient_id").unsigned().notNullable()
      .references("patient_id").inTable("patient").onDelete("CASCADE");

    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.unique(["doctor_id", "patient_id"], "conversations_doctor_patient_unique");
    table.index(["doctor_id", "updated_at"], "conversations_doctor_updated_idx");
    table.index(["patient_id", "updated_at"], "conversations_patient_updated_idx");
  });

  await knex.schema.createTable("messages", (table) => {
    table.increments("id").primary();

    table.integer("conversation_id").unsigned().notNullable()
      .references("id").inTable("conversations").onDelete("CASCADE");

    table.integer("sender_user_id").unsigned().notNullable()
      .references("id").inTable("users").onDelete("CASCADE");

    table.string("type", 16).notNullable();
    table.text("body_ciphertext").nullable();
    table.string("file_key", 100).nullable().unique();
    table.text("file_name_ciphertext").nullable();
    table.string("mime_type", 100).nullable();
    table.integer("size_bytes").nullable();
    table.integer("duration_ms").nullable();

    table.timestamp("read_at", { useTz: true }).nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(["conversation_id", "id"], "messages_conversation_id_idx");
    table.index(["conversation_id", "read_at"], "messages_conversation_read_idx");
  });

  await knex.raw("ALTER TABLE messages ADD CONSTRAINT messages_type_check CHECK (type IN ('text', 'image', 'file', 'audio'))");
  await knex.raw("ALTER TABLE messages ADD CONSTRAINT messages_content_check CHECK ((type = 'text' AND body_ciphertext IS NOT NULL AND file_key IS NULL AND file_name_ciphertext IS NULL AND mime_type IS NULL AND size_bytes IS NULL AND duration_ms IS NULL) OR (type IN ('image', 'file', 'audio') AND body_ciphertext IS NULL AND file_key IS NOT NULL AND file_name_ciphertext IS NOT NULL AND mime_type IS NOT NULL AND size_bytes IS NOT NULL AND size_bytes > 0 AND (duration_ms IS NULL OR (type = 'audio' AND duration_ms > 0))))");
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("messages");
  await knex.schema.dropTableIfExists("conversations");
};