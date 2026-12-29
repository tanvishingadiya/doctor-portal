exports.up = async function (knex) {
  await knex.schema.createTable("doctor_profiles", (table) => {
    table
      .integer("doctor_id")
      .unsigned()
      .primary()
      .references("doc_id")
      .inTable("doctor")
      .onDelete("CASCADE");

    table.string("address", 250).nullable();
    table.string("profile_photo_storage_key", 100).nullable();
    table.jsonb("specialties").notNullable().defaultTo(knex.raw("'[]'::jsonb"));
    table.integer("years_of_experience").nullable();
    table.string("qualifications", 150).nullable();
    table
      .string("medical_registration_number", 50)
      .nullable()
      .unique("doctor_profiles_registration_number_unique");
    table.string("clinic_name", 120).nullable();
    table.jsonb("languages").notNullable().defaultTo(knex.raw("'[]'::jsonb"));
    table.decimal("consultation_fees", 10, 2).nullable();
    table.string("bio", 1000).nullable();
    table.string("two_factor_method", 16).nullable();

    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
  });

  // Existing doctors get an empty profile row.
  await knex.raw(`
    INSERT INTO doctor_profiles (doctor_id)
    SELECT doc_id FROM doctor
  `);

  await knex.schema.createTable("doctor_documents", (table) => {
    table.increments("id").primary();

    table
      .integer("doctor_id")
      .unsigned()
      .notNullable()
      .references("doctor_id")
      .inTable("doctor_profiles")
      .onDelete("CASCADE");

    table.string("document_type", 40).notNullable();
    table.string("original_name", 255).notNullable();
    table.string("storage_key", 100).notNullable().unique();
    table.string("mime_type", 100).notNullable();
    table.integer("size_bytes").notNullable();
    table.string("verification_status", 20).notNullable().defaultTo("pending");

    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.index(
      ["doctor_id", "document_type"],
      "doctor_documents_doctor_type_idx"
    );
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("doctor_documents");
  await knex.schema.dropTableIfExists("doctor_profiles");
};