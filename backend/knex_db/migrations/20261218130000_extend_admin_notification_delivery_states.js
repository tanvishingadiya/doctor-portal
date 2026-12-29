exports.up = async function (knex) {
  await knex.schema.alterTable("admin_notification_campaigns", (table) => {
    table.string("idempotency_key", 128).nullable();
    table.unique(["created_by_admin_id", "idempotency_key"], "admin_notification_campaigns_idempotency_unique");
  });
  await knex.raw(`
    DO $$
    DECLARE existing_check text;
    BEGIN
      FOR existing_check IN
        SELECT conname FROM pg_constraint
        WHERE conrelid = 'admin_notification_deliveries'::regclass
          AND contype = 'c'
          AND pg_get_constraintdef(oid) ILIKE '%delivery_status%'
      LOOP
        EXECUTE format('ALTER TABLE admin_notification_deliveries DROP CONSTRAINT %I', existing_check);
      END LOOP;
    END $$;
    ALTER TABLE admin_notification_deliveries
      ADD CONSTRAINT admin_notification_delivery_status_check
      CHECK (delivery_status IN ('PENDING', 'QUEUED', 'SENT', 'FAILED'));
  `);
};

exports.down = async function (knex) {
  const { rows } = await knex.raw("SELECT COUNT(*)::int AS queued_count FROM admin_notification_deliveries WHERE delivery_status = 'QUEUED'");
  if (Number(rows[0]?.queued_count || 0) > 0) {
    throw new Error("Cannot roll back Admin Notifications delivery states while QUEUED records exist; resolve queued records first.");
  }
  await knex.raw(`
    DO $$
    DECLARE existing_check text;
    BEGIN
      FOR existing_check IN
        SELECT conname FROM pg_constraint
        WHERE conrelid = 'admin_notification_deliveries'::regclass
          AND contype = 'c'
          AND pg_get_constraintdef(oid) ILIKE '%delivery_status%'
      LOOP
        EXECUTE format('ALTER TABLE admin_notification_deliveries DROP CONSTRAINT %I', existing_check);
      END LOOP;
    END $$;
    ALTER TABLE admin_notification_deliveries
      ADD CONSTRAINT admin_notification_delivery_status_legacy_check
      CHECK (delivery_status IN ('PENDING', 'SENT', 'FAILED'));
  `);
  await knex.schema.alterTable("admin_notification_campaigns", (table) => {
    table.dropUnique(["created_by_admin_id", "idempotency_key"], "admin_notification_campaigns_idempotency_unique");
    table.dropColumn("idempotency_key");
  });
};
