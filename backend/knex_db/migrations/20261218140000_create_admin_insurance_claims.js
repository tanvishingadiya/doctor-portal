exports.up = async (knex) => {
  await knex.schema.createTable("admin_insurance_claims", (table) => {
    table.bigIncrements("id").primary();
    table.string("claim_number", 100).notNullable().unique();
    table.integer("patient_invoice_id").unsigned().notNullable()
      .references("id").inTable("invoices").onDelete("RESTRICT");
    table.integer("insurance_id").unsigned().notNullable()
      .references("id").inTable("insurances").onDelete("RESTRICT");
    table.integer("patient_id").unsigned().notNullable()
      .references("patient_id").inTable("patient").onDelete("RESTRICT");
    table.integer("doctor_invoice_id").unsigned().nullable()
      .references("id").inTable("doctor_invoices").onDelete("RESTRICT");
    table.string("beneficiary_type", 10).notNullable();
    table.integer("beneficiary_patient_id").unsigned().nullable()
      .references("patient_id").inTable("patient").onDelete("RESTRICT");
    table.integer("beneficiary_doctor_id").unsigned().nullable()
      .references("doc_id").inTable("doctor").onDelete("RESTRICT");
    table.string("currency", 3).notNullable().defaultTo("INR");
    table.bigInteger("claim_amount_minor").notNullable();
    table.string("status", 20).notNullable().defaultTo("in_progress");
    table.string("verification_reference", 120).notNullable();
    table.text("verification_note").notNullable();
    table.integer("verified_by").unsigned().notNullable()
      .references("id").inTable("users").onDelete("RESTRICT");
    table.timestamp("verified_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.check("claim_amount_minor > 0", [], "admin_insurance_claims_amount_positive_check");
    table.check("currency = 'INR'", [], "admin_insurance_claims_currency_check");
    table.check("status IN ('in_progress', 'approved', 'rejected')", [], "admin_insurance_claims_status_check");
    table.check("(beneficiary_type = 'patient' AND beneficiary_patient_id = patient_id AND beneficiary_doctor_id IS NULL) OR (beneficiary_type = 'doctor' AND beneficiary_patient_id IS NULL AND beneficiary_doctor_id IS NOT NULL)", [], "admin_insurance_claims_beneficiary_check");
    table.index(["patient_invoice_id", "status"], "admin_insurance_claims_invoice_status_idx");
    table.index(["insurance_id", "status", "created_at"], "admin_insurance_claims_policy_status_idx");
  });

  await knex.schema.createTable("insurance_settlement_requests", (table) => {
    table.bigIncrements("id").primary();
    table.bigInteger("claim_id").unsigned().notNullable()
      .references("id").inTable("admin_insurance_claims").onDelete("RESTRICT");
    table.bigInteger("amount_minor").notNullable();
    table.string("status", 20).notNullable().defaultTo("pending");
    table.string("idempotency_key", 120).notNullable().unique();
    table.integer("initiated_by").unsigned().notNullable()
      .references("id").inTable("users").onDelete("RESTRICT");
    table.string("settlement_reference", 120).nullable().unique();
    table.text("failure_reason").nullable();
    table.timestamp("processing_at", { useTz: true }).nullable();
    table.timestamp("settled_at", { useTz: true }).nullable();
    table.timestamp("failed_at", { useTz: true }).nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.check("amount_minor > 0", [], "insurance_settlement_requests_amount_positive_check");
    table.check("status IN ('pending', 'processing', 'settled', 'failed')", [], "insurance_settlement_requests_status_check");
    table.index(["claim_id", "status", "created_at"], "insurance_settlement_requests_claim_status_idx");
  });

  await knex.schema.createTable("admin_insurance_claim_events", (table) => {
    table.bigIncrements("id").primary();
    table.bigInteger("claim_id").unsigned().notNullable()
      .references("id").inTable("admin_insurance_claims").onDelete("RESTRICT");
    table.integer("actor_user_id").unsigned().nullable()
      .references("id").inTable("users").onDelete("RESTRICT");
    table.string("action", 40).notNullable();
    table.string("previous_status", 20).nullable();
    table.string("new_status", 20).notNullable();
    table.bigInteger("claim_amount_minor").notNullable();
    table.string("verification_reference", 120).nullable();
    table.text("note").nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index(["claim_id", "created_at", "id"], "admin_insurance_claim_events_history_idx");
  });

  await knex.schema.createTable("insurance_settlement_events", (table) => {
    table.bigIncrements("id").primary();
    table.bigInteger("settlement_request_id").unsigned().notNullable()
      .references("id").inTable("insurance_settlement_requests").onDelete("RESTRICT");
    table.integer("actor_user_id").unsigned().nullable()
      .references("id").inTable("users").onDelete("RESTRICT");
    table.string("action", 40).notNullable();
    table.string("previous_status", 20).nullable();
    table.string("new_status", 20).notNullable();
    table.bigInteger("amount_minor").notNullable();
    table.string("settlement_reference", 120).nullable();
    table.text("note").nullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index(["settlement_request_id", "created_at", "id"], "insurance_settlement_events_history_idx");
  });

  for (const [tableName, functionName, triggerName, label] of [
    ["admin_insurance_claim_events", "reject_admin_insurance_claim_event_mutation", "admin_insurance_claim_events_immutable", "Admin Insurance Claim events"],
    ["insurance_settlement_events", "reject_insurance_settlement_event_mutation", "insurance_settlement_events_immutable", "Insurance settlement events"],
  ]) {
    await knex.raw(`CREATE FUNCTION ${functionName}() RETURNS trigger AS $$ BEGIN
      RAISE EXCEPTION '${label} are append-only';
    END; $$ LANGUAGE plpgsql;`);
    await knex.raw(`CREATE TRIGGER ${triggerName} BEFORE UPDATE OR DELETE ON ${tableName} FOR EACH ROW EXECUTE FUNCTION ${functionName}()`);
  }
};

exports.down = async (knex) => {
  await knex.raw("DROP TRIGGER IF EXISTS insurance_settlement_events_immutable ON insurance_settlement_events");
  await knex.raw("DROP TRIGGER IF EXISTS admin_insurance_claim_events_immutable ON admin_insurance_claim_events");
  await knex.schema.dropTableIfExists("insurance_settlement_events");
  await knex.raw("DROP FUNCTION IF EXISTS reject_insurance_settlement_event_mutation()");
  await knex.schema.dropTableIfExists("admin_insurance_claim_events");
  await knex.raw("DROP FUNCTION IF EXISTS reject_admin_insurance_claim_event_mutation()");
  await knex.schema.dropTableIfExists("insurance_settlement_requests");
  await knex.schema.dropTableIfExists("admin_insurance_claims");
};
