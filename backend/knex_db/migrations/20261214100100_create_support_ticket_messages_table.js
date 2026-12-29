/**
 * Public conversation thread (visible to the ticket owner) + its attachments.
 * @param { import("knex").Knex } knex
 */
exports.up = async function (knex) {
  if (!(await knex.schema.hasTable("support_ticket_messages"))) {
    await knex.schema.createTable("support_ticket_messages", (table) => {
    table.increments("id").primary();
    table
      .integer("ticket_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("support_tickets")
      .onDelete("CASCADE");
    table
      .integer("sender_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("RESTRICT");
    // 'user' = ticket owner, 'support' = support agent / admin
    table.enum("sender_type", ["user", "support"]).notNullable();
    table.text("body");
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());

    table.index(["ticket_id", "created_at"]);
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
    table
      .integer("message_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("support_ticket_messages")
      .onDelete("CASCADE");
    table.string("original_name", 255).notNullable();
    table.string("stored_name", 255).notNullable().unique();
    table.string("mime_type", 100).notNullable();
    table.integer("size_bytes").unsigned().notNullable();
    table.timestamp("created_at").notNullable().defaultTo(knex.fn.now());

    table.index(["message_id"]);
    });
  }
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("support_ticket_attachments");
  await knex.schema.dropTableIfExists("support_ticket_messages");
};
