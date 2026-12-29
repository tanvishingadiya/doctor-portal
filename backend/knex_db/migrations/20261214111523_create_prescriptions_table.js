exports.up = async function (knex) {
  // The doctor prescription migration can create the unified table first.
  if (!(await knex.schema.hasTable("prescriptions"))) {
    await knex.schema.createTable("prescriptions", (table) => {
    table.increments("prescription_id").primary();
    table.string("prescription_code", 30).nullable().unique();

    table
      .integer("patient_id")
      .unsigned()
      .notNullable()
      .references("patient_id")
      .inTable("patient")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");

    table
      .integer("doc_id")
      .unsigned()
      .notNullable()
      .references("doc_id")
      .inTable("doctor")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");

    table
      .integer("appointment_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("appointments")
      .onDelete("SET NULL");

    // Clinical & Prescription Details
    table.string("diagnosis", 200).nullable();
    table.text("treatment_plan").nullable();
    table.text("clinical_notes").nullable();
    table
      .timestamp("prescription_date", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table.date("expiry_date").nullable();
    table.text("notes").nullable();
    table.string("status", 30).notNullable().defaultTo("Active");

    // Soft Delete
    table.boolean("is_deleted").notNullable().defaultTo(false);
    table.timestamp("deleted_at", { useTz: true }).nullable();

    // Timestamps
    table.timestamps(true, true);

    // Indexes
    table.index(["patient_id", "is_deleted", "prescription_date"]);
    table.index("doc_id");
    });

  // Expose `id` as a generated column mirroring `prescription_id` for unified FK/query compatibility
    await knex.raw(
      "ALTER TABLE prescriptions ADD COLUMN id INTEGER GENERATED ALWAYS AS (prescription_id) STORED UNIQUE"
    );
  }

  // Existing doctor tables use id. Expose the portal key before dependent foreign keys run.
  if (!(await knex.schema.hasColumn("prescriptions", "prescription_id"))) {
    await knex.raw("ALTER TABLE prescriptions ADD COLUMN prescription_id INTEGER GENERATED ALWAYS AS (id) STORED UNIQUE");
  }
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("prescriptions");
};
