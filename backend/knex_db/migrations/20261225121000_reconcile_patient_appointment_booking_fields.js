const addColumnIfMissing = async (knex, name, define) => {
  if (!(await knex.schema.hasColumn("appointments", name))) {
    await knex.schema.alterTable("appointments", (table) => define(table));
  }
};

exports.up = async function (knex) {
  if (!(await knex.schema.hasTable("appointments"))) return;

  // Older portal migrations skipped these fields when the doctor portal had
  // already created the shared appointments table. Add them safely in place.
  await addColumnIfMissing(knex, "visit_for", (table) =>
    table.string("visit_for", 16).notNullable().defaultTo("myself"));
  await addColumnIfMissing(knex, "dependent_name", (table) =>
    table.string("dependent_name", 120).nullable());
  await addColumnIfMissing(knex, "contact_phone", (table) =>
    table.string("contact_phone", 32).nullable());
  await addColumnIfMissing(knex, "contact_email", (table) =>
    table.string("contact_email", 255).nullable());
  await addColumnIfMissing(knex, "guest_email", (table) =>
    table.string("guest_email", 255).nullable());
};

// These columns may already be owned by an earlier patient-portal migration
// on a fresh database, so rollback must not remove them.
exports.down = async function () {};