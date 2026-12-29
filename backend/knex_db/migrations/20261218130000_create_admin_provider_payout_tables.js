exports.up = async (knex) => {
  await knex.schema.createTable("provider_payouts", (table) => {
    table.bigIncrements("id").primary();
    table.integer("doctor_id").unsigned().notNullable()
      .references("doc_id").inTable("doctor").onDelete("RESTRICT");
    table.string("currency", 3).notNullable();
    table.bigInteger("amount_minor").notNullable();
    table.string("status", 20).notNullable().defaultTo("pending");
    table.string("idempotency_key", 120).notNullable().unique();
    table.integer("initiated_by").unsigned().notNullable()
      .references("id").inTable("users").onDelete("RESTRICT");
    table.string("settlement_reference", 100).nullable().unique();
    table.text("failure_reason").nullable();
    table.timestamp("processing_at", { useTz: true }).nullable();
    table.timestamp("settled_at", { useTz: true }).nullable();
    table.timestamp("failed_at", { useTz: true }).nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.check("amount_minor > 0", [], "provider_payouts_amount_positive_check");
    table.check("currency ~ '^[A-Z]{3}$'", [], "provider_payouts_currency_check");
    table.check("status IN ('pending', 'processing', 'settled', 'failed')", [], "provider_payouts_status_check");
    table.index(["doctor_id", "currency", "status", "created_at"], "provider_payouts_provider_status_idx");
  });

  await knex.schema.createTable("provider_payout_allocations", (table) => {
    table.bigIncrements("id").primary();
    table.bigInteger("payout_id").unsigned().notNullable()
      .references("id").inTable("provider_payouts").onDelete("RESTRICT");
    table.integer("doctor_invoice_id").unsigned().notNullable()
      .references("id").inTable("doctor_invoices").onDelete("RESTRICT");
    table.bigInteger("allocated_minor").notNullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.check("allocated_minor > 0", [], "provider_payout_allocations_positive_check");
    table.unique(["payout_id", "doctor_invoice_id"], { indexName: "provider_payout_allocations_payout_invoice_unique" });
    table.index(["doctor_invoice_id", "payout_id"], "provider_payout_allocations_invoice_idx");
  });

  await knex.schema.createTable("provider_payout_events", (table) => {
    table.bigIncrements("id").primary();
    table.bigInteger("payout_id").unsigned().notNullable()
      .references("id").inTable("provider_payouts").onDelete("RESTRICT");
    table.integer("actor_user_id").unsigned().nullable()
      .references("id").inTable("users").onDelete("SET NULL");
    table.string("action", 40).notNullable();
    table.string("previous_status", 20).nullable();
    table.string("new_status", 20).notNullable();
    table.bigInteger("amount_minor").notNullable();
    table.string("settlement_reference", 120).nullable();
    table.text("note").nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index(["payout_id", "created_at", "id"], "provider_payout_events_history_idx");
  });

  await knex.raw(`
    CREATE FUNCTION reject_provider_payout_event_mutation()
    RETURNS trigger AS $$
    BEGIN
      IF TG_OP = 'DELETE' THEN
        RAISE EXCEPTION 'Provider payout events are append-only';
      END IF;
      IF NEW.payout_id IS DISTINCT FROM OLD.payout_id
        OR NEW.action IS DISTINCT FROM OLD.action
        OR NEW.previous_status IS DISTINCT FROM OLD.previous_status
        OR NEW.new_status IS DISTINCT FROM OLD.new_status
        OR NEW.amount_minor IS DISTINCT FROM OLD.amount_minor
        OR NEW.settlement_reference IS DISTINCT FROM OLD.settlement_reference
        OR NEW.note IS DISTINCT FROM OLD.note
        OR NEW.created_at IS DISTINCT FROM OLD.created_at
        OR (NEW.actor_user_id IS DISTINCT FROM OLD.actor_user_id AND NEW.actor_user_id IS NOT NULL) THEN
        RAISE EXCEPTION 'Provider payout events are append-only';
      END IF;
      RETURN NEW;
    END;
    $$ LANGUAGE plpgsql;
  `);
  await knex.raw(`
    CREATE TRIGGER provider_payout_events_immutable
    BEFORE UPDATE OR DELETE ON provider_payout_events
    FOR EACH ROW EXECUTE FUNCTION reject_provider_payout_event_mutation();
  `);
};

exports.down = async (knex) => {
  await knex.raw("DROP TRIGGER IF EXISTS provider_payout_events_immutable ON provider_payout_events");
  await knex.schema.dropTableIfExists("provider_payout_events");
  await knex.raw("DROP FUNCTION IF EXISTS reject_provider_payout_event_mutation()");
  await knex.schema.dropTableIfExists("provider_payout_allocations");
  await knex.schema.dropTableIfExists("provider_payouts");
};
