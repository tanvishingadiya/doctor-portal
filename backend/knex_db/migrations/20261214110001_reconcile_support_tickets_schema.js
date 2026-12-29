/**
 * Reconcile the doctor-only support schema with the shared support workflow.
 * Older migrations may have created support_tickets without requester fields
 * and support_ticket_attachments without message references.
 * @param { import("knex").Knex } knex
 */
exports.up = async function (knex) {
  await knex.raw("CREATE SEQUENCE IF NOT EXISTS support_ticket_code_seq START 1");

  if (!(await knex.schema.hasTable("support_tickets"))) {
    throw new Error("support_tickets must exist before schema reconciliation.");
  }

  const addTicketCode = !(await knex.schema.hasColumn("support_tickets", "ticket_code"));
  const addUserId = !(await knex.schema.hasColumn("support_tickets", "user_id"));
  const addAssignedAgent = !(await knex.schema.hasColumn("support_tickets", "assigned_agent_id"));
  const addResolvedAt = !(await knex.schema.hasColumn("support_tickets", "resolved_at"));
  const addClosedAt = !(await knex.schema.hasColumn("support_tickets", "closed_at"));
  const addIsDeleted = !(await knex.schema.hasColumn("support_tickets", "is_deleted"));
  const addDeletedAt = !(await knex.schema.hasColumn("support_tickets", "deleted_at"));

  if (addTicketCode || addUserId || addAssignedAgent || addResolvedAt || addClosedAt || addIsDeleted || addDeletedAt) {
    await knex.schema.alterTable("support_tickets", (table) => {
      if (addTicketCode) table.string("ticket_code", 20).nullable();
      if (addUserId) {
        table.integer("user_id").unsigned().nullable()
          .references("id").inTable("users").onDelete("RESTRICT");
      }
      if (addAssignedAgent) {
        table.integer("assigned_agent_id").unsigned().nullable()
          .references("id").inTable("users").onDelete("SET NULL");
      }
      if (addResolvedAt) table.timestamp("resolved_at", { useTz: true }).nullable();
      if (addClosedAt) table.timestamp("closed_at", { useTz: true }).nullable();
      if (addIsDeleted) table.boolean("is_deleted").notNullable().defaultTo(false);
      if (addDeletedAt) table.timestamp("deleted_at", { useTz: true }).nullable();
    });
  }

  if (await knex.schema.hasColumn("support_tickets", "doctor_id")) {
    await knex.raw(`
      UPDATE support_tickets AS ticket
      SET user_id = doctor.user_id
      FROM doctor
      WHERE ticket.doctor_id = doctor.doc_id
        AND ticket.user_id IS NULL
    `);
  }

  const missingRequester = await knex("support_tickets")
    .whereNull("user_id")
    .count({ total: "id" })
    .first();
  if (Number(missingRequester?.total || 0) > 0) {
    throw new Error("Could not map every existing support ticket to its requester.");
  }

  if (addTicketCode) {
    await knex.raw(`
      SELECT setval(
        'support_ticket_code_seq',
        COALESCE(MAX(NULLIF(regexp_replace(ticket_code, '[^0-9]', '', 'g'), '')::bigint), 0) + 1,
        false
      )
      FROM support_tickets
      WHERE ticket_code IS NOT NULL
    `);
    await knex.raw(`
      UPDATE support_tickets
      SET ticket_code = 'TCK-' || lpad(nextval('support_ticket_code_seq')::text, 3, '0')
      WHERE ticket_code IS NULL
    `);
    await knex.raw(`
      ALTER TABLE support_tickets
        ALTER COLUMN ticket_code SET DEFAULT ('TCK-' || lpad(nextval('support_ticket_code_seq')::text, 3, '0')),
        ALTER COLUMN ticket_code SET NOT NULL
    `);
    await knex.raw(`
      CREATE UNIQUE INDEX IF NOT EXISTS support_tickets_ticket_code_unique
      ON support_tickets (ticket_code)
    `);
  }

  if (addUserId) {
    await knex.raw("ALTER TABLE support_tickets ALTER COLUMN user_id SET NOT NULL");
  }

  if (await knex.schema.hasTable("support_ticket_attachments")) {
    const addMessageId = !(await knex.schema.hasColumn("support_ticket_attachments", "message_id"));
    const addStoredName = !(await knex.schema.hasColumn("support_ticket_attachments", "stored_name"));

    if (addMessageId || addStoredName) {
      await knex.schema.alterTable("support_ticket_attachments", (table) => {
        if (addMessageId) {
          table.integer("message_id").unsigned().nullable()
            .references("id").inTable("support_ticket_messages").onDelete("CASCADE");
        }
        if (addStoredName) table.string("stored_name", 255).nullable();
      });
    }

    if (addStoredName && await knex.schema.hasColumn("support_ticket_attachments", "storage_key")) {
      await knex.raw(`
        UPDATE support_ticket_attachments
        SET stored_name = storage_key
        WHERE stored_name IS NULL
      `);
    }

    await knex.raw(`
      CREATE UNIQUE INDEX IF NOT EXISTS support_ticket_attachments_stored_name_unique
      ON support_ticket_attachments (stored_name)
      WHERE stored_name IS NOT NULL
    `);
  }
};

exports.down = async function (knex) {
  // This is an idempotent compatibility migration: the columns it reconciles
  // may pre-exist on a clean install, so removing them would destroy schema/data.
};
