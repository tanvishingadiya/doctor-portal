exports.up = async function (knex) {
  await knex.schema.alterTable("appointments", (table) => {
    table.text("clinical_notes").nullable();
    table.string("diagnosis", 200).nullable();
    table.string("chief_complaint", 200).nullable();
  });
};

exports.down = async function (knex) {
  await knex.schema.alterTable("appointments", (table) => {
    table.dropColumn("chief_complaint");
    table.dropColumn("diagnosis");
    table.dropColumn("clinical_notes");
  });
};
