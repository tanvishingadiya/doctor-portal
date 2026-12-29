
exports.up = async function (knex) {
  if (await knex.schema.hasTable("doctor_profiles")) return;
  await knex.schema.createTable("doctor_profiles", (table) => {

    // Reference to existing doctor table
    table
      .integer("doctor_id")
      .primary()
      .references("doc_id")
      .inTable("doctor")
      .onDelete("CASCADE");

    // Basic professional information
    table.string("specialty", 100).notNullable();

    table.integer("experience_years")
      .notNullable()
      .defaultTo(0);

    table.decimal("consultation_fee", 10, 2)
      .notNullable()
      .defaultTo(0);

    table.string("location", 150).notNullable();

    // Multiple languages and consultation types
    table.jsonb("languages")
      .notNullable()
      .defaultTo("[]");

    table.jsonb("consultation_types")
      .notNullable()
      .defaultTo("[]");

    // Online or offline status
    table.enu("availability_status", [
      "online",
      "offline"
    ])
      .notNullable()
      .defaultTo("offline");

    // Ratings and reviews
    table.decimal("rating", 2, 1)
      .notNullable()
      .defaultTo(0);

    table.integer("review_count")
      .notNullable()
      .defaultTo(0);

    // Professional details
    table.string("education", 255).nullable();

    table.string("hospital", 255).nullable();

    table.text("about").nullable();

    table.jsonb("expertise")
      .notNullable()
      .defaultTo("[]");

    table.jsonb("treatment_focus")
      .notNullable()
      .defaultTo("[]");

    // Used for symptom-based searching
    table.jsonb("symptoms")
      .notNullable()
      .defaultTo("[]");

    // Timestamps
    table.timestamps(true, true);

    // Data validation
    table.check("experience_years >= 0");
    table.check("consultation_fee >= 0");
    table.check("rating BETWEEN 0 AND 5");
    table.check("review_count >= 0");
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("doctor_profiles");
};
