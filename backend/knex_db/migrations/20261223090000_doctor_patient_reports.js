exports.up = knex => knex.schema.createTable("doctor_patient_reports", table => {
  table.increments("id");
  table.integer("patient_id").notNullable().references("patient_id").inTable("patient");
  table.integer("provider_id").notNullable().references("id").inTable("users");
  table.string("name", 255).notNullable();
  table.string("mime", 32).notNullable();
  table.binary("content").notNullable();
  table.timestamp("uploaded_at").notNullable().defaultTo(knex.fn.now());
  table.index(["patient_id", "provider_id", "id"]);
});
exports.down = knex => knex.schema.dropTable("doctor_patient_reports");
