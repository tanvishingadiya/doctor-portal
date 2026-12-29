exports.up = async function (knex) {
  if (await knex.schema.hasTable("doctor_availability")) return;
  return knex.schema.createTable("doctor_availability", (table) => {
    table.increments("id").primary();
    table.integer("doctor_id").notNullable()
      .references("doc_id").inTable("doctor").onDelete("CASCADE");
    table.timestamp("start_at", { useTz: true }).notNullable();
    table.timestamp("end_at", { useTz: true }).notNullable();
    table.integer("slot_duration_minutes").notNullable();
    table.integer("buffer_minutes").notNullable();
    table.integer("max_appointments").notNullable();
    table.enu("consultation_type", ["video", "audio", "in_person"]).notNullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());

    table.unique(["doctor_id", "start_at", "end_at"], { indexName: "doctor_availability_window_unique" });
    table.check("end_at > start_at");
    table.check("slot_duration_minutes > 0 AND buffer_minutes >= 0 AND max_appointments > 0");
  });
};

exports.down = function (knex) {
  return knex.schema.dropTableIfExists("doctor_availability");
};
