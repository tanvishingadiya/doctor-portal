/**
 * Support tickets (one row per ticket).
 * ticket_code (TCK-001, TCK-002 ...) comes from one global sequence.
 * @param { import("knex").Knex } knex
 */
exports.up = async function (knex) {
  await knex.raw("CREATE SEQUENCE IF NOT EXISTS support_ticket_code_seq START 1");
  if (await knex.schema.hasTable("support_tickets")) return;

  await knex.schema.createTable("support_tickets", (table) => {
    table.increments("id").primary();
    table
      .string("ticket_code", 20)
      .notNullable()
      .unique()
      .defaultTo(knex.raw("'TCK-' || lpad(nextval('support_ticket_code_seq')::text, 3, '0')"));

    // Person who raised the ticket (patient or doctor)
    table
      .integer("user_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("RESTRICT");

    table.string("subject", 200).notNullable();
    table.text("description");
    table
      .enum("category", [
        "Technical Issue",
        "Appointment Issue",
        "Billing / Payment",
        "Records / Reports",
        "Account / Profile",
        "Other",
      ])
      .notNullable()
      .defaultTo("Other");
    table
      .enum("priority", ["Low", "Medium", "High"])
      .notNullable()
      .defaultTo("Medium");
    table
      .enum("status", ["Open", "In Progress", "Resolved", "Closed"])
      .notNullable()
      .defaultTo("Open");

    // Support agent the ticket is assigned to (nullable = unassigned)
    table
      .integer("assigned_agent_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");

    table.timestamp("resolved_at").nullable();
    table.timestamp("closed_at").nullable();
    table.boolean("is_deleted").notNullable().defaultTo(false);
    table.timestamp("deleted_at").nullable();
    table.timestamps(true, true);

    table.index(["status"]);
    table.index(["category"]);
    table.index(["user_id"]);
    table.index(["assigned_agent_id"]);
    table.index(["created_at"]);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("support_tickets");
  await knex.raw("DROP SEQUENCE IF EXISTS support_ticket_code_seq");
};
