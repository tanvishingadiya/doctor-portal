
exports.up = async function (knex) {
  await knex.schema.createTable("doctor_availability", (table) => {

    table.increments("id").primary();

    // Reference to existing doctor
    table
      .integer("doctor_id")
      .notNullable()
      .references("doc_id")
      .inTable("doctor")
      .onDelete("CASCADE")
      .index();

    // Monday to Sunday
    table.integer("day_of_week").notNullable();

    // Consultation timings
    table.time("start_time").notNullable();

    table.time("end_time").notNullable();

    table.timestamps(true, true);

    // Valid day and time restrictions
    table.check("day_of_week BETWEEN 1 AND 7");
    table.check("end_time > start_time");

    // Prevent duplicate availability records
    table.unique([
      "doctor_id",
      "day_of_week",
      "start_time",
      "end_time"
    ]);
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("doctor_availability");
};
