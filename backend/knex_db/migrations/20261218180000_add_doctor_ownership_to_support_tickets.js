/**
 * Adds the legacy Doctor Support API ownership column to the unified tickets table.
 * Keeps user_id as the canonical requester used by Patient/Admin workflows.
 * @param { import("knex").Knex } knex
 */
exports.up = async function (knex) {
  if (!(await knex.schema.hasColumn("support_tickets", "doctor_id"))) {
    await knex.schema.alterTable("support_tickets", (table) => {
      table
        .integer("doctor_id")
        .unsigned()
        .nullable()
        .references("doc_id")
        .inTable("doctor")
        .onDelete("CASCADE");
    });
  }

  await knex.raw(`
    UPDATE support_tickets t
    SET doctor_id = d.doc_id
    FROM doctor d
    WHERE d.user_id = t.user_id
      AND t.doctor_id IS NULL
  `);

  await knex.raw(`
    CREATE INDEX IF NOT EXISTS support_tickets_doctor_created_idx
    ON support_tickets (doctor_id, created_at)
  `);
  await knex.raw(`
    CREATE INDEX IF NOT EXISTS support_tickets_doctor_status_idx
    ON support_tickets (doctor_id, status)
  `);
};

exports.down = async function (knex) {
  await knex.raw("DROP INDEX IF EXISTS support_tickets_doctor_created_idx");
  await knex.raw("DROP INDEX IF EXISTS support_tickets_doctor_status_idx");
  if (await knex.schema.hasColumn("support_tickets", "doctor_id")) {
    await knex.schema.alterTable("support_tickets", (table) => {
      table.dropColumn("doctor_id");
    });
  }
};
