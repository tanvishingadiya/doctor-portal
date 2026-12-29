exports.up = async function (knex) {

  await knex.schema.createTable("consultations", (table) => {

    table.increments("consultation_id").primary();

    table.integer("patient_id")
      .notNullable()
      .references("patient_id")
      .inTable("patient")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");

    table.integer("doc_id")
      .notNullable()
      .references("doc_id")
      .inTable("doctor")
      .onUpdate("CASCADE")
      .onDelete("RESTRICT");

    table.timestamp("consultation_date", {
      useTz: true
    }).notNullable();

    table.text("description").nullable();

    table.string("status", 30).notNullable();

    table.boolean("is_deleted")
      .notNullable()
      .defaultTo(false);

    table.timestamp("deleted_at", {
      useTz: true
    }).nullable();

    table.timestamps(true, true);

    table.index([
      "patient_id",
      "is_deleted",
      "consultation_date"
    ]);

    table.index("doc_id");

  });

};

exports.down = async function (knex) {

  await knex.schema.dropTableIfExists("consultations");

};