exports.up = async function (knex) {
  await knex.schema.createTable("patient_conditions", (table) => {
    table.increments("id").primary();
    table.integer("patient_id").unsigned().notNullable().references("patient_id").inTable("patient").onDelete("CASCADE");
    table.string("name", 120).notNullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.unique(["patient_id", "name"]);
  });

  await knex.schema.createTable("patient_allergies", (table) => {
    table.increments("id").primary();
    table.integer("patient_id").unsigned().notNullable().references("patient_id").inTable("patient").onDelete("CASCADE");
    table.string("allergen", 120).notNullable();
    table.string("reaction", 255).nullable();
    table.string("severity", 20).nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.unique(["patient_id", "allergen"]);
  });

  if (!(await knex.schema.hasTable("prescriptions"))) {
    await knex.schema.createTable("prescriptions", (table) => {
      table.increments("id").primary();
      table.integer("patient_id").unsigned().notNullable().references("patient_id").inTable("patient").onDelete("CASCADE");
      table.integer("doctor_id").unsigned().notNullable().references("doc_id").inTable("doctor").onDelete("CASCADE");
      table.integer("appointment_id").unsigned().nullable().references("id").inTable("appointments").onDelete("SET NULL");
      table.string("diagnosis", 200).notNullable();
      table.text("treatment_plan").nullable();
      table.text("clinical_notes").nullable();
      table.string("status", 16).notNullable().defaultTo("active");
      table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
      table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
      table.index(["doctor_id", "patient_id", "created_at"], "prescriptions_doctor_patient_created_idx");
    });
    await knex.raw("ALTER TABLE prescriptions ADD CONSTRAINT prescriptions_status_check CHECK (status IN ('active', 'cancelled'))");
  }

  await knex.schema.createTable("prescription_medications", (table) => {
    table.increments("id").primary();
    table.integer("prescription_id").unsigned().notNullable().references("id").inTable("prescriptions").onDelete("CASCADE");
    table.string("name", 60).notNullable();
    table.string("dosage", 40).notNullable();
    table.string("frequency", 40).notNullable();
    table.string("duration", 30).notNullable();
    table.string("route", 30).notNullable();
    table.string("instructions", 200).nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index(["prescription_id", "created_at"], "prescription_medications_prescription_created_idx");
  });

  if (!(await knex.schema.hasTable("lab_orders"))) {
    await knex.schema.createTable("lab_orders", (table) => {
      table.increments("id").primary();
      table.integer("patient_id").unsigned().notNullable().references("patient_id").inTable("patient").onDelete("CASCADE");
      table.integer("doctor_id").unsigned().notNullable().references("doc_id").inTable("doctor").onDelete("CASCADE");
      table.integer("prescription_id").unsigned().nullable().references("id").inTable("prescriptions").onDelete("SET NULL");
      table.string("test", 80).notNullable();
      table.string("category", 24).notNullable().defaultTo("Lab");
      table.string("lab_partner", 60).notNullable();
      table.text("instructions").nullable();
      table.string("priority", 16).notNullable().defaultTo("Routine");
      table.string("status", 24).notNullable().defaultTo("ordered");
      table.string("result", 32).nullable();
      table.string("report_file_name", 255).nullable();
      table.string("report_storage_key", 100).nullable().unique();
      table.string("report_mime_type", 100).nullable();
      table.timestamp("ordered_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
      table.timestamp("report_ready_at", { useTz: true }).nullable();
      table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
      table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
      table.index(["doctor_id", "patient_id", "ordered_at"], "lab_orders_doctor_patient_ordered_idx");
    });
    await knex.raw(`ALTER TABLE lab_orders
      ADD CONSTRAINT lab_orders_priority_check CHECK (priority IN ('Routine', 'Urgent')),
      ADD CONSTRAINT lab_orders_category_check CHECK (category IN ('Lab', 'Imaging', 'Other')),
      ADD CONSTRAINT lab_orders_status_check CHECK (status IN ('ordered', 'sample_scheduled', 'sample_collected', 'processing', 'report_ready', 'delivered', 'cancelled'))`);
  }

  await knex.schema.createTable("lab_order_events", (table) => {
    table.increments("id").primary();
    table.integer("lab_order_id").unsigned().notNullable().references("id").inTable("lab_orders").onDelete("CASCADE");
    table.string("status", 24).notNullable();
    table.text("note").nullable();
    table.timestamp("occurred_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index(["lab_order_id", "occurred_at"], "lab_order_events_order_occurred_idx");
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("lab_order_events");
  await knex.schema.dropTableIfExists("lab_orders");
  await knex.schema.dropTableIfExists("prescription_medications");
  await knex.schema.dropTableIfExists("prescriptions");
  await knex.schema.dropTableIfExists("patient_allergies");
  await knex.schema.dropTableIfExists("patient_conditions");
};
