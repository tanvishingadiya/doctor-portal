exports.up = async function (knex) {
  await knex.schema.createTable("patient", (table) => {
    table.increments("patient_id").primary();
    table
      .integer("user_id")
      .unsigned()
      .notNullable()
      .unique()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");

    // Personal
    table.date("dob").nullable();
    table.string("gender", 30).nullable();
    table.string("blood_group", 10).nullable();
    table.string("emergency_contact", 30).nullable();
    table.string("emergency_name", 150).nullable();

    // Address & Health
    table.text("full_address").nullable();
    table.string("zipcode", 20).nullable();
    table.string("location", 255).nullable();
    table.string("insurance_status", 100).nullable();
    table.string("service_key", 100).nullable();

    // Consent
    table.boolean("terms_accepted").notNullable().defaultTo(false);
    table.boolean("privacy_accepted").notNullable().defaultTo(false);
    table.boolean("telemedicine_consent").notNullable().defaultTo(false);

    // Meta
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
  await knex.schema.dropTableIfExists("patient");
};
