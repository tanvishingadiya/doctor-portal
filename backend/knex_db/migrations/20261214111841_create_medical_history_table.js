exports.up = async function (knex) {

  await knex.schema.createTable("medical_history", (table) => {

    // Primary Key
    table.increments("history_id").primary();

    // Patient Foreign Key
    table.integer("patient_id")
      .notNullable()
      .references("patient_id")
      .inTable("patient")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");

    // Medical History Category
    table.string("category", 30)
      .notNullable();

    // Medical History Details
    table.text("description")
      .notNullable();

    table.date("record_date")
      .nullable();

    // Medication Specific Fields
    table.string("amount", 100)
      .nullable();

    table.string("method", 100)
      .nullable();

    table.string("additional_amount", 100)
      .nullable();

    // Additional Notes
    table.text("notes")
      .nullable();

    // Soft Delete
    table.boolean("is_deleted")
      .notNullable()
      .defaultTo(false);

    table.timestamp("deleted_at", {
      useTz: true
    }).nullable();

    // Timestamps
    table.timestamps(true, true);

    // Indexes
    table.index([
      "patient_id",
      "category",
      "is_deleted"
    ]);

    table.index([
      "patient_id",
      "record_date"
    ]);

  });

  // Validate Medical History Category
  await knex.raw(`
    ALTER TABLE medical_history
    ADD CONSTRAINT medical_history_category_check
    CHECK (
      category IN (
        'conditions',
        'medications',
        'allergies',
        'immunizations',
        'procedures'
      )
    )
  `);

  // Medication fields only for medications category
  await knex.raw(`
    ALTER TABLE medical_history
    ADD CONSTRAINT medical_history_medication_check
    CHECK (
      category = 'medications'
      OR (
        amount IS NULL
        AND method IS NULL
        AND additional_amount IS NULL
      )
    )
  `);

};


exports.down = async function (knex) {

  await knex.schema.dropTableIfExists("medical_history");

};