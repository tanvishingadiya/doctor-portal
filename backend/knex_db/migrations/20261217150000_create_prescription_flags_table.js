exports.up = async function (knex) {
  await knex.schema.createTable("prescription_flags", (table) => {
    table.increments("id").primary();
    table
      .integer("prescription_id")
      .unsigned()
      .notNullable()
      .references("prescription_id")
      .inTable("prescriptions")
      .onDelete("CASCADE");
    table
      .integer("flagged_by")
      .unsigned()
      .nullable()
      .references("id")
      .inTable("users")
      .onDelete("SET NULL");
    table.text("reason").notNullable();
    table
      .timestamp("created_at", { useTz: true })
      .notNullable()
      .defaultTo(knex.fn.now());

    table.index(["prescription_id", "created_at"], "idx_prescription_flags_rx_created");
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("prescription_flags");
};
