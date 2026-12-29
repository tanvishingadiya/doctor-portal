exports.up = async function (knex) {
  await knex.schema.createTable("otp_master", (table) => {
    table.increments("id").primary();
    table
      .integer("user_id")
      .unsigned()
      .notNullable()
      .references("id")
      .inTable("users")
      .onDelete("CASCADE");
    table.string("email", 255).notNullable();
    table.string("otp_hash", 100).notNullable();
    table.string("purpose", 32).notNullable();
    table.timestamp("expires_at", { useTz: true }).notNullable();
    table.integer("attempt_count").notNullable().defaultTo(0);
    table.boolean("is_used").notNullable().defaultTo(false);
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.index(["user_id", "purpose", "created_at"], "otp_master_user_purpose_created_idx");
    table.index(["email", "purpose"], "otp_master_email_purpose_idx");
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("otp_master");
};
