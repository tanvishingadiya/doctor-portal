exports.up = async (knex) => {
  await knex.schema.createTable("compliance_audit_logs", (table) => {
    table.increments("id").primary();
    table.integer("doc_id").unsigned().notNullable()
      .references("doc_id").inTable("doctor").onDelete("RESTRICT");
    table.integer("actor_user_id").unsigned().nullable()
      .references("id").inTable("users").onDelete("SET NULL");
    table.string("action", 80).notNullable();
    table.string("license_number_snapshot", 100).nullable();
    table.jsonb("previous_state").notNullable();
    table.jsonb("updated_state").notNullable();
    table.jsonb("metadata").nullable();
    table.timestamp("occurred_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.index(["doc_id", "occurred_at"], "idx_compliance_audit_provider_time");
    table.index(["actor_user_id", "occurred_at"], "idx_compliance_audit_actor_time");
    table.index(["action", "occurred_at"], "idx_compliance_audit_action_time");
  });
  await knex.raw(`
    CREATE FUNCTION prevent_compliance_audit_mutation() RETURNS trigger AS $$
    BEGIN
      RAISE EXCEPTION 'compliance_audit_logs is append-only';
    END;
    $$ LANGUAGE plpgsql;
    CREATE TRIGGER compliance_audit_logs_append_only
      BEFORE UPDATE OR DELETE ON compliance_audit_logs
      FOR EACH ROW EXECUTE FUNCTION prevent_compliance_audit_mutation();
  `);
};

exports.down = async (knex) => {
  await knex.raw("DROP TRIGGER IF EXISTS compliance_audit_logs_append_only ON compliance_audit_logs");
  await knex.schema.dropTableIfExists("compliance_audit_logs");
  await knex.raw("DROP FUNCTION IF EXISTS prevent_compliance_audit_mutation()");
};
