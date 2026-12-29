/**
 * Internal notes (staff only, never shown to the ticket owner)
 * and an audit trail of status / assignment / priority changes.
 * @param { import("knex").Knex } knex
 */
exports.up = async function (knex) {
  await knex.schema.createTable("support_ticket_notes", (table) => {
    table.increments("id").primary();
    table
      .integer("ticket_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("support_tickets")
      .onDelete("CASCADE");
    table
      .integer("author_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("RESTRICT");
    table.text("note").notNullable();
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());

    table.index(["ticket_id", "created_at"]);
  });

  await knex.schema.createTable("support_ticket_history", (table) => {
    table.increments("id").primary();
    table
      .integer("ticket_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("support_tickets")
      .onDelete("CASCADE");
    table
      .integer("actor_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("RESTRICT");
    table
      .enum("action", ["status_changed", "assigned", "priority_changed"])
      .notNullable();
    table.string("from_value", 150);
    table.string("to_value", 150);
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());

    table.index(["ticket_id", "created_at"]);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("support_ticket_history");
  await knex.schema.dropTableIfExists("support_ticket_notes");
};
