exports.up = async function (knex) {
  if (!(await knex.schema.hasTable("lab_order_tracking"))) {
    await knex.schema.createTable("lab_order_tracking", (table) => {

    // Primary Key
    table.increments("tracking_id").primary();

    // Lab Order Foreign Key
    table.integer("lab_order_id")
      .notNullable()
      .references("lab_order_id")
      .inTable("lab_orders")
      .onUpdate("CASCADE")
      .onDelete("CASCADE");

    // Tracking Stage
    table.string("stage", 50)
      .notNullable();

    table.integer("stage_order")
      .notNullable();

    // Tracking Status
    table.string("status", 30)
      .notNullable()
      .defaultTo("Pending");

    // Actual Completion Date
    table.timestamp("event_at", {
      useTz: true
    }).nullable();

    // Estimated Date
    table.timestamp("estimated_at", {
      useTz: true
    }).nullable();

    // Additional Information
    table.text("description").nullable();

    // Timestamps
    table.timestamps(true, true);

    // Prevent Duplicate Tracking Stages
    table.unique([
      "lab_order_id",
      "stage"
    ]);

    table.unique([
      "lab_order_id",
      "stage_order"
    ]);

    });

  // Validate Tracking Status
  await knex.raw(`
    ALTER TABLE lab_order_tracking
    ADD CONSTRAINT lab_tracking_status_check
    CHECK (
      status IN (
        'Pending',
        'In Progress',
        'Completed',
        'Cancelled'
      )
    )
  `);

  // Validate Stage and Sequence
  await knex.raw(`
    ALTER TABLE lab_order_tracking
    ADD CONSTRAINT lab_tracking_stage_check
    CHECK (
      (stage_order = 1 AND stage = 'Ordered')
      OR
      (stage_order = 2 AND stage = 'Sample Scheduled')
      OR
      (stage_order = 3 AND stage = 'Sample Collected')
      OR
      (stage_order = 4 AND stage = 'Processing')
      OR
      (stage_order = 5 AND stage = 'Report Ready')
      OR
      (stage_order = 6 AND stage = 'Delivered')
    )
  `);

  // Completed stages must have an actual completion time
  await knex.raw(`
    ALTER TABLE lab_order_tracking
    ADD CONSTRAINT lab_tracking_completion_check
    CHECK (
      status <> 'Completed'
      OR event_at IS NOT NULL
    )
  `);
  }

};


exports.down = async function (knex) {

  await knex.schema.dropTableIfExists("lab_order_tracking");

};
