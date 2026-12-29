exports.up = async function (knex) {
  if (!(await knex.schema.hasTable("support_tickets"))) {
    await knex.schema.createTable("support_tickets", (table) => {
    table.increments("id").primary();

    table
      .integer("doctor_id")
      .unsigned()
      .notNullable()
      .references("doc_id")
      .inTable("doctor")
      .onDelete("CASCADE");

    // Figma's "Issue Type" is stored as category and shown as Category.
    table.string("category", 80).notNullable();

    // No default: the doctor must choose Low, Medium, or High.
    table
      .enu("priority", ["Low", "Medium", "High"], {
        useNative: false,
      })
      .notNullable();

    table.string("subject", 120).notNullable();
    table.string("description", 1000).notNullable();
    table.string("status", 20).notNullable().defaultTo("open");

    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table
      .timestamp("updated_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.index(["doctor_id", "created_at"], "support_tickets_doctor_created_idx");
    table.index(["doctor_id", "status"], "support_tickets_doctor_status_idx");
    });
  }

  if (!(await knex.schema.hasTable("support_ticket_attachments"))) {
    await knex.schema.createTable("support_ticket_attachments", (table) => {
    table.increments("id").primary();

    table
      .integer("ticket_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("support_tickets")
      .onDelete("CASCADE");

    table.string("original_name", 255).notNullable();
    table.string("storage_key", 150).notNullable().unique();
    table.string("mime_type", 100).notNullable();
    table.integer("size_bytes").notNullable();

    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.index(["ticket_id"], "support_ticket_attachments_ticket_idx");
    });
  }
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("support_ticket_attachments");
  await knex.schema.dropTableIfExists("support_tickets");
};