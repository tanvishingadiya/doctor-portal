exports.up = async knex => {
  if (!(await knex.schema.hasTable("appointments"))) return;
  await knex.raw(`
    ALTER TABLE appointments
      ADD COLUMN IF NOT EXISTS rejection_reason varchar(255),
      ADD COLUMN IF NOT EXISTS rejection_notes text,
      ADD COLUMN IF NOT EXISTS responded_at timestamptz
  `);
};

// Shared with the portal migration. Preserve existing response history on rollback.
exports.down = async () => {};
