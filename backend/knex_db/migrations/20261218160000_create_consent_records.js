exports.up = async (knex) => {
  await knex.schema.createTable("consent_records", (table) => {
    table.increments("id").primary();
    table.integer("patient_id").unsigned().notNullable()
      .references("patient_id").inTable("patient").onDelete("RESTRICT");
    table.integer("doc_id").unsigned().nullable()
      .references("doc_id").inTable("doctor").onDelete("RESTRICT");
    table.integer("appointment_id").unsigned().nullable()
      .references("id").inTable("appointments").onDelete("RESTRICT");
    table.string("consent_type", 50).notNullable();
    table.string("consultation_type", 50).nullable();
    table.string("consent_status", 20).notNullable();
    table.timestamp("event_at", { useTz: true }).notNullable();
    table.text("purpose").notNullable();
    table.jsonb("device_info").nullable();
    table.string("source", 100).notNullable();
    table.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    table.check("consent_status IN ('accepted', 'declined', 'withdrawn', 'revoked')", [], "consent_records_status_check");
    table.index(["patient_id", "event_at"], "idx_consent_records_patient_event");
    table.index(["doc_id", "event_at"], "idx_consent_records_doctor_event");
    table.index(["appointment_id"], "idx_consent_records_appointment");
    table.index(["consent_type", "consent_status", "event_at"], "idx_consent_records_type_status_event");
  });
  await knex.raw(`
    CREATE FUNCTION prevent_consent_record_mutation() RETURNS trigger AS $$
    BEGIN
      RAISE EXCEPTION 'consent_records is append-only; record a new consent event';
    END;
    $$ LANGUAGE plpgsql;
    CREATE TRIGGER consent_records_append_only
      BEFORE UPDATE OR DELETE ON consent_records
      FOR EACH ROW EXECUTE FUNCTION prevent_consent_record_mutation();
  `);
};

exports.down = async (knex) => {
  await knex.raw("DROP TRIGGER IF EXISTS consent_records_append_only ON consent_records");
  await knex.schema.dropTableIfExists("consent_records");
  await knex.raw("DROP FUNCTION IF EXISTS prevent_consent_record_mutation()");
};
