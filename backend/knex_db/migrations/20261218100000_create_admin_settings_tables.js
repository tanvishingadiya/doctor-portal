exports.up = async function (knex) {
  await knex.schema.createTable("admin_global_settings", (table) => {
    table.string("key", 32).primary();
    table.integer("default_consultation_duration_minutes").nullable();
    table.integer("default_buffer_duration_minutes").nullable();
    table.string("platform_fee_type", 16).nullable();
    table.decimal("platform_fee_amount", 12, 2).nullable();
    table.string("currency", 3).nullable();
    table.integer("otp_expiry_minutes").notNullable().defaultTo(10);
    table.integer("otp_max_attempts").notNullable().defaultTo(5);
    table.integer("otp_resend_cooldown_seconds").notNullable().defaultTo(60);
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.check("default_consultation_duration_minutes IS NULL OR default_consultation_duration_minutes > 0");
    table.check("default_buffer_duration_minutes IS NULL OR default_buffer_duration_minutes >= 0");
    table.check("platform_fee_type IS NULL OR platform_fee_type IN ('fixed', 'percentage')");
    table.check("platform_fee_amount IS NULL OR platform_fee_amount >= 0");
    table.check("currency IS NULL OR currency ~ '^[A-Z]{3}$'");
    table.check("otp_expiry_minutes > 0 AND otp_max_attempts > 0 AND otp_resend_cooldown_seconds >= 0");
  });
  await knex.schema.createTable("admin_country_compliance_settings", (table) => {
    table.string("country_code", 2).primary();
    table.jsonb("configuration").notNullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.check("country_code ~ '^[A-Z]{2}$'");
  });
  await knex.schema.createTable("admin_personal_notification_preferences", (table) => {
    table.integer("admin_user_id").unsigned().primary().references("id").inTable("users").onDelete("CASCADE");
    table.jsonb("preferences").notNullable().defaultTo("{}");
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("admin_personal_notification_preferences");
  await knex.schema.dropTableIfExists("admin_country_compliance_settings");
  await knex.schema.dropTableIfExists("admin_global_settings");
};
