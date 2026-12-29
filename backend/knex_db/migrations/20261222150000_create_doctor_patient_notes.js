exports.up = async function (knex) {
  if (await knex.schema.hasTable("doctor_patient_notes")) return;
  await knex.schema.createTable("doctor_patient_notes", (table) => {
    table.increments("id").primary();
    table.integer("doctor_id").unsigned().notNullable()
      .references("doc_id").inTable("doctor").onDelete("CASCADE");
    table.integer("patient_id").unsigned().notNullable()
      .references("patient_id").inTable("patient").onDelete("CASCADE");
    table.text("note").notNullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index(["doctor_id", "patient_id", "created_at"], "doctor_patient_notes_owner_created_idx");
    table.check("length(trim(note)) between 1 and 500", [], "doctor_patient_notes_note_length_check");
  });
};

exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("doctor_patient_notes");
};
