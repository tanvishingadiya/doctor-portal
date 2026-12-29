exports.up = async function (knex) {
  if (await knex.schema.hasTable("patient_insurance")) return;
  await knex.schema.createTable("patient_insurance", (table) => {
    table.increments("id").primary();
    table.integer("patient_id").unsigned().notNullable().unique()
      .references("patient_id").inTable("patient").onDelete("CASCADE");
    table.string("insurance_number", 255).nullable();
    table.string("policy_holder", 255).nullable();
    table.string("coverage_type", 100).nullable();
    table.date("valid_from").nullable();
    table.date("valid_until").nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("patient_insurance");
};
