exports.up = async function (knex) {
  // Later portal migrations may already have created the shared appointments
  // table with the doctor/patient workflow schema. Keep this baseline
  // migration safe to apply after those migrations have been recorded.
  if (!(await knex.schema.hasTable("appointments"))) {
    await knex.schema.createTable("appointments", (table) => {
    table.increments("id").primary();
    table.string("appointment_code", 30).notNullable().unique();

    table
      .integer("patient_id")
      .unsigned()
      .notNullable()
      .references("patient_id")
      .inTable("patient")
      .onDelete("CASCADE");

    table
      .integer("doc_id")
      .unsigned()
      .notNullable()
      .references("doc_id")
      .inTable("doctor")
      .onDelete("CASCADE");

    table.string("consultation_type", 50).notNullable().defaultTo("Video");
    table.string("status", 30).notNullable().defaultTo("Upcoming");

    table.timestamp("scheduled_at", { useTz: true }).nullable();
    table.timestamp("start_time", { useTz: true }).nullable();
    table.timestamp("end_time", { useTz: true }).nullable();
    table.integer("duration_minutes").nullable();

    table.string("consent_status", 50).notNullable().defaultTo("Confirmed");
    table.text("reason").nullable();

    table.text("cancellation_reason").nullable();
    table
      .integer("cancelled_by")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");
    table.timestamp("cancelled_at", { useTz: true }).nullable();

    table.jsonb("technical_logs").notNullable().defaultTo("[]");

    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.index(["patient_id"], "idx_appointments_patient_id");
    table.index(["doc_id"], "idx_appointments_doc_id");
    table.index(["status"], "idx_appointments_status");
    });
  }
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("appointments");
};
