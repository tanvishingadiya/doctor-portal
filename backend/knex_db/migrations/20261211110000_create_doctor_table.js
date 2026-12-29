exports.up = async function (knex) {
  await knex.schema.createTable("doctor", (table) => {
    table.increments("doc_id").primary();
    table
      .integer("user_id")
      .unsigned()
      .notNullable()
      .unique()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");

    // Professional & License
    table.string("license_number", 100).nullable();
    table.string("medical_registration_number", 100).nullable();
    table.string("issuing_authority", 255).nullable();
    table.string("license_country", 100).nullable();
    table.string("license_state", 100).nullable();
    table.date("license_issue_date").nullable();
    table.date("license_start_date").nullable();
    table.date("license_expiry_date").nullable();
    table.text("specialties").nullable();
    table.integer("years_of_experience").nullable();
    table.text("qualifications").nullable();
    table.text("bio").nullable();

    // Practice
    table.string("clinic_name", 255).nullable();
    table.string("practice_country", 100).nullable();
    table.string("practice_state", 100).nullable();
    table.text("languages_spoken").nullable();
    table.decimal("consultation_fee", 10, 2).nullable();
    table.string("consultation_type", 50).nullable().defaultTo("video");

    // Documents (stored as file paths/URLs)
    table.text("medical_license_document").nullable();
    table.text("qualification_certificates").nullable();
    table.text("government_id").nullable();

    // Moderation & Meta
    table.text("rejection_reason").nullable();
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("doctor");
};
