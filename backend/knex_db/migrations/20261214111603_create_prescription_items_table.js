exports.up = async function (knex) {
  if (!(await knex.schema.hasTable("prescription_items"))) {
    await knex.schema.createTable("prescription_items", (table) => {

    // Primary Key
    table.increments("item_id").primary();

    // Prescription Foreign Key
    table.integer("prescription_id")
      .notNullable()
      .references("prescription_id")
      .inTable("prescriptions")
      .onUpdate("CASCADE")
      .onDelete("CASCADE");

    // Medicine Details
    table.string("medicine_name", 200)
      .notNullable();

    table.string("dosage", 100).nullable();

    table.string("frequency", 100).nullable();

    table.string("duration", 100).nullable();

    table.text("instructions").nullable();

    // Timestamps
    table.timestamps(true, true);

    // Index
    table.index("prescription_id");

    });
  }

};


exports.down = async function (knex) {

  await knex.schema.dropTableIfExists("prescription_items");

};
