exports.up = async function (knex) {
  if (await knex.schema.hasTable("notifications")) return;
  await knex.schema.createTable("notifications", (table) => {
    table.increments("id").primary();
    table.integer("recipient_user_id").unsigned().notNullable()
      .references("id").inTable("users").onDelete("CASCADE");
    table.string("category", 40).notNullable();
    table.string("type", 40).notNullable();
    table.string("title", 160).notNullable();
    table.text("message").notNullable();
    table.string("target_path", 500).nullable();
    table.jsonb("target_state").nullable();
    table.string("source_module", 60).nullable();
    table.string("source_id", 100).nullable();
    table.string("dedupe_key", 160).nullable().unique("notifications_dedupe_key_unique");
    table.boolean("is_read").notNullable().defaultTo(false);
    table.timestamp("read_at", { useTz: true }).nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(["recipient_user_id", "created_at"], "notifications_recipient_created_idx");
    table.index(["recipient_user_id", "category", "created_at"], "notifications_recipient_category_created_idx");
    table.index(["recipient_user_id", "is_read"], "notifications_recipient_read_idx");
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("notifications");
};
