/**
 * Live chat sessions + messages, generic video call sessions, and notifications.
 * @param { import("knex").Knex } knex
 */
exports.up = async function (knex) {
  await knex.raw("CREATE SEQUENCE IF NOT EXISTS support_live_chat_code_seq START 1");

  await knex.schema.createTable("support_live_chats", (table) => {
    table.increments("id").primary();
    table
      .string("chat_code", 20)
      .notNullable()
      .unique()
      .defaultTo(
        knex.raw("'CHT-' || lpad(nextval('support_live_chat_code_seq')::text, 3, '0')")
      );
    table
      .integer("user_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("RESTRICT");
    table
      .integer("requester_role_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("roles")
      .onDelete("RESTRICT");
    table
      .integer("assigned_agent_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");
    table
      .enum("status", ["waiting", "active", "converted_to_ticket", "closed"])
      .notNullable()
      .defaultTo("waiting");
    table
      .integer("converted_ticket_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("support_tickets")
      .onDelete("SET NULL");
    table
      .timestamp("started_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table.timestamp("ended_at", { useTz: true }).nullable();
    table
      .timestamp("last_message_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());
    table.timestamps(true, true);

    table.index(["user_id", "status"]);
    table.index(["assigned_agent_id", "status"]);
  });

  await knex.schema.createTable("support_live_chat_messages", (table) => {
    table.increments("id").primary();
    table
      .integer("chat_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("support_live_chats")
      .onDelete("CASCADE");
    table
      .integer("sender_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("RESTRICT");
    table.enum("sender_type", ["user", "support", "system"]).notNullable();
    table
      .enum("message_type", ["text", "voice", "file"])
      .notNullable()
      .defaultTo("text");
    table.text("body").nullable();
    table.string("stored_name", 255).nullable();
    table.string("original_name", 255).nullable();
    table.string("mime_type", 100).nullable();
    table.integer("size_bytes").unsigned().nullable();
    table.integer("duration_seconds").unsigned().nullable();
    table.boolean("is_read").notNullable().defaultTo(false);
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.index(["chat_id", "created_at"]);
  });

  await knex.schema.createTable("support_call_sessions", (table) => {
    table.increments("id").primary();
    table
      .integer("ticket_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("support_tickets")
      .onDelete("CASCADE");
    table
      .integer("initiated_by")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("RESTRICT");
    table
      .integer("participant_user_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("RESTRICT");
    table.string("provider", 50).notNullable().defaultTo("generic");
    table.string("room_id", 120).notNullable().unique();
    table.text("join_url").nullable();
    table
      .enum("status", [
        "scheduled",
        "ringing",
        "active",
        "completed",
        "missed",
        "cancelled",
      ])
      .notNullable()
      .defaultTo("ringing");
    table.timestamp("started_at", { useTz: true }).nullable();
    table.timestamp("ended_at", { useTz: true }).nullable();
    table.integer("duration_seconds").unsigned().nullable();
    table.timestamps(true, true);

    table.index(["ticket_id", "created_at"]);
    table.index(["participant_user_id", "status"]);
  });

  await knex.schema.createTable("support_notifications", (table) => {
    table.increments("id").primary();
    table
      .integer("recipient_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table
      .integer("ticket_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("support_tickets")
      .onDelete("CASCADE");
    table
      .integer("chat_id")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("support_live_chats")
      .onDelete("CASCADE");
    table
      .enum("notification_type", [
        "ticket_created",
        "ticket_assigned",
        "support_replied",
        "user_replied",
        "status_updated",
        "closure_requested",
        "closure_approved",
        "closure_rejected",
        "live_chat_started",
        "call_started",
      ])
      .notNullable();
    table.string("title", 150).notNullable();
    table.text("message").notNullable();
    table
      .enum("delivery_channel", ["in_app", "email", "sms"])
      .notNullable()
      .defaultTo("in_app");
    table
      .enum("delivery_status", ["pending", "sent", "failed"])
      .notNullable()
      .defaultTo("sent");
    table.boolean("is_read").notNullable().defaultTo(false);
    table.timestamp("read_at", { useTz: true }).nullable();
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.index(["recipient_id", "is_read", "created_at"]);
    table.index(["ticket_id"]);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("support_notifications");
  await knex.schema.dropTableIfExists("support_call_sessions");
  await knex.schema.dropTableIfExists("support_live_chat_messages");
  await knex.schema.dropTableIfExists("support_live_chats");
  await knex.raw("DROP SEQUENCE IF EXISTS support_live_chat_code_seq");
};
