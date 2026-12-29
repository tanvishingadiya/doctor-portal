const ensureNotificationFields = require("../ensureNotificationFields");
const addColumn = async (knex, tableName, columnName, definition) => {
  if (!(await knex.schema.hasColumn(tableName, columnName))) {
    await knex.schema.alterTable(tableName, (table) => definition(table));
  }
};

const relationKind = async (knex, name) => {
  const result = await knex.raw(
    "SELECT c.relkind FROM pg_class c WHERE c.oid = to_regclass(?)",
    [`public.${name}`]
  );
  return result.rows[0]?.relkind || null;
};

exports.up = async function (knex) {
  if (await knex.schema.hasTable("appointments")) {
    await addColumn(knex, "appointments", "doctor_id", (table) => table.integer("doctor_id").unsigned().nullable());
    await addColumn(knex, "appointments", "doc_id", (table) => table.integer("doc_id").unsigned().nullable());
    await addColumn(knex, "appointments", "technical_logs", (table) => table.jsonb("technical_logs").notNullable().defaultTo(knex.raw("'[]'::jsonb")));
    await addColumn(knex, "appointments", "consent_status", (table) => table.string("consent_status", 50).notNullable().defaultTo("Confirmed"));
    await addColumn(knex, "appointments", "cancelled_by", (table) => table.integer("cancelled_by").unsigned().nullable());
    await addColumn(knex, "appointments", "cancellation_notes", (table) => table.text("cancellation_notes").nullable());
    await addColumn(knex, "appointments", "rejection_reason", (table) => table.string("rejection_reason", 255).nullable());
    await addColumn(knex, "appointments", "rejection_notes", (table) => table.text("rejection_notes").nullable());
    await addColumn(knex, "appointments", "responded_at", (table) => table.timestamp("responded_at", { useTz: true }).nullable());
    await addColumn(knex, "appointments", "clinical_notes", (table) => table.text("clinical_notes").nullable());
    await addColumn(knex, "appointments", "diagnosis", (table) => table.string("diagnosis", 200).nullable());
    await addColumn(knex, "appointments", "chief_complaint", (table) => table.string("chief_complaint", 200).nullable());

    await knex.raw("UPDATE appointments SET doctor_id = COALESCE(doctor_id, doc_id), doc_id = COALESCE(doc_id, doctor_id)");
    await knex.raw("ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_status_check");
    await knex.raw("ALTER TABLE appointments DROP CONSTRAINT IF EXISTS appointments_consultation_type_check");
    await knex.raw(`UPDATE appointments SET status = CASE LOWER(REPLACE(REPLACE(TRIM(status), ' ', '_'), '-', '_'))
      WHEN 'pending_review' THEN 'pending' WHEN 'pending' THEN 'pending' WHEN 'needs_info' THEN 'needs_info'
      WHEN 'confirmed' THEN 'confirmed' WHEN 'upcoming' THEN 'confirmed' WHEN 'waiting' THEN 'waiting'
      WHEN 'in_progress' THEN 'in_progress' WHEN 'completed' THEN 'completed' WHEN 'cancelled' THEN 'cancelled'
      WHEN 'canceled' THEN 'cancelled' WHEN 'rejected' THEN 'rejected' WHEN 'no_show' THEN 'no_show'
      ELSE 'pending' END`);
    await knex.raw(`UPDATE appointments SET consultation_type = CASE
      WHEN LOWER(consultation_type) LIKE 'audio%' THEN 'audio'
      WHEN LOWER(consultation_type) LIKE 'chat%' THEN 'chat'
      ELSE 'video' END`);
    await knex.raw("ALTER TABLE appointments ADD CONSTRAINT appointments_status_check CHECK (status IN ('pending','needs_info','confirmed','rejected','waiting','in_progress','completed','cancelled','no_show'))");
    await knex.raw("ALTER TABLE appointments ADD CONSTRAINT appointments_consultation_type_check CHECK (consultation_type IN ('video','audio','chat'))");
    await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_appointment_portal_fields() RETURNS trigger AS $$
      BEGIN
        IF TG_OP = 'UPDATE' AND NEW.doctor_id IS DISTINCT FROM OLD.doctor_id THEN
          NEW.doc_id := NEW.doctor_id;
        ELSIF TG_OP = 'UPDATE' AND NEW.doc_id IS DISTINCT FROM OLD.doc_id THEN
          NEW.doctor_id := NEW.doc_id;
        ELSE
          NEW.doctor_id := COALESCE(NEW.doctor_id, NEW.doc_id);
          NEW.doc_id := COALESCE(NEW.doc_id, NEW.doctor_id);
        END IF;
        NEW.status := CASE LOWER(REPLACE(REPLACE(TRIM(COALESCE(NEW.status, 'pending')), ' ', '_'), '-', '_'))
          WHEN 'pending_review' THEN 'pending' WHEN 'pending' THEN 'pending' WHEN 'needs_info' THEN 'needs_info'
          WHEN 'confirmed' THEN 'confirmed' WHEN 'upcoming' THEN 'confirmed' WHEN 'waiting' THEN 'waiting'
          WHEN 'in_progress' THEN 'in_progress' WHEN 'completed' THEN 'completed' WHEN 'cancelled' THEN 'cancelled'
          WHEN 'canceled' THEN 'cancelled' WHEN 'rejected' THEN 'rejected' WHEN 'no_show' THEN 'no_show'
          ELSE 'pending' END;
        NEW.consultation_type := CASE
          WHEN LOWER(COALESCE(NEW.consultation_type, 'video')) LIKE 'audio%' THEN 'audio'
          WHEN LOWER(COALESCE(NEW.consultation_type, 'video')) LIKE 'chat%' THEN 'chat'
          ELSE 'video' END;
        NEW.technical_logs := COALESCE(NEW.technical_logs, '[]'::jsonb);
        RETURN NEW;
      END;
    $$ LANGUAGE plpgsql`);
    await knex.raw("DROP TRIGGER IF EXISTS doctor_appointments_portal_fields_trigger ON appointments");
    await knex.raw(`CREATE TRIGGER doctor_appointments_portal_fields_trigger
      BEFORE INSERT OR UPDATE ON appointments
      FOR EACH ROW EXECUTE FUNCTION sync_doctor_appointment_portal_fields()`);
  }

  if (await knex.schema.hasTable("appointment_messages")) {
    await addColumn(knex, "appointment_messages", "message", (table) => table.text("message").nullable());
    await addColumn(knex, "appointment_messages", "message_text", (table) => table.text("message_text").nullable());
    await addColumn(knex, "appointment_messages", "sender_role", (table) => table.string("sender_role", 20).notNullable().defaultTo("patient"));
    const hasId = await knex.schema.hasColumn("appointment_messages", "id");
    const hasMessageId = await knex.schema.hasColumn("appointment_messages", "message_id");
    if (hasId && !hasMessageId) await knex.raw("ALTER TABLE appointment_messages ADD COLUMN message_id INTEGER GENERATED ALWAYS AS (id) STORED UNIQUE");
    if (await knex.schema.hasColumn("appointment_messages", "message")) {
      await knex.raw("ALTER TABLE appointment_messages ALTER COLUMN message DROP NOT NULL");
      await knex.raw("UPDATE appointment_messages SET message_text = COALESCE(message_text, message)");
    }
    await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_appointment_message_fields() RETURNS trigger AS $$
      BEGIN
        NEW.message := COALESCE(NEW.message, NEW.message_text);
        NEW.message_text := COALESCE(NEW.message_text, NEW.message);
        NEW.sender_role := COALESCE(NULLIF(NEW.sender_role, ''), 'patient');
        RETURN NEW;
      END;
    $$ LANGUAGE plpgsql`);
    await knex.raw("DROP TRIGGER IF EXISTS doctor_appointment_message_fields_trigger ON appointment_messages");
    await knex.raw(`CREATE TRIGGER doctor_appointment_message_fields_trigger
      BEFORE INSERT OR UPDATE ON appointment_messages
      FOR EACH ROW EXECUTE FUNCTION sync_doctor_appointment_message_fields()`);
  }

  if (await knex.schema.hasTable("prescriptions")) {
    await addColumn(knex, "prescriptions", "doctor_id", (table) => table.integer("doctor_id").unsigned().nullable());
    await addColumn(knex, "prescriptions", "doc_id", (table) => table.integer("doc_id").unsigned().nullable());
    await addColumn(knex, "prescriptions", "prescription_code", table => table.string("prescription_code", 30).nullable().unique());
    await addColumn(knex, "prescriptions", "deleted_at", table => table.timestamp("deleted_at", { useTz: true }).nullable());
    await addColumn(knex, "prescriptions", "expiry_date", (table) => table.date("expiry_date").nullable());
    await addColumn(knex, "prescriptions", "notes", (table) => table.text("notes").nullable());
    await addColumn(knex, "prescriptions", "is_deleted", (table) => table.boolean("is_deleted").notNullable().defaultTo(false));
    if (!(await knex.schema.hasColumn("prescriptions", "prescription_id"))) {
      await knex.raw("ALTER TABLE prescriptions ADD COLUMN prescription_id INTEGER GENERATED ALWAYS AS (id) STORED UNIQUE");
    }
    if (!(await knex.schema.hasColumn("prescriptions", "id"))) {
      await knex.raw("ALTER TABLE prescriptions ADD COLUMN id INTEGER GENERATED ALWAYS AS (prescription_id) STORED UNIQUE");
    }
    await addColumn(knex, "prescriptions", "prescription_date", (table) => table.timestamp("prescription_date", { useTz: true }).nullable());
    await knex.raw("UPDATE prescriptions SET doctor_id = COALESCE(doctor_id, doc_id), doc_id = COALESCE(doc_id, doctor_id), prescription_date = COALESCE(prescription_date, created_at), notes = COALESCE(notes, clinical_notes)");
    await knex.raw("ALTER TABLE prescriptions DROP CONSTRAINT IF EXISTS prescriptions_status_check");
    await knex.raw("UPDATE prescriptions SET status = LOWER(COALESCE(status, 'active'))");
    await knex.raw("ALTER TABLE prescriptions ADD CONSTRAINT prescriptions_status_check CHECK (status IN ('active','cancelled'))");
    await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_prescription_portal_fields() RETURNS trigger AS $$
      BEGIN
        IF TG_OP = 'UPDATE' AND NEW.doctor_id IS DISTINCT FROM OLD.doctor_id THEN
          NEW.doc_id := NEW.doctor_id;
        ELSIF TG_OP = 'UPDATE' AND NEW.doc_id IS DISTINCT FROM OLD.doc_id THEN
          NEW.doctor_id := NEW.doc_id;
        ELSE
          NEW.doctor_id := COALESCE(NEW.doctor_id, NEW.doc_id);
          NEW.doc_id := COALESCE(NEW.doc_id, NEW.doctor_id);
        END IF;
        NEW.status := LOWER(COALESCE(NEW.status, 'active'));
        NEW.prescription_date := COALESCE(NEW.prescription_date, NEW.created_at, NOW());
        NEW.notes := COALESCE(NEW.notes, NEW.clinical_notes);
        NEW.is_deleted := COALESCE(NEW.is_deleted, false);
        RETURN NEW;
      END;
    $$ LANGUAGE plpgsql`);
    await knex.raw("DROP TRIGGER IF EXISTS doctor_prescription_portal_fields_trigger ON prescriptions");
    await knex.raw(`CREATE TRIGGER doctor_prescription_portal_fields_trigger
      BEFORE INSERT OR UPDATE ON prescriptions
      FOR EACH ROW EXECUTE FUNCTION sync_doctor_prescription_portal_fields()`);
  }

  if (await knex.schema.hasTable("prescription_medications")) {
    const kind = await relationKind(knex, "prescription_items");
    if (!kind) {
      await knex.raw(`CREATE VIEW prescription_items AS
        SELECT pm.id AS item_id, pm.prescription_id, pm.name AS medicine_name, pm.dosage, pm.frequency,
          pm.duration, pm.instructions, pm.created_at, pm.updated_at
        FROM prescription_medications pm`);
    } else if (["r", "p"].includes(kind)) {
      await addColumn(knex, "prescription_items", "doctor_medication_id", (table) => table.integer("doctor_medication_id").nullable());
      await knex.raw("CREATE UNIQUE INDEX IF NOT EXISTS prescription_items_doctor_medication_idx ON prescription_items (doctor_medication_id) WHERE doctor_medication_id IS NOT NULL");
      await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_prescription_item() RETURNS trigger AS $$
        BEGIN
          IF TG_OP = 'DELETE' THEN
            DELETE FROM prescription_items WHERE doctor_medication_id = OLD.id;
            RETURN OLD;
          END IF;
          INSERT INTO prescription_items (doctor_medication_id, prescription_id, medicine_name, dosage, frequency, duration, instructions)
          VALUES (NEW.id, NEW.prescription_id, NEW.name, NEW.dosage, NEW.frequency, NEW.duration, NEW.instructions)
          ON CONFLICT (doctor_medication_id) WHERE doctor_medication_id IS NOT NULL DO UPDATE SET prescription_id = EXCLUDED.prescription_id,
            medicine_name = EXCLUDED.medicine_name, dosage = EXCLUDED.dosage, frequency = EXCLUDED.frequency,
            duration = EXCLUDED.duration, instructions = EXCLUDED.instructions;
          RETURN NEW;
        END;
      $$ LANGUAGE plpgsql`);
      await knex.raw("DROP TRIGGER IF EXISTS doctor_prescription_item_sync_trigger ON prescription_medications");
      await knex.raw(`CREATE TRIGGER doctor_prescription_item_sync_trigger
        AFTER INSERT OR UPDATE OR DELETE ON prescription_medications
        FOR EACH ROW EXECUTE FUNCTION sync_doctor_prescription_item()`);
      await knex.raw(`INSERT INTO prescription_items
        (doctor_medication_id, prescription_id, medicine_name, dosage, frequency, duration, instructions)
        SELECT id, prescription_id, name, dosage, frequency, duration, instructions FROM prescription_medications
        ON CONFLICT (doctor_medication_id) WHERE doctor_medication_id IS NOT NULL DO NOTHING`);
    }
  }

  if (await knex.schema.hasTable("lab_orders")) {
    await addColumn(knex, "lab_orders", "doctor_id", (table) => table.integer("doctor_id").unsigned().nullable());
    await addColumn(knex, "lab_orders", "doc_id", (table) => table.integer("doc_id").unsigned().nullable());
    await addColumn(knex, "lab_orders", "test", (table) => table.string("test", 80).nullable());
    await addColumn(knex, "lab_orders", "category", (table) => table.string("category", 24).notNullable().defaultTo("Lab"));
    await addColumn(knex, "lab_orders", "lab_partner", (table) => table.string("lab_partner", 100).nullable());
    await addColumn(knex, "lab_orders", "deleted_at", table => table.timestamp("deleted_at", { useTz: true }).nullable());
    await addColumn(knex, "lab_orders", "priority", (table) => table.string("priority", 16).notNullable().defaultTo("Routine"));
    await addColumn(knex, "lab_orders", "result", (table) => table.string("result", 32).nullable());
    await addColumn(knex, "lab_orders", "report_file_name", (table) => table.string("report_file_name", 255).nullable());
    await addColumn(knex, "lab_orders", "report_storage_key", (table) => table.string("report_storage_key", 100).nullable().unique());
    await addColumn(knex, "lab_orders", "report_mime_type", (table) => table.string("report_mime_type", 100).nullable());
    await addColumn(knex, "lab_orders", "ordered_at", (table) => table.timestamp("ordered_at", { useTz: true }).nullable());
    await addColumn(knex, "lab_orders", "report_ready_at", (table) => table.timestamp("report_ready_at", { useTz: true }).nullable());
    await addColumn(knex, "lab_orders", "prescription_id", (table) => table.integer("prescription_id").unsigned().nullable());
    await addColumn(knex, "lab_orders", "is_deleted", (table) => table.boolean("is_deleted").notNullable().defaultTo(false));
    if (!(await knex.schema.hasColumn("lab_orders", "id"))) await knex.raw("ALTER TABLE lab_orders ADD COLUMN id INTEGER GENERATED ALWAYS AS (lab_order_id) STORED UNIQUE");
    if (!(await knex.schema.hasColumn("lab_orders", "lab_order_id"))) await knex.raw("ALTER TABLE lab_orders ADD COLUMN lab_order_id INTEGER GENERATED ALWAYS AS (id) STORED UNIQUE");
    await addColumn(knex, "lab_orders", "test_name", (table) => table.string("test_name", 200).nullable());
    await addColumn(knex, "lab_orders", "lab_name", (table) => table.string("lab_name", 200).nullable());
    await addColumn(knex, "lab_orders", "order_date", (table) => table.timestamp("order_date", { useTz: true }).nullable());
    await addColumn(knex, "lab_orders", "sample_type", (table) => table.string("sample_type", 100).nullable());
    await addColumn(knex, "lab_orders", "sample_scheduled_at", (table) => table.timestamp("sample_scheduled_at", { useTz: true }).nullable());
    await addColumn(knex, "lab_orders", "rescheduled_at", (table) => table.timestamp("rescheduled_at", { useTz: true }).nullable());
    await addColumn(knex, "lab_orders", "reschedule_reason", (table) => table.text("reschedule_reason").nullable());
    await knex.raw("UPDATE lab_orders SET doctor_id = COALESCE(doctor_id, doc_id), doc_id = COALESCE(doc_id, doctor_id), test = COALESCE(test, test_name), test_name = COALESCE(test_name, test), lab_partner = COALESCE(lab_partner, lab_name), lab_name = COALESCE(lab_name, lab_partner), ordered_at = COALESCE(ordered_at, order_date, created_at), order_date = COALESCE(order_date, ordered_at, created_at)");
    await knex.raw(`UPDATE lab_orders SET status = CASE LOWER(REPLACE(REPLACE(TRIM(COALESCE(status, 'ordered')), ' ', '_'), '-', '_'))
      WHEN 'ordered' THEN 'ordered' WHEN 'sample_scheduled' THEN 'sample_scheduled' WHEN 'sample_collected' THEN 'sample_collected'
      WHEN 'processing' THEN 'processing' WHEN 'report_ready' THEN 'report_ready' WHEN 'delivered' THEN 'delivered'
      WHEN 'cancelled' THEN 'cancelled' WHEN 'canceled' THEN 'cancelled' ELSE 'ordered' END,
      priority = CASE WHEN LOWER(COALESCE(priority, 'routine')) = 'urgent' THEN 'Urgent' ELSE 'Routine' END,
      category = CASE WHEN LOWER(COALESCE(category, 'lab')) = 'imaging' THEN 'Imaging' WHEN LOWER(COALESCE(category, 'lab')) = 'other' THEN 'Other' ELSE 'Lab' END`);
    await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_lab_order_portal_fields() RETURNS trigger AS $$
      BEGIN
        IF TG_OP = 'UPDATE' AND NEW.doctor_id IS DISTINCT FROM OLD.doctor_id THEN
          NEW.doc_id := NEW.doctor_id;
        ELSIF TG_OP = 'UPDATE' AND NEW.doc_id IS DISTINCT FROM OLD.doc_id THEN
          NEW.doctor_id := NEW.doc_id;
        ELSE
          NEW.doctor_id := COALESCE(NEW.doctor_id, NEW.doc_id);
          NEW.doc_id := COALESCE(NEW.doc_id, NEW.doctor_id);
        END IF;
        NEW.test := COALESCE(NEW.test, NEW.test_name);
        NEW.test_name := COALESCE(NEW.test_name, NEW.test);
        NEW.lab_partner := COALESCE(NEW.lab_partner, NEW.lab_name);
        NEW.lab_name := COALESCE(NEW.lab_name, NEW.lab_partner);
        NEW.ordered_at := COALESCE(NEW.ordered_at, NEW.order_date, NOW());
        NEW.order_date := COALESCE(NEW.order_date, NEW.ordered_at);
        NEW.is_deleted := COALESCE(NEW.is_deleted, false);
        NEW.status := CASE LOWER(REPLACE(REPLACE(TRIM(COALESCE(NEW.status, 'ordered')), ' ', '_'), '-', '_'))
          WHEN 'ordered' THEN 'ordered' WHEN 'sample_scheduled' THEN 'sample_scheduled' WHEN 'sample_collected' THEN 'sample_collected'
          WHEN 'processing' THEN 'processing' WHEN 'report_ready' THEN 'report_ready' WHEN 'delivered' THEN 'delivered'
          WHEN 'cancelled' THEN 'cancelled' WHEN 'canceled' THEN 'cancelled' ELSE 'ordered' END;
        RETURN NEW;
      END;
    $$ LANGUAGE plpgsql`);
    await knex.raw("DROP TRIGGER IF EXISTS doctor_lab_order_portal_fields_trigger ON lab_orders");
    await knex.raw(`CREATE TRIGGER doctor_lab_order_portal_fields_trigger
      BEFORE INSERT OR UPDATE ON lab_orders
      FOR EACH ROW EXECUTE FUNCTION sync_doctor_lab_order_portal_fields()`);
  }

  await ensureNotificationFields(knex);

  if (await knex.schema.hasTable("appointments") && await knex.schema.hasTable("notifications")) {
    await knex.raw(`CREATE OR REPLACE FUNCTION notify_doctor_of_patient_appointment() RETURNS trigger AS $$
      DECLARE doctor_user integer; patient_label text;
      BEGIN
        IF NEW.status <> 'pending' THEN RETURN NEW; END IF;
        SELECT d.user_id INTO doctor_user FROM doctor d WHERE d.doc_id = COALESCE(NEW.doctor_id, NEW.doc_id);
        SELECT CONCAT_WS(' ', u.first_name, u.last_name) INTO patient_label
          FROM patient p JOIN users u ON u.id = p.user_id WHERE p.patient_id = NEW.patient_id;
        IF doctor_user IS NOT NULL THEN
          INSERT INTO notifications (recipient_user_id, category, type, title, message, target_path, target_state, source_module, source_id, dedupe_key)
          VALUES (doctor_user, 'Appointments', 'request', 'New Appointment Request',
            CONCAT('New appointment request from ', COALESCE(NULLIF(patient_label, ''), 'a patient'), '.'),
            '/doctor/appointments', jsonb_build_object('appointmentId', NEW.id), 'appointment', NEW.id::text,
            CONCAT('appointment:request:', NEW.id)) ON CONFLICT (dedupe_key) DO NOTHING;
        END IF;
        RETURN NEW;
      END;
    $$ LANGUAGE plpgsql`);
    await knex.raw("DROP TRIGGER IF EXISTS doctor_appointment_notification_trigger ON appointments");
    await knex.raw(`CREATE TRIGGER doctor_appointment_notification_trigger
      AFTER INSERT ON appointments FOR EACH ROW EXECUTE FUNCTION notify_doctor_of_patient_appointment()`);
  }

  if (await knex.schema.hasTable("prescriptions") && await knex.schema.hasTable("prescription_medications")) {
    const prescriptionRelation = await relationKind(knex, "appointment_prescriptions");
    if (!prescriptionRelation) {
      await knex.raw(`CREATE VIEW appointment_prescriptions AS
        SELECT rx.prescription_id, rx.appointment_id,
          CONCAT_WS(' ', 'Dr.', u.first_name, u.last_name) AS prescribed_by,
          COALESCE(dp.specialties->>0, '') AS specialty, rx.prescription_date::date AS prescribed_date,
          INITCAP(rx.status) AS status,
          COALESCE(jsonb_agg(jsonb_build_object('name', pm.name, 'dosage', pm.dosage, 'frequency', pm.frequency,
            'duration', pm.duration, 'timing', pm.frequency, 'instruction', pm.instructions)) FILTER (WHERE pm.id IS NOT NULL), '[]'::jsonb) AS medications,
          rx.created_at, rx.updated_at
        FROM prescriptions rx JOIN doctor d ON d.doc_id = COALESCE(rx.doctor_id, rx.doc_id)
        JOIN users u ON u.id = d.user_id LEFT JOIN doctor_profiles dp ON dp.doctor_id = d.doc_id
        LEFT JOIN prescription_medications pm ON pm.prescription_id = rx.id
        WHERE rx.appointment_id IS NOT NULL AND rx.is_deleted = false
        GROUP BY rx.id, rx.prescription_id, rx.appointment_id, u.first_name, u.last_name, dp.specialties, rx.prescription_date, rx.status, rx.created_at, rx.updated_at`);
    } else if (["r", "p"].includes(prescriptionRelation)) {
      await addColumn(knex, "appointment_prescriptions", "doctor_prescription_id", (table) => table.integer("doctor_prescription_id").nullable());
      await knex.raw("CREATE UNIQUE INDEX IF NOT EXISTS appointment_prescriptions_doctor_rx_idx ON appointment_prescriptions (doctor_prescription_id) WHERE doctor_prescription_id IS NOT NULL");
      await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_appointment_prescription(prescription_key integer) RETURNS void AS $$
        BEGIN
          DELETE FROM appointment_prescriptions WHERE doctor_prescription_id = prescription_key;
          INSERT INTO appointment_prescriptions (doctor_prescription_id, appointment_id, prescribed_by, specialty, prescribed_date, status, medications, created_at, updated_at)
          SELECT rx.id, rx.appointment_id, CONCAT_WS(' ', 'Dr.', u.first_name, u.last_name), COALESCE(dp.specialties->>0, 'General'),
            COALESCE(rx.prescription_date::date, rx.created_at::date, CURRENT_DATE), INITCAP(rx.status),
            COALESCE((SELECT jsonb_agg(jsonb_build_object('name', pm.name, 'dosage', pm.dosage, 'frequency', pm.frequency,
              'duration', pm.duration, 'timing', pm.frequency, 'instruction', pm.instructions)) FROM prescription_medications pm WHERE pm.prescription_id = rx.id), '[]'::jsonb),
            COALESCE(rx.created_at, NOW()), COALESCE(rx.updated_at, NOW())
          FROM prescriptions rx JOIN doctor d ON d.doc_id = COALESCE(rx.doctor_id, rx.doc_id)
          JOIN users u ON u.id = d.user_id LEFT JOIN doctor_profiles dp ON dp.doctor_id = d.doc_id
          WHERE rx.id = prescription_key AND rx.appointment_id IS NOT NULL AND rx.is_deleted = false
          ON CONFLICT (doctor_prescription_id) WHERE doctor_prescription_id IS NOT NULL DO UPDATE SET appointment_id = EXCLUDED.appointment_id,
            prescribed_by = EXCLUDED.prescribed_by, specialty = EXCLUDED.specialty, prescribed_date = EXCLUDED.prescribed_date,
            status = EXCLUDED.status, medications = EXCLUDED.medications, updated_at = EXCLUDED.updated_at;
        END;
      $$ LANGUAGE plpgsql`);
      await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_appointment_prescription_trigger() RETURNS trigger AS $$
        BEGIN
          PERFORM sync_doctor_appointment_prescription(CASE WHEN TG_OP = 'DELETE' THEN OLD.id ELSE NEW.id END);
          IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
          RETURN NEW;
        END;
      $$ LANGUAGE plpgsql`);
      await knex.raw("DROP TRIGGER IF EXISTS doctor_appointment_prescription_sync_trigger ON prescriptions");
      await knex.raw(`CREATE TRIGGER doctor_appointment_prescription_sync_trigger AFTER INSERT OR UPDATE OR DELETE ON prescriptions
        FOR EACH ROW EXECUTE FUNCTION sync_doctor_appointment_prescription_trigger()`);
      await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_appointment_prescription_medications() RETURNS trigger AS $$
        BEGIN
          PERFORM sync_doctor_appointment_prescription(CASE WHEN TG_OP = 'DELETE' THEN OLD.prescription_id ELSE NEW.prescription_id END);
          IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
          RETURN NEW;
        END;
      $$ LANGUAGE plpgsql`);
      await knex.raw("DROP TRIGGER IF EXISTS doctor_appointment_prescription_medications_sync_trigger ON prescription_medications");
      await knex.raw(`CREATE TRIGGER doctor_appointment_prescription_medications_sync_trigger AFTER INSERT OR UPDATE OR DELETE ON prescription_medications
        FOR EACH ROW EXECUTE FUNCTION sync_doctor_appointment_prescription_medications()`);
      await knex.raw("SELECT sync_doctor_appointment_prescription(id) FROM prescriptions");
    }

    const labRelation = await relationKind(knex, "appointment_lab_orders");
    if (!labRelation) {
      await knex.raw(`CREATE VIEW appointment_lab_orders AS
        SELECT lo.lab_order_id, rx.appointment_id, lo.test_name,
          CONCAT_WS(' ', 'Dr.', u.first_name, u.last_name) AS ordered_by,
          lo.order_date::date AS order_date, lo.lab_name AS lab_partner, INITCAP(lo.status) AS status,
          lo.created_at, lo.updated_at
        FROM lab_orders lo JOIN prescriptions rx ON rx.id = lo.prescription_id
        JOIN doctor d ON d.doc_id = COALESCE(lo.doctor_id, lo.doc_id) JOIN users u ON u.id = d.user_id
        WHERE rx.appointment_id IS NOT NULL AND lo.is_deleted = false`);
    } else if (["r", "p"].includes(labRelation)) {
      await addColumn(knex, "appointment_lab_orders", "doctor_lab_order_id", (table) => table.integer("doctor_lab_order_id").nullable());
      await knex.raw("CREATE UNIQUE INDEX IF NOT EXISTS appointment_lab_orders_doctor_order_idx ON appointment_lab_orders (doctor_lab_order_id) WHERE doctor_lab_order_id IS NOT NULL");
      await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_appointment_lab_order(order_key integer) RETURNS void AS $$
        BEGIN
          DELETE FROM appointment_lab_orders WHERE doctor_lab_order_id = order_key;
          INSERT INTO appointment_lab_orders (doctor_lab_order_id, appointment_id, test_name, ordered_by, order_date, lab_partner, status, created_at, updated_at)
          SELECT lo.id, rx.appointment_id, COALESCE(lo.test_name, lo.test), CONCAT_WS(' ', 'Dr.', u.first_name, u.last_name),
            COALESCE(lo.order_date::date, lo.ordered_at::date, lo.created_at::date, CURRENT_DATE), COALESCE(lo.lab_name, lo.lab_partner),
            INITCAP(lo.status), COALESCE(lo.created_at, NOW()), COALESCE(lo.updated_at, NOW())
          FROM lab_orders lo JOIN prescriptions rx ON rx.id = lo.prescription_id
          JOIN doctor d ON d.doc_id = COALESCE(lo.doctor_id, lo.doc_id) JOIN users u ON u.id = d.user_id
          WHERE lo.id = order_key AND rx.appointment_id IS NOT NULL AND lo.is_deleted = false
          ON CONFLICT (doctor_lab_order_id) WHERE doctor_lab_order_id IS NOT NULL DO UPDATE SET appointment_id = EXCLUDED.appointment_id,
            test_name = EXCLUDED.test_name, ordered_by = EXCLUDED.ordered_by, order_date = EXCLUDED.order_date,
            lab_partner = EXCLUDED.lab_partner, status = EXCLUDED.status, updated_at = EXCLUDED.updated_at;
        END;
      $$ LANGUAGE plpgsql`);
      await knex.raw(`CREATE OR REPLACE FUNCTION sync_doctor_appointment_lab_order_trigger() RETURNS trigger AS $$
        BEGIN
          PERFORM sync_doctor_appointment_lab_order(CASE WHEN TG_OP = 'DELETE' THEN OLD.id ELSE NEW.id END);
          IF TG_OP = 'DELETE' THEN RETURN OLD; END IF;
          RETURN NEW;
        END;
      $$ LANGUAGE plpgsql`);
      await knex.raw("DROP TRIGGER IF EXISTS doctor_appointment_lab_order_sync_trigger ON lab_orders");
      await knex.raw(`CREATE TRIGGER doctor_appointment_lab_order_sync_trigger AFTER INSERT OR UPDATE OR DELETE ON lab_orders
        FOR EACH ROW EXECUTE FUNCTION sync_doctor_appointment_lab_order_trigger()`);
      await knex.raw("SELECT sync_doctor_appointment_lab_order(id) FROM lab_orders");
    }
  }
};

exports.down = async function (knex) {
  for (const trigger of [
    ["appointments", "doctor_appointments_portal_fields_trigger", "sync_doctor_appointment_portal_fields"],
    ["appointment_messages", "doctor_appointment_message_fields_trigger", "sync_doctor_appointment_message_fields"],
    ["prescriptions", "doctor_prescription_portal_fields_trigger", "sync_doctor_prescription_portal_fields"],
    ["prescription_medications", "doctor_prescription_item_sync_trigger", "sync_doctor_prescription_item"],
    ["lab_orders", "doctor_lab_order_portal_fields_trigger", "sync_doctor_lab_order_portal_fields"],
    ["notifications", "doctor_notification_portal_fields_trigger", "sync_doctor_notification_portal_fields"],
    ["prescriptions", "doctor_appointment_prescription_sync_trigger", "sync_doctor_appointment_prescription_trigger"],
    ["prescription_medications", "doctor_appointment_prescription_medications_sync_trigger", "sync_doctor_appointment_prescription_medications"],
    ["lab_orders", "doctor_appointment_lab_order_sync_trigger", "sync_doctor_appointment_lab_order_trigger"],
    ["appointments", "doctor_appointment_notification_trigger", "notify_doctor_of_patient_appointment"],
  ]) {
    if (await knex.schema.hasTable(trigger[0])) await knex.raw(`DROP TRIGGER IF EXISTS ${trigger[1]} ON ${trigger[0]}`);
    await knex.raw(`DROP FUNCTION IF EXISTS ${trigger[2]}()`);
  }
  for (const fn of ["sync_doctor_appointment_prescription", "sync_doctor_appointment_lab_order"]) await knex.raw(`DROP FUNCTION IF EXISTS ${fn}(integer)`);
  for (const name of ["appointment_prescriptions", "appointment_lab_orders", "prescription_items"]) {
    if (await relationKind(knex, name) === "v") await knex.raw(`DROP VIEW ${name}`);
  }
};
