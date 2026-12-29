exports.up = async function (knex) {
  if (!(await knex.schema.hasTable("appointments"))) {
    await knex.schema.createTable("appointments", (table) => {
    table.increments("id").primary();
    table
      .integer("patient_id")
      .unsigned()
      .notNullable()
      .references("patient_id")
      .inTable("patient")
      .onDelete("CASCADE");
    table
      .integer("doctor_id")
      .unsigned()
      .notNullable()
      .references("doc_id")
      .inTable("doctor")
      .onDelete("CASCADE");
    table.timestamp("scheduled_at", { useTz: true }).notNullable();
    table.integer("duration_minutes").notNullable().defaultTo(30);
    table.string("consultation_type", 16).notNullable().defaultTo("video");
    table.string("status", 20).notNullable().defaultTo("pending");
    table.text("reason").notNullable();
    table.string("visit_for", 16).notNullable().defaultTo("myself");
    table.string("dependent_name", 120).nullable();
    table.string("contact_phone", 32).notNullable();
    table.string("contact_email", 255).notNullable();
    table.string("guest_email", 255).nullable();
    table.string("cancellation_reason", 255).nullable();
    table.text("cancellation_notes").nullable();
    table.string("rejection_reason", 255).nullable();
    table.text("rejection_notes").nullable();
    table.timestamp("responded_at", { useTz: true }).nullable();
    table.timestamp("cancelled_at", { useTz: true }).nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(["patient_id", "scheduled_at"], "appointments_patient_scheduled_idx");
    table.index(["doctor_id", "scheduled_at"], "appointments_doctor_scheduled_idx");
    table.index(["doctor_id", "status", "scheduled_at"], "appointments_doctor_status_scheduled_idx");
  });

  await knex.raw(`
    ALTER TABLE appointments
      ADD CONSTRAINT appointments_consultation_type_check
        CHECK (consultation_type IN ('video', 'audio', 'chat')),
      ADD CONSTRAINT appointments_status_check
        CHECK (status IN ('pending', 'needs_info', 'confirmed', 'rejected', 'waiting', 'in_progress', 'completed', 'cancelled', 'no_show')),
      ADD CONSTRAINT appointments_visit_for_check
        CHECK (visit_for IN ('myself', 'dependent')),
      ADD CONSTRAINT appointments_duration_check
        CHECK (duration_minutes BETWEEN 5 AND 240),
      ADD CONSTRAINT appointments_dependent_check
        CHECK ((visit_for = 'dependent' AND dependent_name IS NOT NULL) OR visit_for = 'myself');
  `);
  }

  if (!(await knex.schema.hasTable("appointment_messages"))) {
    await knex.schema.createTable("appointment_messages", (table) => {
    table.increments("id").primary();
    table
      .integer("appointment_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("appointments")
      .onDelete("CASCADE");
    table
      .integer("sender_user_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table.text("message").notNullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index(["appointment_id", "created_at"], "appointment_messages_appointment_created_idx");
  });

  await knex.raw(`
    ALTER TABLE appointment_messages
      ADD CONSTRAINT appointment_messages_message_check
        CHECK (length(trim(message)) BETWEEN 1 AND 2000);
  `);
  }
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("appointment_messages");
  await knex.schema.dropTableIfExists("appointments");
};
