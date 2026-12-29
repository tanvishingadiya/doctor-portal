// Migration for Patient Portal Notification page (notifications table)
exports.up = async function (knex) {
  // The unified doctor/patient notification migration may create this table first.
  if (await knex.schema.hasTable("notifications")) return;
  await knex.schema.createTable("notifications", (table) => {
    table.increments("id").primary();
    table
      .integer("user_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    // Types matching UI tabs & card colors: appointment, message, record, payment, system
    table.string("type", 50).notNullable().defaultTo("system");
    table.string("title", 200).notNullable();
    table.text("message").notNullable();
    table.boolean("unread").notNullable().defaultTo(true);
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.index(["user_id"], "idx_notifications_user_id");
    table.index(["user_id", "type"], "idx_notifications_user_type");
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("notifications");
};
