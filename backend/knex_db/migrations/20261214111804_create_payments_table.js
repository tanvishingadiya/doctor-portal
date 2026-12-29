exports.up = async function (knex) {

  await knex.schema.createTable("payments", (table) => {

    // Primary Key
    table.increments("payment_id").primary();

    // Patient Foreign Key
    table.integer("patient_id")
      .notNullable()
      .references("patient_id")
      .inTable("patient")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");

    // Payment Details
    table.timestamp("payment_date", {
      useTz: true
    }).notNullable();

    table.decimal("amount", 12, 2)
      .notNullable();

    table.string("currency", 3)
      .notNullable()
      .defaultTo("INR");

    // Payment Method
    table.string("method", 30)
      .nullable();

    // Invoice Details
    table.string("invoice_number", 100)
      .nullable()
      .unique();

    // Payment Status
    table.string("status", 30)
      .notNullable()
      .defaultTo("Pending");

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
      "payment_date"
    ]);

    table.index([
      "patient_id",
      "status"
    ]);

  });

  // Validate Payment Amount
  await knex.raw(`
    ALTER TABLE payments
    ADD CONSTRAINT payment_amount_check
    CHECK (amount >= 0)
  `);

  // Validate Payment Status
  await knex.raw(`
    ALTER TABLE payments
    ADD CONSTRAINT payment_status_check
    CHECK (
      status IN (
        'Pending',
        'Paid',
        'Failed',
        'Refunded',
        'Cancelled'
      )
    )
  `);

  // Validate Currency Format
  await knex.raw(`
    ALTER TABLE payments
    ADD CONSTRAINT payment_currency_check
    CHECK (currency ~ '^[A-Z]{3}$')
  `);

};


exports.down = async function (knex) {

  await knex.schema.dropTableIfExists("payments");

};