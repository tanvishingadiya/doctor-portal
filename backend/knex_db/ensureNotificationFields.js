const addColumn = async (knex, tableName, columnName, definition) => {
  if (!(await knex.schema.hasColumn(tableName, columnName))) {
    await knex.schema.alterTable(tableName, (table) => definition(table));
  }
};


module.exports = async function ensureNotificationFields(knex) {
  if (await knex.schema.hasTable("notifications")) {
    await addColumn(knex, "notifications", "user_id", (table) => table.integer("user_id").nullable());
    await addColumn(knex, "notifications", "unread", (table) => table.boolean("unread").notNullable().defaultTo(true));
    await addColumn(knex, "notifications", "recipient_user_id", (table) => table.integer("recipient_user_id").nullable());
    await addColumn(knex, "notifications", "category", (table) => table.string("category", 40).notNullable().defaultTo("Alerts"));
    await addColumn(knex, "notifications", "is_read", (table) => table.boolean("is_read").notNullable().defaultTo(false));
    await addColumn(knex, "notifications", "read_at", (table) => table.timestamp("read_at", { useTz: true }).nullable());
    await addColumn(knex, "notifications", "target_path", (table) => table.string("target_path", 255).nullable());
    await addColumn(knex, "notifications", "target_state", (table) => table.jsonb("target_state").nullable());
    await addColumn(knex, "notifications", "source_module", (table) => table.string("source_module", 80).nullable());
    await addColumn(knex, "notifications", "source_id", (table) => table.string("source_id", 100).nullable());
    await addColumn(knex, "notifications", "dedupe_key", (table) => table.string("dedupe_key", 160).nullable().unique());
    await addColumn(knex, "notifications", "updated_at", (table) => table.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now()));
    await knex.raw(`UPDATE notifications SET recipient_user_id = COALESCE(recipient_user_id, user_id),
      user_id = COALESCE(user_id, recipient_user_id), is_read = COALESCE(is_read, NOT unread), unread = COALESCE(unread, NOT is_read),
      category = CASE WHEN category <> 'Alerts' THEN category WHEN LOWER(type) IN ('appointment','request','rescheduled') THEN 'Appointments'
        WHEN LOWER(type) = 'message' THEN 'Lobby' WHEN LOWER(type) IN ('record','prescription') THEN 'Prescriptions'
        WHEN LOWER(type) = 'payment' THEN 'Payments' ELSE category END`);
    await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_notification_portal_fields() RETURNS trigger AS $$
      BEGIN
        NEW.user_id := COALESCE(NEW.user_id, NEW.recipient_user_id);
        NEW.recipient_user_id := COALESCE(NEW.recipient_user_id, NEW.user_id);
        IF NEW.category = 'Alerts' THEN
          NEW.category := CASE WHEN LOWER(COALESCE(NEW.type, '')) IN ('appointment','request','rescheduled') THEN 'Appointments'
            WHEN LOWER(COALESCE(NEW.type, '')) = 'message' THEN 'Lobby'
            WHEN LOWER(COALESCE(NEW.type, '')) IN ('record','prescription') THEN 'Prescriptions'
            WHEN LOWER(COALESCE(NEW.type, '')) = 'payment' THEN 'Payments' ELSE 'Alerts' END;
        END IF;
        IF TG_OP = 'INSERT' THEN
          NEW.is_read := NOT COALESCE(NEW.unread, false);
        ELSE
          IF NEW.unread IS DISTINCT FROM OLD.unread THEN NEW.is_read := NOT NEW.unread;
          ELSE NEW.unread := NOT NEW.is_read; END IF;
        END IF;
        NEW.unread := NOT COALESCE(NEW.is_read, false);
        RETURN NEW;
      END;
    $$ LANGUAGE plpgsql`);
    await knex.raw("DROP TRIGGER IF EXISTS doctor_notification_portal_fields_trigger ON notifications");
    await knex.raw(`CREATE TRIGGER doctor_notification_portal_fields_trigger
      BEFORE INSERT OR UPDATE ON notifications
      FOR EACH ROW EXECUTE FUNCTION sync_doctor_notification_portal_fields()`);
  }
};
