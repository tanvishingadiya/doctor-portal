exports.up = async function (knex) {
  await knex.schema.alterTable("patient", (table) => {
    table
      .integer("assigned_doctor_id")
      .unsigned()
      .nullable()
      .references("doc_id")
      .inTable("doctor")
      .onDelete("SET NULL");
    table.index("assigned_doctor_id", "patient_assigned_doctor_idx");
  });
};

exports.down = async function (knex) {
  await knex.schema.alterTable("patient", (table) => {
    table.dropIndex("assigned_doctor_id", "patient_assigned_doctor_idx");
    table.dropColumn("assigned_doctor_id");
  });
};
