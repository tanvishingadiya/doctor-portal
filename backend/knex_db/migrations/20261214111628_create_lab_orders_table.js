exports.up = async function (knex) {
  if (!(await knex.schema.hasTable("lab_orders"))) {
    await knex.schema.createTable("lab_orders", (table) => {

    // Primary Key
    table.increments("lab_order_id").primary();

    // Patient Foreign Key
    table.integer("patient_id")
      .notNullable()
      .references("patient_id")
      .inTable("patient")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");

    // Doctor Foreign Key
    table.integer("doc_id")
      .notNullable()
      .references("doc_id")
      .inTable("doctor")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");

    // Lab Order Details
    table.string("test_name", 200)
      .notNullable();

    table.string("lab_name", 200)
      .nullable();

    table.timestamp("order_date", {
      useTz: true
    }).notNullable();

    // Sample Collection Details
    table.string("sample_type", 100)
      .nullable();

    table.timestamp("sample_scheduled_at", {
      useTz: true
    }).nullable();

    table.text("instructions").nullable();

    // Order Status
    table.string("status", 30)
      .notNullable();

    // Rescheduling Details
    table.timestamp("rescheduled_at", {
      useTz: true
    }).nullable();

    table.text("reschedule_reason")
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
      "is_deleted",
      "order_date"
    ]);

    table.index("doc_id");

    });

    await knex.raw(
      "ALTER TABLE lab_orders ADD COLUMN id INTEGER GENERATED ALWAYS AS (lab_order_id) STORED UNIQUE"
    );
  }


  // Existing doctor tables use id. Expose the portal key before dependent foreign keys run.
  if (!(await knex.schema.hasColumn("lab_orders", "lab_order_id"))) {
    await knex.raw("ALTER TABLE lab_orders ADD COLUMN lab_order_id INTEGER GENERATED ALWAYS AS (id) STORED UNIQUE");
  }
};

exports.down = async function (knex) {

  await knex.schema.dropTableIfExists("lab_orders");

};
