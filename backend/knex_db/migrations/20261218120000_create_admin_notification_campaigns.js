exports.up = async function (knex) {
  await knex.schema.createTable("admin_notification_campaigns", (table) => {
    table.increments("id").primary();
    table.integer("created_by_admin_id").unsigned().notNullable().references("id").inTable("users").onDelete("RESTRICT");
    table.string("title", 150).notNullable();
    table.text("message").notNullable();
    table.string("audience", 32).notNullable();
    table.jsonb("region").nullable();
    table.jsonb("channels").notNullable();
    table.integer("recipient_count").notNullable().defaultTo(0);
    table.string("status", 32).notNullable().defaultTo("PENDING");
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("completed_at", { useTz: true }).nullable();
    table.check("audience IN ('ALL_USERS', 'PROVIDERS', 'PATIENTS', 'SPECIFIC_REGION')");
    table.check("status IN ('PENDING', 'SENDING', 'COMPLETED', 'COMPLETED_WITH_FAILURES')");
    table.check("recipient_count >= 0");
    table.index(["created_by_admin_id", "created_at"], "admin_notification_campaigns_owner_created_idx");
  });
  await knex.schema.createTable("admin_notification_deliveries", (table) => {
    table.increments("id").primary();
    table.integer("campaign_id").unsigned().notNullable().references("id").inTable("admin_notification_campaigns").onDelete("CASCADE");
    table.integer("recipient_user_id").unsigned().notNullable().references("id").inTable("users").onDelete("CASCADE");
    table.string("channel", 16).notNullable();
    table.string("delivery_status", 16).notNullable();
    table.string("failure_code", 64).nullable();
    table.timestamp("attempted_at", { useTz: true }).nullable();
    table.timestamp("delivered_at", { useTz: true }).nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.unique(["campaign_id", "recipient_user_id", "channel"], "admin_notification_delivery_unique");
    table.index(["campaign_id", "channel", "delivery_status"], "admin_notification_delivery_summary_idx");
    table.check("channel IN ('EMAIL', 'IN_APP')");
    table.check("delivery_status IN ('PENDING', 'SENT', 'FAILED')");
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("admin_notification_deliveries");
  await knex.schema.dropTableIfExists("admin_notification_campaigns");
};
