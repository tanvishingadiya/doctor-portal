exports.up = async function (knex) {
  // 1. Main appointments table (Requests, Upcoming, Past, Booking 4 steps, Summary tab)
  if (!(await knex.schema.hasTable("appointments"))) {
    await knex.schema.createTable("appointments", (table) => {
    table.increments("appointment_id").primary();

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

    // Step 1: Get Started
    table.string("visit_for", 20).notNullable().defaultTo("myself");
    table.string("dependent_name", 150).nullable();
    table.text("symptoms").notNullable();
    table.string("contact_phone", 20).notNullable();
    table.string("contact_email", 255).notNullable();
    table.string("guest_email", 255).nullable();

    // Schedule & Status
    table.string("consultation_type", 30).notNullable().defaultTo("Video Call");
    table.date("scheduled_date").notNullable();
    table.string("scheduled_time", 20).notNullable();
    table.integer("duration_minutes").notNullable().defaultTo(15);
    table.string("status", 30).notNullable().defaultTo("Pending Review");

    // Step 2: Pricing
    table.decimal("consultation_fee", 10, 2).notNullable().defaultTo(500.0);
    table.decimal("platform_fee", 10, 2).notNullable().defaultTo(50.0);
    table.decimal("discount_amount", 10, 2).notNullable().defaultTo(0.0);
    table.decimal("total_amount", 10, 2).notNullable().defaultTo(550.0);
    table.string("coupon_code", 50).nullable();
    table.boolean("use_insurance").notNullable().defaultTo(false);

    // Step 3 & 4: Lobby & Consultation
    table.string("lobby_status", 30).notNullable().defaultTo("Waiting");
    table.integer("estimated_wait_minutes").notNullable().defaultTo(3);
    table.timestamp("started_at", { useTz: true }).nullable();
    table.timestamp("ended_at", { useTz: true }).nullable();

    // Summary tab notes
    table.jsonb("visit_summary").notNullable().defaultTo("[]");
    table.jsonb("care_instructions").notNullable().defaultTo("[]");

    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    });
  }

  // 2. Prescriptions tab
  if (!(await knex.schema.hasTable("appointment_prescriptions"))) {
    await knex.schema.createTable("appointment_prescriptions", (table) => {
    table.increments("prescription_id").primary();
    table
      .integer("appointment_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("appointments")
      .onDelete("CASCADE");
    table.string("prescribed_by", 150).notNullable();
    table.string("specialty", 100).notNullable();
    table.date("prescribed_date").notNullable();
    table.string("status", 30).notNullable().defaultTo("Generated");
    table.jsonb("medications").notNullable().defaultTo("[]");
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    });
  }

  // 3. Lab Orders tab
  if (!(await knex.schema.hasTable("appointment_lab_orders"))) {
    await knex.schema.createTable("appointment_lab_orders", (table) => {
    table.increments("lab_order_id").primary();
    table
      .integer("appointment_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("appointments")
      .onDelete("CASCADE");
    table.string("test_name", 200).notNullable();
    table.string("ordered_by", 150).notNullable();
    table.date("order_date").notNullable();
    table.string("lab_partner", 100).notNullable();
    table.string("status", 30).notNullable().defaultTo("Ordered");
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    });
  }

  // 4. Attachments tab
  if (!(await knex.schema.hasTable("appointment_attachments"))) {
    await knex.schema.createTable("appointment_attachments", (table) => {
    table.increments("attachment_id").primary();
    table
      .integer("appointment_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("appointments")
      .onDelete("CASCADE");
    table.string("file_name", 255).notNullable();
    table.string("kind", 20).notNullable().defaultTo("pdf");
    table.string("tag", 50).notNullable().defaultTo("PDF");
    table.text("file_url").notNullable();
    table.string("provider_name", 150).notNullable();
    table.date("uploaded_on").notNullable();
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    });
  }

  // 5. Invoice / Payment History tab
  if (!(await knex.schema.hasTable("appointment_payments"))) {
    await knex.schema.createTable("appointment_payments", (table) => {
    table.increments("payment_id").primary();
    table
      .integer("appointment_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("appointments")
      .onDelete("CASCADE");
    table.date("payment_date").notNullable();
    table.string("service_name", 150).notNullable();
    table.string("doctor_name", 150).nullable();
    table.decimal("amount", 10, 2).notNullable();
    table.string("payment_method", 50).notNullable();
    table.string("status", 30).notNullable().defaultTo("Success");
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    });
  }

  // 6. Messages / Chat Support tab
  if (!(await knex.schema.hasTable("appointment_messages"))) {
    await knex.schema.createTable("appointment_messages", (table) => {
    table.increments("message_id").primary();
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
      .nullable()
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");
    table.string("sender_role", 20).notNullable().defaultTo("patient");
    table.text("message_text").notNullable();
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    });
  }
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("appointment_messages");
  await knex.schema.dropTableIfExists("appointment_payments");
  await knex.schema.dropTableIfExists("appointment_attachments");
  await knex.schema.dropTableIfExists("appointment_lab_orders");
  await knex.schema.dropTableIfExists("appointment_prescriptions");
  await knex.schema.dropTableIfExists("appointments");
};
