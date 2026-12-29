
exports.up = async function (knex) {
  await knex.schema.createTable("doctor_services", (table) => {

    table.increments("id").primary();

    // Reference to existing doctor
    table
      .integer("doctor_id")
      .notNullable()
      .references("doc_id")
      .inTable("doctor")
      .onDelete("CASCADE")
      .index();

    // Service information
    table.string("title", 150).notNullable();

    table.text("description").nullable();

    table.jsonb("items")
      .notNullable()
      .defaultTo("[]");

    table.timestamps(true, true);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("doctor_services");
};
