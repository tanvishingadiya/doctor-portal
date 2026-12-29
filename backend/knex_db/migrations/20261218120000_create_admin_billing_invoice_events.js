exports.up = async (knex) => {
  await knex.schema.createTable("admin_billing_invoice_events", (table) => {
    table.bigIncrements("id").primary();
    table.integer("invoice_id").unsigned().nullable()
      .references("id").inTable("invoices").onDelete("SET NULL");
    table.string("event", 100).notNullable();
    table.timestamp("occurred_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.string("status", 30).notNullable();
    table.string("related_transaction_id", 120).nullable();
    table.integer("actor_user_id").unsigned().nullable()
      .references("id").inTable("users").onDelete("SET NULL");
    table.check("invoice_id IS NOT NULL OR related_transaction_id IS NOT NULL", [], "admin_billing_invoice_event_reference_check");
    table.index(["invoice_id", "occurred_at", "id"], "admin_billing_invoice_events_invoice_time_idx");
    table.index(["related_transaction_id", "occurred_at"], "admin_billing_invoice_events_transaction_time_idx");
  });

  // Keep the event history append-only even if later code adds generic update/delete paths.
  await knex.raw(`
    CREATE FUNCTION reject_admin_billing_invoice_event_mutation()
    RETURNS trigger AS $$
    BEGIN
      IF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'Admin Billing invoice events are append-only';
      END IF;
      IF NEW.event IS DISTINCT FROM OLD.event
        OR NEW.occurred_at IS DISTINCT FROM OLD.occurred_at
        OR NEW.status IS DISTINCT FROM OLD.status
        OR NEW.related_transaction_id IS DISTINCT FROM OLD.related_transaction_id
        OR (NEW.invoice_id IS DISTINCT FROM OLD.invoice_id AND NEW.invoice_id IS NOT NULL)
        OR (NEW.actor_user_id IS DISTINCT FROM OLD.actor_user_id AND NEW.actor_user_id IS NOT NULL) THEN
        RAISE EXCEPTION 'Admin Billing invoice events are append-only';
      END IF;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);
  await knex.raw(`
    CREATE TRIGGER admin_billing_invoice_events_immutable
    BEFORE UPDATE OR DELETE ON admin_billing_invoice_events
    FOR EACH ROW EXECUTE FUNCTION reject_admin_billing_invoice_event_mutation();
  `);
};

exports.down = async (knex) => {
  await knex.raw("DROP TRIGGER IF EXISTS admin_billing_invoice_events_immutable ON admin_billing_invoice_events");
  await knex.schema.dropTableIfExists("admin_billing_invoice_events");
  await knex.raw("DROP FUNCTION IF EXISTS reject_admin_billing_invoice_event_mutation()");
};
